import assert from "node:assert/strict";
import test from "node:test";
import { yearStatistics } from "../../src/content-data/year-statistics.mjs";
import { yearOverviewMarkup, yearPageMarkup } from "../../src/site-generation/widget/year-statistics.mjs";

const game = (id, name) => ({ id, name, route: `spiele/${id}/`, series: { entries: [] } });
const alpha = game("alpha", "Alpha");
const beta = game("beta", "Beta <b>");
const video = (id, publishedAt, durationSeconds, extra = {}) => ({
  id, title: `Video ${id}`, publishedAt, durationSeconds, games: [], sections: [], blaetterabend: false, magazines: [], detailRoute: null,
  url: `https://www.youtube.com/watch?v=${id}`, ...extra,
});
const model = {
  navigation: [{ route: "spiele/", name: "re.play" }, { route: "zeitschriften/", name: "Blätterabend" }],
  sections: [{ id: "hardware", name: "Hardware", navigationName: "re.ware", route: "hardware/" }],
  magazines: [{}], unresolvedMagazines: [], games: [alpha, beta],
  videos: [
    video("a1", "2019-12-31T23:30:00.000Z", 3600, { games: [alpha] }),
    video("a2", "2020-03-01T10:00:00.000Z", 1800, { games: [alpha] }),
    video("a3", "2020-04-01T10:00:00.000Z", null, { games: [alpha] }),
    video("b1", "2020-05-01T10:00:00.000Z", 600, { games: [beta] }),
    video("h1", "2020-06-01T10:00:00.000Z", 900, { sections: [{ id: "hardware" }], games: [beta] }),
    video("m1", "2020-07-01T10:00:00.000Z", 7200, { blaetterabend: true }),
    video("x1", null, 60),
  ],
};

test("zählt jedes Video einmal nach Berliner Jahr und Kategorie", () => {
  const stats = yearStatistics(model);
  assert.deepEqual(stats.years.map(({ year, videos }) => [year, videos]), [[2020, 6]]);
  assert.equal(stats.undated, 1);
  const [year] = stats.years;
  assert.deepEqual(year.categories.map(({ name, count, seconds }) => [name, count, seconds]), [
    ["re.play", 4, 6000], ["Blätterabend", 1, 7200], ["re.ware", 1, 900],
  ]);
  assert.equal(year.unknownDurations, 1);
  assert.equal(year.months[0].count, 1);
  assert.equal(year.averageSeconds, 2820);
});

