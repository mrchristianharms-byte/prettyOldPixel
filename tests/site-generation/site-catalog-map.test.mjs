import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { loadContentData } from "../../src/content-data/content-data.mjs";
import { createSiteConfig } from "../../src/site-generation/site-config.mjs";
import { validateSite } from "../../src/site-generation/generate-site.mjs";
import { jsonLd, renderSite } from "../../src/site-generation/site-render.mjs";
import { catalogMapMarkup } from "../../src/site-generation/widget/catalog-map.mjs";
import { gameFacets } from "../../src/site-generation/catalog-map-facets.mjs";
import { mapHash, parseMapHash } from "../../src/site-generation/catalog-map-history.mjs";
import { layoutNodes, nodeRadius, nodeScale, targetCount } from "../../src/site-generation/catalog-map-layout.mjs";
import { renderMarkdown } from "../../src/ai-bot-generation/site-markdown.mjs";

test("bettet aktuelle Kartendaten ohne doppelte Kataloglisten ein", async () => {
  const model = await loadContentData(new URL("../../cache/", import.meta.url).pathname);
  const config = createSiteConfig("https://example.org/projekt/");
  const pages = renderSite(model, config, "assets/site.css");
  const page = pages.get("entdecken/index.html");
  const data = JSON.parse(page.html.match(/<script type="application\/json" id="map-data">([\s\S]*?)<\/script>/u)[1]);
  assert.equal(data.games.length, model.games.length);
  for (const [index, game] of data.games.entries()) {
    assert.equal(game.videoCount, model.games[index].videos.length, game.id);
  }
  assert.equal(data.hubs.length, model.navigation.filter((entry) => entry.route !== "news/").length);
  assert.equal(data.magazines.length, model.magazines.length);
  for (const [index, magazine] of data.magazines.entries()) {
    const original = model.magazines[index];
    assert.equal(magazine.calendar, new Set(original.videos).size > 30, magazine.title);
    if (magazine.calendar) {
      assert.match(page.html, new RegExp(`<template data-map-calendar="${magazine.id}">[\\s\\S]*?<table class="magazine-calendar">`, "u"));
    } else {
      assert.equal(magazine.items.length, original.issues.size + original.entries.filter(({ mention }) => !mention.issue?.id).length, magazine.title);
    }
  }
  const interviews = data.hubs.find((hub) => hub.id === "interviews");
  if (interviews) {
    const entries = model.sections.find((section) => section.id === "interviews").entries;
    assert.deepEqual(interviews.contents.map(([title]) => title), entries.map(({ videoId }) => model.videoById.get(videoId).title));
    assert.equal(interviews.contents.length, interviews.count);
    assert.ok(interviews.contents.every(([, url]) => url.includes("#video-")));
  }
  for (const hub of data.hubs) {
    if (hub.id !== "zeitschriften" && !data.games.some((game) => game.hubs.includes(hub.id)) && hub.count) {
      assert.equal(hub.contents.length, hub.count, hub.label);
      assert.ok(hub.contents.every(([title, url]) => title && url));
    }
    const other = data.hubs.find((hub) => hub.id === "sonstiges");
    if (other) {
      assert.ok(other.groups.length <= 10);
      assert.equal(other.groupMembership.length, other.contents.length);
      assert.ok([...other.groupMembership].every((index) => Number(index) < other.groups.length));
      const entries = model.sections.find((section) => section.id === "sonstiges").entries;
      for (const [index, entry] of entries.entries()) {
        const expected = model.videoById.get(entry.videoId).tags?.[0] ?? "ungeordnet";
        assert.equal(other.groups[Number(other.groupMembership[index])].id, expected, entry.videoId);
      }
      assert.equal(model.videoById.get("479_BAlCUwM").tags[0], "wichteln");
    }
  }
  assert.match(page.html, /id="map-contents"/u);
  assert.equal((page.html.match(/data-map-hub=/gu) ?? []).length, data.hubs.length);
  assert.doesNotMatch(page.html, /catalog-map-legend/u);
  assert.doesNotMatch(page.html, /id="map-(?:pages|prev|next)"/u);
  assert.doesNotMatch(page.html, /id="map-open"/u);
  assert.doesNotMatch(page.html, /id="map-game"|Spiel auswählen/u);
  assert.doesNotMatch(page.html, /<h2[^>]*>Katalogkarte<\/h2>|Die Knotengröße zeigt/u);
  assert.match(page.html, /class="catalog-map-frame">[\s\S]*id="map-reset"[^>]*aria-label="Zurück zur Übersicht"/u);
  assert.match(page.html, /id="map-breadcrumb" class="visually-hidden" aria-live="polite"/u);
  assert.match(page.html, /id="map-zoom-in"/u);
  const example = data.games.find((game) => game.title === "1942: The Pacific Air War Gold");
  assert.ok(example.publisher.includes("MicroProse"));
  assert.ok(example.platform.includes("MS-DOS"));
  assert.doesNotMatch(page.html, /map-games-heading|map-magazines-heading/u);
  const fallback = page.html.match(/<noscript>([\s\S]*?)<\/noscript>/u)[1];
  assert.ok(fallback.includes('href="../spiele/"'));
  assert.ok(fallback.includes('href="../zeitschriften/"'));
  assert.doesNotMatch(renderMarkdown(page, config), /1942: The Pacific Air War Gold/u);
  for (const [file, other] of pages) {
    if (file !== "entdecken/index.html") assert.doesNotMatch(other.html, /catalog-map(?:-loader)?(?:\.[a-f0-9]+)?\.js|id="map-data"/u, file);
  }
  const assets = new Map([
    ["assets/site.css", ""], ["assets/video-series.js", ""], ["assets/game-table.js", ""],
    ["assets/process-diagram.js", ""], ["assets/catalog-map-loader.js", ""], ["assets/catalog-map.js", ""],
    ["favicon.webp", ""], ["apple-touch-icon.png", ""], ["spiele/statistik/erscheinungsjahre.svg", ""],
    ...model.magazineLogoAssets,
  ]);
  validateSite(pages, assets, config);
  const home = pages.get("index.html");
  const originalHome = home.html;
  for (const fragment of ["#karte=fehlt", "#karte=spiele&amp;spiel=fehlt", "#unbekannt"]) {
    home.html = `${originalHome}<a href="entdecken/${fragment}">Falsch</a>`;
    assert.throws(() => validateSite(pages, assets, config), /Unbekanntes Fragment/u);
  }
  home.html = originalHome;
  assets.delete("assets/catalog-map.js");
  assert.throws(() => validateSite(pages, assets, config), /Kartenmodul fehlt/u);
  assets.set("assets/catalog-map.js", randomBytes(530 * 1024));
  assert.throws(() => validateSite(pages, assets, config), /JavaScript überschreitet 512 KiB/u);
});

