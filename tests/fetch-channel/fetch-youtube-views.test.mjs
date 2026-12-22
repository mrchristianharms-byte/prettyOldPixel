import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { runCli, syncYoutubeViews } from "../../src/fetch-channel/fetch-youtube-views.mjs";
import { syncYoutubeVideos } from "../../src/shared/fetch-youtube-videos.mjs";
import { createYoutubeDataApi } from "../../src/shared/youtube-data-api.mjs";

const day = 86_400_000;
const start = Date.parse("2026-12-01T10:00:00.000Z");
const quiet = { log: () => {}, warn: () => {} };
const execute = promisify(execFile);

async function fixture(t, count = 105) {
  const directory = await mkdtemp(path.join(tmpdir(), "youtube-views-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const cacheFile = path.join(directory, "videos.json");
  const videos = Array.from({ length: count }, (_, index) => ({
    id: `video${String(index).padStart(3, "0")}`,
    publishedAt: new Date(start - index * day).toISOString(),
    title: `Video ${index}`,
  })).reverse();
  await writeFile(cacheFile, JSON.stringify({
    complete: true, channel: { id: "UCexample", handle: "example" },
    lastModified: videos.at(-1)?.publishedAt ?? null, videos,
  }));
  return { cacheFile, read: async () => JSON.parse(await readFile(cacheFile, "utf8")) };
}

test("erster vollständiger Abgleich, täglich neueste 50 und erneuter Abgleich nach 14 Tagen", async (t) => {
  const { cacheFile, read } = await fixture(t);
  const requests = [];
  let value = 10;
  const api = { videoViewCounts: async (ids) => { requests.push(ids); return ids.map(() => value); } };
  assert.deepEqual(await syncYoutubeViews({ cacheFile, api, now: start, ...quiet }), {
    full: true, requested: 105, updated: 105, unavailable: 0,
  });
  let cache = await read();
  assert.equal(cache.viewsLastFullSyncAt, new Date(start).toISOString());
  assert.ok(cache.videos.every((video) => video.viewCount === 10 && video.viewCountFetchedAt === new Date(start).toISOString()));

  value = 20;
  assert.deepEqual(await syncYoutubeViews({ cacheFile, api, now: start + day, ...quiet }), {
    full: false, requested: 50, updated: 50, unavailable: 0,
  });
  assert.deepEqual(requests[1], Array.from({ length: 50 }, (_, index) => `video${String(index).padStart(3, "0")}`));
  cache = await read();
  assert.equal(cache.viewsLastFullSyncAt, new Date(start).toISOString());
  assert.equal(cache.videos.find((video) => video.id === "video049").viewCountFetchedAt, new Date(start + day).toISOString());
  assert.equal(cache.videos.find((video) => video.id === "video050").viewCount, 10);
  assert.equal(cache.videos.find((video) => video.id === "video050").viewCountFetchedAt, new Date(start).toISOString());

  assert.equal((await syncYoutubeViews({ cacheFile, api, now: start + 14 * day - 1, ...quiet })).full, false);
  value = 30;
  assert.equal((await syncYoutubeViews({ cacheFile, api, now: start + 14 * day, ...quiet })).full, true);
  cache = await read();
  assert.equal(cache.viewsLastFullSyncAt, new Date(start + 14 * day).toISOString());
  assert.ok(cache.videos.every((video) => video.viewCount === 30 && video.viewCountFetchedAt === cache.viewsLastFullSyncAt));
});

test("fehlende Aufrufzahlen behalten alte Werte und Abrufzeit; null ist nicht null Aufrufe", async (t) => {
  const { cacheFile, read } = await fixture(t, 2);
  await syncYoutubeViews({ cacheFile, now: start, api: { videoViewCounts: async () => [15, 20] }, ...quiet });
  const before = await read();
  const warnings = [];
  const result = await syncYoutubeViews({
    cacheFile, now: start + day, api: { videoViewCounts: async () => [null, 0] },
    log: () => {}, warn: (message) => warnings.push(message),
  });
  const after = await read();
  assert.equal(result.unavailable, 1);
  assert.match(warnings[0], /video000/u);
  assert.deepEqual(after.videos.find((video) => video.id === "video000"), before.videos.find((video) => video.id === "video000"));
  assert.equal(after.videos.find((video) => video.id === "video001").viewCount, 0);
  assert.equal(after.videos.find((video) => video.id === "video001").viewCountFetchedAt, new Date(start + day).toISOString());
});

test("API-Fehler, ungültige Antworten und unvollständiger Cache verändern den Cache nicht", async (t) => {
  const { cacheFile, read } = await fixture(t, 2);
  const before = await readFile(cacheFile, "utf8");
  for (const api of [
    { videoViewCounts: async () => { throw new Error("Quota"); } },
    { videoViewCounts: async () => [1] },
    { videoViewCounts: async () => [1, -1] },
  ]) {
    await assert.rejects(syncYoutubeViews({ cacheFile, now: start, api, ...quiet }));
    assert.equal(await readFile(cacheFile, "utf8"), before);
  }
  await writeFile(cacheFile, JSON.stringify({ ...(await read()), complete: false }));
  await assert.rejects(syncYoutubeViews({ cacheFile, now: start, api: {}, ...quiet }), /vollständigen Video-Cache/u);
});

test("fehlender API-Schlüssel warnt und startet keinen Abruf", async () => {
  const warnings = [];
  const result = await runCli({
    args: [], resolveKey: () => ({ apiKey: null, origin: null }),
    warn: (message) => warnings.push(message), log: () => {}, logError: () => assert.fail(),
  });
  assert.equal(result, null);
  assert.match(warnings[0], /warning.*GOOGLE_YT_DATA_API_KEY fehlt/u);
});

test("API ruft Statistik in 50er-Gruppen ab, prüft Antworten und erhält Nullwerte", async () => {
  const requests = [];
  const api = createYoutubeDataApi({
    apiKey: "test-key", log: () => {}, sleep: async () => {},
    fetchImpl: async (url, init) => {
      const target = new URL(url);
      assert.equal(init.headers["x-goog-api-key"], "test-key");
      assert.equal(target.searchParams.get("part"), "statistics");
      const ids = target.searchParams.get("id").split(",");
      requests.push(ids);
      return { ok: true, json: async () => ({ items: ids.slice(1).reverse().map((id) => ({ id, statistics: { viewCount: "0" } })) }) };
    },
  });
  const ids = Array.from({ length: 105 }, (_, index) => `id${index}`);
  const counts = await api.videoViewCounts(ids);
  assert.deepEqual(requests.map((batch) => batch.length), [50, 50, 5]);
  assert.equal(counts.length, 105);
  assert.equal(counts[0], null);
  assert.equal(counts[1], 0);
  assert.equal(counts[50], null);
  assert.equal(counts[101], 0);

  for (const body of [
    {},
    { items: [{ id: "unexpected", statistics: { viewCount: "1" } }] },
    { items: [{ id: "id0", statistics: { viewCount: "-1" } }] },
    { items: [{ id: "id0", statistics: { viewCount: "9007199254740992" } }] },
  ]) {
    const invalid = createYoutubeDataApi({ apiKey: "test-key", fetchImpl: async () => ({ ok: true, json: async () => body }) });
    await assert.rejects(invalid.videoViewCounts(["id0"]));
  }
});

test("inkrementeller Videoabruf erhält Aufrufzahlen und Vollabgleichsdatum", async (t) => {
  const { cacheFile, read } = await fixture(t, 1);
  await syncYoutubeViews({ cacheFile, now: start, api: { videoViewCounts: async () => [25] }, ...quiet });
  const source = {
    label: "Test", channel: async () => assert.fail("Kanal ist gecacht"),
    async *playlistVideoIds() { yield ["video000"]; },
    videos: async () => [],
  };
  await syncYoutubeVideos({ channel: "example", cacheFile, source, log: () => {} });
  const cache = await read();
  assert.equal(cache.viewsLastFullSyncAt, new Date(start).toISOString());
  assert.equal(cache.videos[0].viewCount, 25);
  assert.equal(cache.videos[0].viewCountFetchedAt, new Date(start).toISOString());
});

test("CLI speichert API-Aufrufzahlen im vorgesehenen Cache ohne echte Netzwerkanfragen", async (t) => {
  const directory = await realpath(await mkdtemp(path.join(tmpdir(), "youtube-views-cli-")));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp(new URL("../../src/fetch-channel/", import.meta.url), path.join(directory, "src/fetch-channel"), { recursive: true });
  await cp(new URL("../../src/shared/", import.meta.url), path.join(directory, "src/shared"), { recursive: true });
  await mkdir(path.join(directory, "cache"));
  const cacheFile = path.join(directory, "cache/youtube-videos.json");
  await writeFile(cacheFile, JSON.stringify({
    complete: true, videos: [{ id: "video000", publishedAt: "2026-01-01T10:00:00Z", title: "Test" }],
  }));
  const preload = `
    globalThis.fetch = async (url, init) => {
      const target = new URL(url);
      if (target.origin !== "https://www.googleapis.com" || target.searchParams.get("part") !== "statistics"
          || init.headers["x-goog-api-key"] !== "fixture-key") throw new Error("Unerwartete API-Anfrage");
      return { ok: true, json: async () => ({ items: [{ id: "video000", statistics: { viewCount: "123" } }] }) };
    };
  `;
  const { stdout, stderr } = await execute(process.execPath, [
    "--import", `data:text/javascript,${encodeURIComponent(preload)}`,
    path.join(directory, "src/fetch-channel/fetch-youtube-views.mjs"),
  ], {
    cwd: tmpdir(), timeout: 10_000,
    env: { ...process.env, GOOGLE_YT_DATA_API_KEY: "fixture-key" },
  });
  assert.match(stdout, /vollständiger Abgleich, 1 von 1 aktualisiert/u);
  assert.equal(stderr, "");
  const cache = JSON.parse(await readFile(cacheFile, "utf8"));
  assert.equal(cache.videos[0].viewCount, 123);
  assert.equal(cache.videos[0].viewCountFetchedAt, cache.viewsLastFullSyncAt);
});