test("gruppiert bekannte Gesamtaufrufe nach Berliner Veröffentlichungsmonat und kennzeichnet Lücken", () => {
  const videos = [
    video("boundary", "2019-12-31T23:30:00Z", 60, { viewCount: 1200, viewCountFetchedAt: "2026-12-01T10:00:00.000Z" }),
    video("zero", "2020-01-15T10:00:00Z", 60, { viewCount: 0, viewCountFetchedAt: "2026-12-02T10:00:00.000Z" }),
    video("missing", "2020-01-16T10:00:00Z", 60),
    video("unknown", "2020-02-01T10:00:00Z", 60),
    video("no-date", "2020-03-01T10:00:00Z", 60, { viewCount: 300, viewCountFetchedAt: null }),
    video("old", "2019-05-01T10:00:00Z", 60, { viewCount: 50, viewCountFetchedAt: "2026-12-01T10:00:00.000Z" }),
    video("undated", null, 60, { viewCount: 9999 }),
  ];
  const stats = yearStatistics({ ...model, videos });
  const year = stats.years.find((item) => item.year === 2020);
  assert.deepEqual(year.views, { total: 1500, known: 3, missing: 2, oldest: "2026-12-01T10:00:00.000Z", newest: "2026-12-02T10:00:00.000Z", unknownDates: 1 });
  assert.equal(year.months[0].views.total, 1200);
  assert.equal(year.months[0].views.known, 2);
  assert.equal(year.months[1].views.missing, 1);
  assert.equal(year.months[3].views.missing, 0);
  assert.equal(stats.views.total, 1550);
  const href = (route) => `/${route}`;
  const page = yearPageMarkup(stats, 2020, { href, videoItem: (item) => item.title });
  assert.match(page, /<dt>Videoabrufe<\/dt><dd>1\.500<\/dd><dd class="stat-note">Teilsumme für 3 von 5 Videos<\/dd>/u);
  assert.doesNotMatch(page, /Stärkster Monat/u);
  assert.match(page, /id="views-per-month-chart-title"/u);
  assert.match(page, /Januar 2020: 1\.200\* Aufrufe/u);
  assert.match(page, /Februar 2020: k\. A\. Aufrufe/u);
  assert.match(page, /April 2020: 0 Aufrufe/u);
  assert.match(page, /Insgesamt: 1\.500\* Aufrufe/u);
  assert.match(page, /Abgerufen zwischen 01\.12\.2026, 11:00 und 02\.12\.2026, 11:00/u);
  assert.match(page, /Bei 1 Video ist der Abrufzeitpunkt unbekannt/u);
  assert.match(page, /Für 2 Videos liegen keine Aufrufzahlen vor/u);
  assert.match(yearOverviewMarkup(stats, { href }), /id="views-per-year-chart-title"/u);

  const empty = yearStatistics(model);
  const emptyPage = yearPageMarkup(empty, 2020, { href, videoItem: (item) => item.title });
  assert.match(emptyPage, /<dt>Videoabrufe<\/dt><dd>unbekannt<\/dd><dd class="stat-note">Keine Aufrufzahlen vorhanden<\/dd>/u);
  assert.match(emptyPage, /Für diese Videos liegen noch keine Aufrufzahlen vor/u);
  assert.doesNotMatch(emptyPage, /id="views-per-month-chart-title"/u);
  const zeroStats = yearStatistics({ ...model, videos: [video("zero", "2020-01-01T10:00:00Z", 60, { viewCount: 0 })] });
  const zeroPage = yearPageMarkup(zeroStats, 2020, { href, videoItem: (item) => item.title });
  assert.match(zeroPage, /<dt>Videoabrufe<\/dt><dd>0<\/dd><dd class="stat-note">Gesamtaufrufe der Videos<\/dd>/u);
});

test("rankt Spiele nach Videos des Jahres und kennzeichnet neue Reihen", () => {
  const [year] = yearStatistics(model).years;
  assert.deepEqual(year.topGames.map(({ game: { id }, count, startedInYear }) => [id, count, startedInYear]), [
    ["alpha", 3, true], ["beta", 2, true],
  ]);
  assert.deepEqual(year.newGames.map(({ id }) => id), ["alpha", "beta"]);
});

test("summiert Aufrufe der Spielvideos je Jahr und kennzeichnet unvollständige Werte in der Tabelle", () => {
  const gamma = game("gamma", "Gamma");
  const delta = game("delta", "Delta");
  const videos = [
    video("old", "2019-12-30T10:00:00Z", 60, { games: [alpha], viewCount: 10000 }),
    video("boundary", "2019-12-31T23:30:00Z", 60, { games: [alpha], viewCount: 1200 }),
    video("shared", "2020-03-01T10:00:00Z", 60, { games: [alpha, beta], viewCount: 300 }),
    video("missing", "2020-04-01T10:00:00Z", 60, { games: [alpha] }),
    video("zero", "2020-05-01T10:00:00Z", 60, { games: [beta], viewCount: 0 }),
    video("unknown", "2020-06-01T10:00:00Z", 60, { games: [gamma] }),
    video("only-zero", "2020-07-01T10:00:00Z", 60, { games: [delta], viewCount: 0 }),
  ];
  const stats = yearStatistics({ ...model, games: [alpha, beta, gamma, delta], videos });
  const year = stats.years.find((entry) => entry.year === 2020);
  assert.deepEqual(year.topGames.map(({ game: { id }, views: { total, known, missing } }) => [id, total, known, missing]), [
    ["alpha", 1500, 2, 1], ["beta", 300, 2, 0], ["delta", 0, 1, 0], ["gamma", 0, 0, 1],
  ]);
  const page = yearPageMarkup(stats, 2020, { href: (route) => `/${route}`, videoItem: (item) => item.title });
  const section = page.match(/<section aria-labelledby="statistik-top10">([\s\S]*?)<\/section>/u)?.[1];
  assert.ok(section);
  assert.match(section, /<th scope="col" class="table-number">Videos<\/th><th scope="col" class="table-number">Aufrufe<\/th>/u);
  assert.match(section, /Alpha<\/a><\/th><td class="table-number">3<\/td><td class="table-number">1\.500 \(Teilsumme\)<\/td>/u);
  assert.match(section, /Beta &lt;b&gt;<\/a><\/th><td class="table-number">2<\/td><td class="table-number">300<\/td>/u);
  assert.match(section, /Delta<\/a><\/th><td class="table-number">1<\/td><td class="table-number">0<\/td>/u);
  assert.match(section, /Gamma<\/a><\/th><td class="table-number">1<\/td><td class="table-number">k\. A\.<\/td>/u);
});

