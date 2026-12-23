import assert from "node:assert/strict";
import test from "node:test";
import { catalogMapData } from "../../src/content-data/catalog-map.mjs";

test("berechnet belegte Facettenkanten und mehrfache Themenzuordnungen beim Build", () => {
  const game = (id, platform, year, developer, publisher) => ({
    id, name: id, route: `spiele/${id}/`, platforms: [platform], releaseYear: year, videos: [id],
    metadata: developer ? { status: "ready", data: {
      genres: ["Simulation"], releases: [{ developer, publisher }], scope: { platforms: [platform] },
    } } : { status: "blocked" },
  });
  const games = [
    game("eins", "C64", 1992, "MicroProse", "MicroProse"),
    game("zwei", "MS-DOS", 1992, "MicroProse", "MicroProse"),
    game("drei", "Amiga", null, null, null),
  ];
  const videoById = new Map([
    ["eins", { title: "Interview zum Spiel", url: "../interview-eins/", sections: [{ id: "interviews" }], blaetterabend: false }],
    ["zwei", { sections: [], blaetterabend: false }],
    ["drei", { sections: [], blaetterabend: false }],
    ["interview", { title: "Interview ohne Spiel", url: "../interview-zwei/", sections: [{ id: "interviews" }] }],
  ]);
  const model = {
    games, videoById,
    sections: [{ id: "interviews", route: "interviews/", entries: [{ videoId: "eins" }, { videoId: "interview" }] }],
    navigation: [{ route: "spiele/", name: "re.play" }, { route: "interviews/", name: "Interviews" }],
    magazines: [{ id: "magazin", name: "Magazin", route: "zeitschriften/magazin/", years: [{ year: 1992 }], issues: new Map([["1", { label: "11/1992", route: "zeitschriften/magazin/heft/" }]]), entries: [] }],
  };
  const data = catalogMapData(model, (route) => `../${route}`, (video) => video.url);
  assert.deepEqual(data.games.map((entry) => entry.hubs), [["spiele", "interviews"], ["spiele"], ["spiele"]]);
  assert.deepEqual(data.games.map((entry) => entry.videoCount), [1, 1, 1]);
  assert.deepEqual(data.hubs.find((hub) => hub.id === "interviews").contents, [
    ["Interview zum Spiel", "../interview-eins/"], ["Interview ohne Spiel", "../interview-zwei/"],
  ]);
  assert.deepEqual(data.magazines[0].years, [1992]);
  assert.equal(data.magazines[0].issues, 1);
  assert.equal(data.edges.length, 1);
  const edge = data.edges[0];
  assert.deepEqual([edge.s, edge.t], [0, 1]);
  const facets = edge.facet.map(([field, value]) => {
    const name = data.facetFields[field];
    return [name, data.facetValues[name][value]];
  });
  assert.deepEqual(facets, [
    ["developer", "MicroProse"], ["publisher", "MicroProse"], ["genre", "Simulation"], ["year", "1992"],
  ]);
  assert.equal(data.games[2].year, null);
  assert.deepEqual(data.games[2].genre, []);
  assert.deepEqual(data.games[2].platform, ["Amiga"]);
  assert.deepEqual(catalogMapData(model, (route) => `../${route}`, (video) => video.url), data);
});

test("zeigt in Themen ohne zugeordnete Spiele die vorhandenen Zeitschriften und Videos", () => {
  const model = {
    games: [],
    videoById: new Map([["video", { title: "Hardware-Beitrag", url: "https://example.org/video" }]]),
    sections: [{ route: "hardware/", entries: [{ videoId: "video" }] }],
    navigation: [{ route: "zeitschriften/", name: "Blätterabend" }, { route: "hardware/", name: "re.ware" }],
    magazines: [{ id: "magazin", name: "Magazin", route: "zeitschriften/magazin/", years: [], issues: [], entries: [] }],
  };
  const data = catalogMapData(model, (route) => `../${route}`, (video) => video.url);
  assert.equal(data.hubs[0].contents, undefined);
  assert.deepEqual(data.magazines.map(({ title, url }) => [title, url]), [["Magazin", "../zeitschriften/magazin/"]]);
  assert.deepEqual(data.hubs[1].contents, [["Hardware-Beitrag", "https://example.org/video"]]);
});

test("erhält Ausgaben und Beiträge ohne eindeutig zugeordnete Ausgabe", () => {
  const model = {
    games: [], sections: [], navigation: [], videoById: new Map([
      ["unknown", { title: "Video ohne Ausgabe", url: "../video/" }],
      ["uncertain", { title: "Ungeklärtes Heft", url: "../ungeklaert/" }],
    ]),
    magazines: [{
      id: "magazin", name: "Magazin", route: "zeitschriften/magazin/", years: [],
      issues: new Map([["heft", { label: "1/1992", route: "zeitschriften/magazin/heft/" }]]),
      entries: [
        { videoId: "known", mention: { issue: { id: "heft" } } },
        { videoId: "unknown", mention: { issue: null } },
        { videoId: "uncertain", mention: { issue: { id: null, label: "1993" } } },
      ],
    }],
  };
  const [magazine] = catalogMapData(model, (route) => `../${route}`, (video) => video.url).magazines;
  assert.deepEqual(magazine.items, [
    ["1/1992", "heft/", true],
    ["Heftausgabe unbekannt – Video ohne Ausgabe", "../video/"],
    ["1993 – Ungeklärtes Heft", "../ungeklaert/"],
  ]);
});

test("gruppiert Sonstiges anhand der Videotags und lässt ungeprüfte Videos sichtbar", () => {
  const videos = [
    { title: "Wichteln 1", url: "../eins/", tags: ["wichteln"] },
    { title: "Neuer Beitrag", url: "../zwei/" },
    { title: "Wichteln 2", url: "../drei/", tags: ["wichteln"] },
  ];
  const model = {
    games: [], magazines: [],
    videoById: new Map(videos.map((video, index) => [String(index), video])),
    sections: [{ route: "sonstiges/", entries: videos.map((_, index) => ({ videoId: String(index) })) }],
    navigation: [{ route: "sonstiges/", name: "Sonstiges" }],
  };
  const [hub] = catalogMapData(model, (route) => `../${route}`, (video) => video.url).hubs;
  assert.deepEqual(hub.groups, [
    { id: "ungeordnet", label: "Noch nicht eingeordnet" },
    { id: "wichteln", label: "Wichteln" },
  ]);
  assert.equal(hub.groupMembership, "101");
  assert.deepEqual(hub.contents.filter((_, index) => hub.groupMembership[index] === "1"), [
    ["Wichteln 1", "../eins/"], ["Wichteln 2", "../drei/"],
  ]);
  videos[1].tags = ["unbekannt"];
  assert.throws(() => catalogMapData(model, (route) => `../${route}`, (video) => video.url), /Unbekanntes Sonstiges-Tag/u);
});