test("ordnet alle Knoten ohne Seiten an und skaliert nach tatsächlichen Zielen", () => {
  const game = { hubs: ["spiele"], developer: ["Studio"], publisher: ["Publisher"], genre: [], platform: ["C64"], year: 1992 };
  const data = { games: [game], facetFields: ["developer", "publisher", "genre", "platform", "year"] };
  const gameNode = { game };
  const facetNode = { facet: { matches: [1, 2, 3, 4, 5, 6, 7, 8, 9] } };
  const hubNode = { hub: { id: "spiele", contents: [["Anderer Inhalt", "../"]] } };
  assert.equal(targetCount(gameNode, data), 5);
  assert.equal(targetCount(facetNode, data), 11);
  assert.equal(targetCount(hubNode, data), 1);
  assert.ok(nodeRadius(facetNode, data) > nodeRadius(gameNode, data));
  assert.equal(targetCount({ facet: { matches: [] } }, data), 0);
  assert.equal(targetCount({ content: {} }, data), 0);
  assert.equal(targetCount({ group: { members: [0, 1, 2] } }, data), 3);
  assert.equal(targetCount({ hub: { id: "sonstiges", groups: [{}, {}], contents: Array(80) } }, data), 2);
  assert.equal(targetCount({ hub: { id: "spiele", contents: [["Interview 1"], ["Interview 2"]] } }, data), 2);
  const items = Array.from({ length: 159 }, () => ({}));
  const size = layoutNodes(items, [0, 0], "games");
  assert.equal(new Set(items.map((item) => item.position.join(","))).size, 159);
  assert.ok(size.width > 0 && size.height > 0);
  assert.ok(new Set(items.map((item) => Math.round(item.position[0]))).size > 100);
  assert.ok(new Set(items.map((item) => Math.round(item.position[1]))).size > 100);
  assert.ok(items.every((item) => Math.abs(item.position[0]) < size.width / 2 && Math.abs(item.position[1]) < size.height / 2));
  const central = [{}, ...Array.from({ length: 25 }, () => ({}))];
  layoutNodes(central, [15, 20], "related", { width: 390, height: 600 });
  assert.deepEqual(central[0].position, [15, 20, 0]);
  assert.equal(new Set(central.map((item) => item.position.join(","))).size, central.length);
  const wide = Array.from({ length: 40 }, () => ({}));
  const narrow = Array.from({ length: 40 }, () => ({}));
  const wideBounds = layoutNodes(wide, [0, 0], "games", { width: 1200, height: 500 });
  const narrowBounds = layoutNodes(narrow, [0, 0], "games", { width: 390, height: 600 });
  assert.ok(wideBounds.width / wideBounds.height > narrowBounds.width / narrowBounds.height);
  assert.notDeepEqual(wide[0].position, narrow[0].position);
  for (const [kind, count] of [["groups", 7], ["contents", 16], ["contents", 21], ["contents", 80]]) {
    const nodes = Array.from({ length: count }, () => ({}));
    const bounds = layoutNodes(nodes, [0, 0], kind, { width: 900, height: 500 });
    assert.equal(new Set(nodes.map((item) => item.position.join(","))).size, count);
    assert.equal(new Set(nodes.map((item) => item.position[0])).size, count);
    assert.equal(new Set(nodes.map((item) => item.position[1])).size, count);
    assert.ok(nodes.every((item) => Math.abs(item.position[0]) < bounds.width / 2 && Math.abs(item.position[1]) < bounds.height / 2));
  }
});