test("lässt bei großen Aufrufzahlen Platz zwischen Achsenwerten und Achsentitel", () => {
  const stats = yearStatistics({ ...model, videos: [video("large", "2020-01-01T10:00:00Z", 60, { viewCount: 68432 })] });
  const overview = yearOverviewMarkup(stats, { href: (route) => `/${route}` });
  const chart = overview.match(/<section aria-labelledby="statistik-aufrufe">([\s\S]*?)<\/section>/u)?.[1];
  assert.ok(chart);
  const tick = chart.match(/<text class="chart-axis-label" x="(\d+)"[^>]*text-anchor="end">80\.000<\/text>/u);
  assert.ok(tick);
  assert.ok(Number(tick[1]) >= 80, "Die Achsenwerte müssen Platz neben dem Achsentitel haben.");
  assert.match(chart, /class="chart-axis-title"[^>]*>Aufrufe<\/text>/u);
});

test("zählt Abschlussvideos einmal pro Berliner Veröffentlichungsjahr und verlinkt sie", () => {
  const conclusion = (videoId) => ({ videoId, phase: { id: "conclusion" } });
  const games = [
    { ...alpha, series: { entries: [conclusion("a1"), conclusion("a2"), conclusion("x1")] } },
    { ...beta, series: { entries: [conclusion("a2"), { videoId: "b1", phase: { id: "gameplay" } }] } },
  ];
  const earlier = video("old", "2018-01-10T10:00:00.000Z", 60, { games: [alpha] });
  const stats = yearStatistics({ ...model, games, videos: [...model.videos, earlier] });
  assert.deepEqual(stats.years.map(({ year, conclusions }) => [year, conclusions.map(({ id }) => id)]), [
    [2018, []], [2020, ["a1", "a2"]],
  ]);
  const href = (route) => `/${route}`;
  const overview = yearOverviewMarkup(stats, { href });
  assert.match(overview, /id="conclusions-per-year-chart-title"/u);
  assert.match(overview, /aria-label="2020: 2 Abschlussgespräche oder Fazits – Jahresstatistik anzeigen"/u);
  const page = yearPageMarkup(stats, 2020, { href, videoItem: (item) => `<a href="/video/${item.id}">${item.title}</a>` });
  assert.match(page, /2 Videos wurden als Abschluss oder Fazit/u);
  assert.match(page, /href="\/video\/a1"/u);
  assert.match(page, /href="\/video\/a2"/u);
  assert.match(yearPageMarkup(stats, 2018, { href, videoItem: (item) => item.title }), /0 Videos wurden als Abschluss oder Fazit/u);
});

