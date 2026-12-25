import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { loadGameDescriptions } from "../../src/content-data/game-descriptions.mjs";

const source = {
  title: "Testquelle", url: "https://example.org/article?oldid=1", language: "Englisch",
  license: "Testlizenz", licenseUrl: "https://example.org/license",
  attribution: "Testautor", changes: "Zusammengefasst und übersetzt",
};
const entry = { gameId: "game", overview: "Ein Testspiel.", story: "Eine Handlung.", gameplay: "Ein Spielverlauf.", sources: [source] };

test("lädt lokale Beschreibungen und validiert IDs, Texte und Quellen", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "game-descriptions-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "descriptions.json");
  const model = () => ({ games: [{ id: "game" }, { id: "other" }] });
  const write = (descriptions) => writeFile(file, JSON.stringify({ descriptions }));

  await write([entry]);
  const result = await loadGameDescriptions(model(), file);
  assert.equal(result.games[0].backgroundDescription.overview, entry.overview);
  assert.deepEqual(result.games[0].backgroundDescription.sources, [source]);
  assert.equal(result.games[1].backgroundDescription, undefined);
  const inactive = { games: [] };
  await loadGameDescriptions(inactive, file, ["game"]);
  assert.deepEqual(inactive.games, []);
  for (const [descriptions, message] of [
    [[entry, entry], /Doppelte Spiele-ID/u],
    [[{ ...entry, gameId: "unknown" }], /Unbekannte Spiele-ID/u],
    [[{ ...entry, overview: " " }], /overview/u],
    [[{ ...entry, story: "" }], /story/u],
    [[{ ...entry, sources: [] }], /Quellen fehlen/u],
    [[{ ...entry, sources: [{ ...source, url: "javascript:alert(1)" }] }], /Ungültige URL/u],
    [[{ ...entry, sources: [{ ...source, url: "https://www.mobygames.com/game/1" }] }], /MobyGames/u],
    [[{ ...entry, sources: [{ ...source, license: "" }] }], /license/u],
    [[{ ...entry, sources: [{ ...source, attribution: "" }] }], /attribution/u],
    [[{ ...entry, facts: [] }], /facts/u],
    [[{ ...entry, strengths: [{ text: "Lob", source: 1 }] }], /Quellenindex/u],
  ]) {
    await write(descriptions);
    const invalid = model();
    await assert.rejects(loadGameDescriptions(invalid, file), message);
    assert.equal(invalid.games[0].backgroundDescription, undefined);
  }
  await writeFile(file, "{");
  await assert.rejects(loadGameDescriptions(model(), file), /können nicht gelesen werden/u);
  await assert.rejects(loadGameDescriptions(model(), path.join(dir, "missing.json")), /können nicht gelesen werden/u);
});

test("liest spielbezogene Cachedateien und prüft Dateinamen und doppelte Einträge", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "game-description-cache-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "descriptions.json");
  const cache = path.join(dir, "cache");
  await writeFile(file, JSON.stringify({ descriptions: [] }));
  const model = () => ({ games: [{ id: "game" }] });
  await loadGameDescriptions(model(), file, ["game"], cache);
  await mkdir(cache);
  const cached = { ...entry, facts: ["Genre: Test"], strengths: [{ text: "Testlob", source: 0 }],
    weaknesses: [{ text: "Testkritik", source: 0 }], audience: "Testzielgruppe" };
  await writeFile(path.join(cache, "game.json"), JSON.stringify(cached));
  const result = await loadGameDescriptions(model(), file, ["game"], cache);
  assert.deepEqual(result.games[0].backgroundDescription.strengths, cached.strengths);
  assert.deepEqual(result.games[0].backgroundDescription.facts, cached.facts);
  assert.equal(result.games[0].backgroundDescription.audience, cached.audience);
  await writeFile(file, JSON.stringify({ descriptions: [entry] }));
  await assert.rejects(loadGameDescriptions(model(), file, ["game"], cache), /Doppelte Spiele-ID/u);
  await writeFile(file, JSON.stringify({ descriptions: [] }));
  await writeFile(path.join(cache, "game.json"), JSON.stringify({ ...entry, gameId: "other" }));
  await assert.rejects(loadGameDescriptions(model(), file, ["game"], cache), /Dateiname und Spiele-ID/u);
});
