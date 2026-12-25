import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { httpUrl } from "../shared/http-url.mjs";

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${label}: Text fehlt.`);
  return value.trim();
}

function requireUrl(value, label) {
  const url = httpUrl(value);
  if (!url) throw new Error(`${label}: Ungültige URL.`);
  return url;
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    throw new Error(`Spielebeschreibungen können nicht gelesen werden: ${file}: ${error.message}`, { cause: error });
  }
}

export async function loadGameDescriptions(model, file = new URL("../data/game-descriptions.json", import.meta.url),
  knownGameIds = model.games.map((game) => game.id), cacheDirectory) {
  const data = await readJson(file);
  if (!data || !Array.isArray(data.descriptions)) throw new Error("Spielebeschreibungen: descriptions muss eine Liste sein.");
  const entries = [...data.descriptions];
  if (cacheDirectory) {
    let files;
    try {
      files = await readdir(cacheDirectory, { withFileTypes: true });
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      files = [];
    }
    for (const item of files.filter((item) => item.name.endsWith(".json")).sort((a, b) => a.name.localeCompare(b.name, "en"))) {
      if (!item.isFile()) throw new Error(`Spielebeschreibung: Keine Datei: ${item.name}.`);
      const entry = await readJson(path.join(cacheDirectory, item.name));
      if (entry?.gameId !== item.name.slice(0, -5)) throw new Error(`Spielebeschreibung: Dateiname und Spiele-ID stimmen nicht überein: ${item.name}.`);
      entries.push(entry);
    }
  }
  const games = new Map(model.games.map((game) => [game.id, game]));
  const knownIds = new Set(knownGameIds);
  const descriptions = new Map();
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Spielebeschreibung: Objekt erwartet.");
    const id = requireText(entry.gameId, "Spielebeschreibung.gameId");
    if (!knownIds.has(id)) throw new Error(`Spielebeschreibung: Unbekannte Spiele-ID ${id}.`);
    if (descriptions.has(id)) throw new Error(`Spielebeschreibung: Doppelte Spiele-ID ${id}.`);
    const overview = requireText(entry.overview, `${id}.overview`);
    const optional = (key) => entry[key] === undefined ? null : requireText(entry[key], `${id}.${key}`);
    const list = (key) => {
      if (entry[key] === undefined) return [];
      if (!Array.isArray(entry[key]) || !entry[key].length) throw new Error(`${id}.${key}: Nicht leere Liste erwartet.`);
      return entry[key].map((value, index) => requireText(value, `${id}.${key}[${index}]`));
    };
    const facts = list("facts");
    const story = optional("story");
    const gameplay = optional("gameplay");
    const audience = optional("audience");
    if (!Array.isArray(entry.sources) || !entry.sources.length) throw new Error(`${id}: Quellen fehlen.`);
    const sources = entry.sources.map((source, index) => {
      const label = `${id}.sources[${index}]`;
      if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error(`${label}: Objekt erwartet.`);
      const url = requireUrl(source.url, `${label}.url`);
      const hostname = new URL(url).hostname.toLowerCase();
      if (hostname === "mobygames.com" || hostname.endsWith(".mobygames.com")) {
        throw new Error(`${label}: MobyGames ist als Quelle ausgeschlossen.`);
      }
      return {
        title: requireText(source.title, `${label}.title`),
        url,
        language: requireText(source.language, `${label}.language`),
        license: requireText(source.license, `${label}.license`),
        licenseUrl: requireUrl(source.licenseUrl, `${label}.licenseUrl`),
        attribution: requireText(source.attribution, `${label}.attribution`),
        changes: requireText(source.changes, `${label}.changes`),
      };
    });
    const assessments = (key) => {
      if (entry[key] === undefined) return [];
      if (!Array.isArray(entry[key]) || !entry[key].length) throw new Error(`${id}.${key}: Nicht leere Liste erwartet.`);
      return entry[key].map((item, index) => {
        const label = `${id}.${key}[${index}]`;
        if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`${label}: Objekt erwartet.`);
        if (!Number.isInteger(item.source) || item.source < 0 || item.source >= sources.length) {
          throw new Error(`${label}: Ungültiger Quellenindex.`);
        }
        return { text: requireText(item.text, `${label}.text`), source: item.source };
      });
    };
    const strengths = assessments("strengths");
    const weaknesses = assessments("weaknesses");
    descriptions.set(id, { overview, facts, story, gameplay, strengths, weaknesses, audience, sources });
  }
  for (const [id, description] of descriptions) {
    const game = games.get(id);
    if (game) game.backgroundDescription = description;
  }
  return model;
}