test("zeigt Kategorien in der Jahresübersicht als Tabellen und auf Jahresseiten nur als Diagramme", () => {
  const stats = yearStatistics(model);
  const href = (route) => `/${route}`;
  const overview = yearOverviewMarkup(stats, { href });
  const categories = overview.match(/<section aria-labelledby="statistik-kategorien">([\s\S]*?)<\/section>/u)?.[1];
  assert.ok(categories);
  assert.doesNotMatch(categories, /<svg\b/u);
  assert.match(categories, /<a href="\/spiele\/">re\.play<\/a><\/th><td class="table-number">4<\/td><td class="table-number">1:40 h<\/td>/u);
  assert.match(categories, /Videos je Kategorie und Jahr/u);
  assert.match(overview, /id="videos-per-year-chart-title"/u);
  assert.match(overview, /id="hours-per-year-chart-title"/u);

  const page = yearPageMarkup(stats, 2020, { href, videoItem: (item) => item.title });
  const yearCategories = page.match(/<section aria-labelledby="statistik-kategorien">([\s\S]*?)<\/section>/u)?.[1];
  assert.ok(yearCategories);
  assert.match(yearCategories, /id="category-count-chart-title"/u);
  assert.match(yearCategories, /id="category-hours-chart-title"/u);
  assert.doesNotMatch(yearCategories, /<table\b/u);
});

test("verlinkt Jahresdiagramme und Tabellen zum passenden Abschnitt und zeigt lokale Sprungziele", () => {
  const withViews = { ...model, videos: model.videos.map((item) => ({ ...item, viewCount: 1 })) };
  const stats = yearStatistics(withViews);
  const href = (route) => `/${route}`;
  const overview = yearOverviewMarkup(stats, { href });
  const targetIn = (section, target) => {
    const body = overview.match(new RegExp(`<section aria-labelledby="${section}">([\\s\\S]*?)</section>`, "u"))?.[1];
    assert.ok(body);
    assert.ok(body.includes(`href="/statistik/2020/#${target}"`), `${section} → ${target}`);
  };
  targetIn("statistik-videos-pro-jahr", "statistik-monate");
  targetIn("statistik-stunden-pro-jahr", "statistik-laufzeit");
  targetIn("statistik-stunden-pro-jahr", "statistik-kennzahlen");
  targetIn("statistik-aufrufe", "statistik-aufrufe");
  targetIn("statistik-abschluss", "statistik-abschluss");
  targetIn("statistik-kategorien", "statistik-kategorien");
  const page = yearPageMarkup(stats, 2020, { href, videoItem: (item) => item.title });
  const navigation = page.match(/<nav class="game-page-navigation" aria-label="Abschnitte dieser Jahresstatistik">([\s\S]*?)<\/nav>/u)?.[1];
  assert.ok(navigation);
  for (const [, id] of navigation.matchAll(/href="\/statistik\/2020\/#([^"]+)"/gu)) {
    assert.ok(page.includes(`id="${id}"`), id);
  }
  assert.match(page, /id="statistik-laufzeit"/u);
  const withoutGames = yearStatistics({ ...model, games: [], videos: [video("only", "2021-01-01T10:00:00Z", null)] });
  const sparse = yearPageMarkup(withoutGames, 2021, { href, videoItem: (item) => item.title });
  assert.doesNotMatch(sparse, /href="[^"]*#statistik-(?:neue-spiele|laengste)"/u);
});

test("führt laufende Reihen über Jahre und rendert Diagramme mit escapten Namen", () => {
  const extended = { ...model, videos: [...model.videos, video("a0", "2018-01-10T10:00:00.000Z", 60, { games: [alpha] })] };
  const stats = yearStatistics(extended);
  const entry = stats.years.find(({ year }) => year === 2020);
  assert.equal(entry.topGames.find(({ game }) => game.id === "alpha").firstYear, 2018);
  assert.equal(entry.newGames.some(({ id }) => id === "alpha"), false);
  const href = (route) => `/${route}`;
  const videoItem = (item) => item.title;
  const page = yearPageMarkup(stats, 2020, { href, videoItem });
  assert.match(page, /<h1>Jahresstatistik 2020<\/h1>/u);
  assert.match(page, /Seit 2018/u);
  assert.match(page, /Beta &lt;b&gt;/u);
  assert.doesNotMatch(page, /Beta <b>/u);
  assert.match(page, /<svg [^>]*role="img"/u);
  assert.match(page, /1 Spiel hat/u);
  const overview = yearOverviewMarkup(stats, { href });
  assert.match(overview, /href="\/statistik\/2020\/#statistik-kennzahlen"/u);
  assert.match(overview, /aria-current="page">Jahresstatistik/u);
  assert.match(overview, /2:15 h|[0-9]+:[0-9]{2} h/u);
});
