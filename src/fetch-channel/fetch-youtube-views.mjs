import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, writeJson } from "../shared/archive-cache.mjs";
import { createYoutubeDataApi, YOUTUBE_API_KEY_VARIABLE } from "../shared/youtube-data-api.mjs";
import { resolveYoutubeApiKey } from "./fetch-youtube.mjs";

const defaultCacheFile = fileURLToPath(new URL("../../cache/youtube-videos.json", import.meta.url));
const FULL_SYNC_INTERVAL = 14 * 24 * 60 * 60 * 1000;
const RECENT_VIDEO_COUNT = 50;

export async function syncYoutubeViews({
  cacheFile = defaultCacheFile,
  api,
  now = Date.now(),
  log = console.log,
  warn = console.warn,
}) {
  if (!Number.isFinite(now) || !Number.isFinite(new Date(now).getTime())) throw new Error("Ungültiger Abrufzeitpunkt.");
  const cache = await readJson(cacheFile);
  if (!cache || cache.complete !== true || !Array.isArray(cache.videos)) {
    throw new Error("Aufrufzahlen benötigen einen vollständigen Video-Cache.");
  }
  const ids = new Set();
  for (const video of cache.videos) {
    if (typeof video.id !== "string" || !video.id || ids.has(video.id)
      || (video.publishedAt !== null && !Number.isFinite(Date.parse(video.publishedAt)))) {
      throw new Error("Ungültige Video-ID oder Veröffentlichungszeit im Video-Cache.");
    }
    ids.add(video.id);
  }
  if (!cache.videos.length) {
    log("Keine Videos für den Abruf von Aufrufzahlen vorhanden.");
    return { full: false, requested: 0, updated: 0, unavailable: 0 };
  }
  const fullAt = cache.viewsLastFullSyncAt;
  const fullTime = fullAt === undefined ? null : Date.parse(fullAt);
  if (fullTime !== null && (!Number.isFinite(fullTime) || fullTime > now)) {
    throw new Error("Ungültiger Zeitpunkt des letzten vollständigen Aufrufzahlen-Abgleichs.");
  }
  const full = fullTime === null || now - fullTime >= FULL_SYNC_INTERVAL;
  const selected = full ? cache.videos : [...cache.videos].sort((a, b) =>
    (b.publishedAt ? Date.parse(b.publishedAt) : -Infinity) - (a.publishedAt ? Date.parse(a.publishedAt) : -Infinity)
      || a.id.localeCompare(b.id, "en")).slice(0, RECENT_VIDEO_COUNT);
  const counts = await api.videoViewCounts(selected.map((video) => video.id));
  if (!Array.isArray(counts) || counts.length !== selected.length
    || counts.some((count) => count !== null && (!Number.isSafeInteger(count) || count < 0))) {
    throw new Error("Ungültige Antwort beim Abruf der Aufrufzahlen.");
  }
  const fetchedAt = new Date(now).toISOString();
  const byId = new Map(selected.map((video, index) => [video.id, counts[index]]));
  const missing = selected.filter((video, index) => counts[index] === null).map((video) => video.id);
  const videos = cache.videos.map((video) => {
    const count = byId.get(video.id);
    return count === undefined || count === null ? video : { ...video, viewCount: count, viewCountFetchedAt: fetchedAt };
  });
  if (missing.length) warn(`Aufrufzahlen für ${missing.length} Videos nicht verfügbar; bisherige Werte bleiben erhalten: ${missing.join(", ")}`);
  await writeJson(cacheFile, { ...cache, ...(full ? { viewsLastFullSyncAt: fetchedAt } : {}), videos });
  log(`Aufrufzahlen: ${full ? "vollständiger Abgleich" : "neueste Videos"}, ${selected.length - missing.length} von ${selected.length} aktualisiert.`);
  return { full, requested: selected.length, updated: selected.length - missing.length, unavailable: missing.length };
}

export async function runCli({
  args = process.argv.slice(2),
  resolveKey = resolveYoutubeApiKey,
  log = console.log,
  warn = console.warn,
  logError = console.error,
} = {}) {
  try {
    if (args.length) throw new Error("Aufruf: npm run fetch:views");
    const { apiKey } = resolveKey();
    if (!apiKey) {
      warn(`::warning::Aufrufzahlen nicht aktualisiert: ${YOUTUBE_API_KEY_VARIABLE} fehlt.`);
      return null;
    }
    return await syncYoutubeViews({ api: createYoutubeDataApi({ apiKey, log }), log, warn });
  } catch (error) {
    logError(error.message);
    process.exitCode = 1;
    return null;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runCli();
}