test("passt Knotengrößen an Viewport und sichtbare Knoten an", () => {
  const large = { width: 1200, height: 800 };
  const small = { width: 320, height: 480 };
  const few = nodeScale(large, 5, 16);
  const many = nodeScale(large, 159, 16);
  assert.ok(few > many);
  assert.ok(nodeScale(large, 5, 16) > nodeScale(small, 5, 16));
  assert.ok(16 * nodeScale(small, 1, 16) <= 320 * .065);
  assert.equal(16 * few / (8 * few), 2);
  assert.equal(nodeScale(large, 0, 16), nodeScale(large, 1, 16));
});

test("bemisst Spiele in einer Genre-Ansicht nach ihrer Videozahl", () => {
  const game = { developer: [], publisher: [], genre: ["Strategie"], platform: [], year: null };
  const data = { facetFields: ["developer", "publisher", "genre", "platform", "year"] };
  const one = { game: { ...game, videoCount: 1 }, sizeByVideos: true };
  const many = { game: { ...game, videoCount: 25 }, sizeByVideos: true };
  assert.ok(nodeRadius(many, data) > nodeRadius(one, data));
  assert.equal(nodeRadius({ ...one, sizeByVideos: false }, data), nodeRadius({ ...many, sizeByVideos: false }, data));
  assert.equal(targetCount(one, data), targetCount(many, data));
});

test("zeigt Spielmerkmale und ihre tatsächlichen verwandten Spiele als Kartenziele", () => {
  const data = {
    games: [
      { developer: [], publisher: ["MicroProse"], genre: ["Simulation"], platform: ["C64"], year: 1992 },
      { developer: [], publisher: ["MicroProse"], genre: ["Simulation"], platform: ["MS-DOS"], year: 1992 },
    ],
    facetFields: ["developer", "publisher", "genre", "platform", "year"],
    facetValues: { developer: [], publisher: ["MicroProse"], genre: ["Simulation"], platform: ["C64", "MS-DOS"], year: ["1992"] },
    edges: [{ s: 0, t: 1, facet: [[1, 0], [2, 0], [4, 0]] }],
  };
  const facets = gameFacets(data, 0);
  assert.deepEqual(facets.map(({ label, matches }) => [label, matches]), [
    ["Publisher: MicroProse (2)", [1]], ["Genre: Simulation (2)", [1]],
    ["Plattform: C64 (1)", []], ["Jahr: 1992 (2)", [1]],
  ]);
  assert.equal(facets[0].origin, 0);
});

test("zählt bei jeder Auswahl alle Spiele einschließlich des Ausgangsspiels", () => {
  const data = {
    games: Array.from({ length: 4 }, () => ({ publisher: ["Sierra"] })),
    facetFields: ["publisher"],
    facetValues: { publisher: ["Sierra"] },
    edges: Array.from({ length: 4 }, (_, s) => Array.from({ length: 3 - s }, (_, offset) => ({
      s, t: s + offset + 1, facet: [[0, 0]],
    }))).flat(),
  };
  for (const index of data.games.keys()) {
    const facet = gameFacets(data, index)[0];
    assert.equal(facet.label, "Publisher: Sierra (4)");
    assert.equal(new Set([index, ...facet.matches]).size, 4);
  }
});

test("speichert und validiert Kartenwege mit stabilen IDs und Facettenwerten", () => {
  const data = {
    hubs: [{ id: "spiele" }, { id: "hardware" }],
    games: [
      { id: "erstes-spiel", hubs: ["spiele"], publisher: ["A & B"] },
      { id: "zweites-spiel", hubs: ["spiele", "hardware"], publisher: ["A & B"] },
      { id: "anderes-spiel", hubs: ["hardware"], publisher: ["Andere"] },
    ],
    facetFields: ["publisher"],
    facetValues: { publisher: ["A & B", "Andere"] },
    edges: [{ s: 0, t: 1, facet: [[0, 0]] }],
  };
  const route = {
    hub: "spiele",
    steps: [
      { game: "erstes-spiel" }, { field: "publisher", value: "A & B" },
      { game: "zweites-spiel" }, { field: "publisher", value: "A & B" },
    ],
  };
  const hash = mapHash(route);
  assert.match(hash, /wert=A\+%26\+B/u);
  const restored = parseMapHash(hash, data);
  assert.equal(restored.hub.id, route.hub);
  assert.deepEqual(restored.steps.map((step) => step.game
    ? { game: step.game } : { field: step.field, value: step.value }), route.steps);
  assert.deepEqual(restored.steps.filter((step) => step.game).map((step) => step.index), [0, 1]);
  assert.equal(mapHash(null), "");
  assert.equal(parseMapHash("#inhalt", data), null);
  for (const invalid of [
    "#karte=unbekannt", "#karte=spiele&spiel=anderes-spiel",
    "#karte=spiele&spiel=erstes-spiel&merkmal=publisher",
    "#karte=spiele&spiel=erstes-spiel&merkmal=publisher&wert=Andere",
    "#karte=spiele&spiel=erstes-spiel&merkmal=publisher&wert=A+%26+B&spiel=anderes-spiel",
  ]) assert.ok(parseMapHash(invalid, data).error, invalid);
  const group = { id: "wichteln", members: [0] };
  const groupedData = { hubs: [{ id: "sonstiges", groups: [group] }], games: [] };
  const groupHash = mapHash({ hub: "sonstiges", steps: [{ group: "wichteln" }] });
  assert.equal(groupHash, "#karte=sonstiges&gruppe=wichteln");
  assert.equal(parseMapHash(groupHash, groupedData).steps[0].group, group);
  assert.ok(parseMapHash("#karte=sonstiges&gruppe=fehlt", groupedData).error);
  assert.ok(parseMapHash(`${groupHash}&spiel=erstes-spiel`, groupedData).error);
  const magazine = { id: "pc-games" };
  const magazineData = { hubs: [{ id: "zeitschriften" }, { id: "spiele" }], magazines: [magazine], games: [] };
  const magazineHash = mapHash({ hub: "zeitschriften", steps: [{ magazine: magazine.id }] });
  assert.equal(magazineHash, "#karte=zeitschriften&zeitschrift=pc-games");
  assert.equal(parseMapHash(magazineHash, magazineData).steps[0].magazine, magazine);
  assert.ok(parseMapHash("#karte=spiele&zeitschrift=pc-games", magazineData).error);
  assert.ok(parseMapHash("#karte=zeitschriften&zeitschrift=fehlt", magazineData).error);
  assert.ok(parseMapHash(`${magazineHash}&spiel=erstes-spiel`, magazineData).error);
});

test("escaped eingebettete Daten und statische Listen unabhängig voneinander", () => {
  const data = {
    hubs: [{ id: "test", label: "</script><script>alert(1)</script>", color: "#fff", count: 0, countLabel: "Videos", url: "../" }], magazines: [],
    games: [{ title: "</script><script>alert(1)</script>", videoUrl: "../spiele/test/", year: null }],
  };
  const html = catalogMapMarkup(data, jsonLd(data), "../assets/map.js");
  assert.equal((html.match(/<script\b/gu) ?? []).length, 1);
  assert.ok(html.includes("&lt;/script&gt;&lt;script&gt;"));
  const encoded = html.match(/<script type="application\/json" id="map-data">([\s\S]*?)<\/script>/u)[1];
  assert.equal(JSON.parse(encoded).games[0].title, data.games[0].title);
});
