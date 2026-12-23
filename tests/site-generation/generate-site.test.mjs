import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, symlink, utimes, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { generateSite, validateSite } from "../../src/site-generation/generate-site.mjs";
import { createSiteConfig } from "../../src/site-generation/site-config.mjs";
import { cssGzipBudget } from "../../src/site-generation/widget/css-budget.mjs";
import { normalizeSources, loadContentData } from "../../src/content-data/content-data.mjs";
import { descriptionHtml, jsonLd, renderSite } from "../../src/site-generation/site-render.mjs";
import { linkText } from "../../src/site-generation/site-html.mjs";
import { renderMarkdown } from "../../src/ai-bot-generation/site-markdown.mjs";

const channel = { id: "UC-build", title: "Pretty Old Pixel" };
const sitemapSchema = fileURLToPath(new URL("../fixtures/sitemap-output.xsd", import.meta.url));

function xmlLint(xml, args) {
  const result = spawnSync("xmllint", ["--nonet", ...args, "-"], { input: xml, encoding: "utf8" });
  if (result.error) throw result.error;
  return result;
}

function sitemapCount(xml, xpath) {
  const result = xmlLint(xml, ["--xpath", xpath]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout.trim(), /^\d+$/u);
  return Number(result.stdout.trim());
}

function assertSitemapDate(sitemap, route, date) {
  const url = `https://prettyoldpixel.com/${route}`;
  assert.equal(sitemapCount(sitemap, `count(//*[local-name()='url'][*[local-name()='loc' and text()='${url}'] and *[local-name()='lastmod' and text()='${date}']])`), 1, route);
}

function fixture(count = 53) {
  const videos = Array.from({ length: count }, (_, index) => ({
    id: `b${String(index).padStart(10, "0")}`, title: `Video ${index} – Retrospiel`,
    description: index === 0 ? "" : `Beschreibung ${index}\n\nWeitere Videos https://www.youtube.com/@PrettyOldPixel`,
    durationSeconds: 60 + index, publishedAt: new Date(Date.UTC(2020, 0, index + 1)).toISOString(),
  }));
  return {
    videos: { channel, complete: true, videos },
    playlists: { channel, complete: true, playlists: [] },
    magazines: { channel, videos: [] },
  };
}

function render(input = fixture(), baseUrl) {
  const config = createSiteConfig(baseUrl);
  const pages = renderSite(normalizeSources(input), config, config.href("assets/site.css"));
  return { pages, config, assets: new Map([["assets/site.css", "body{}"], ["assets/video-series.js", ""], ["assets/process-diagram.js", ""], ["favicon.webp", "image"], ["apple-touch-icon.png", "image"]]) };
}

function issueFixture() {
  const input = fixture(2);
  input.magazines.videos = input.videos.videos.map((video) => ({
    id: video.id, magazines: [{ name: "PC Games", issue: {
      label: "11/1992", year: 1992, months: [11], number: null, special: false,
    } }],
  }));
  return input;
}

const issueFile = /^zeitschriften\/(?!gaeste\/|videos\/)[^/]+\/(?!seite\/)[^/]+\/index\.html$/u;
const issuePage = (pages) => [...pages].find(([file]) => issueFile.test(file))[1].html;

test("verlinkt Kanalverweise im Fließtext und erhält Klartext-Metadaten und Markdown", () => {
  const { pages, config } = render(fixture(1));
  const link = '<a href="https://www.youtube.com/@PrettyOldPixel" rel="external">YouTube-Kanal Pretty Old Pixel <span aria-hidden="true">↗</span><span class="visually-hidden"> (externe Website)</span></a>';
  for (const [file, prefix] of [
    ["index.html", "Der Videokatalog zum "],
    ["about/index.html", "Diese Website ist der durchsuchbare Videokatalog zum "],
    ["contact/index.html", "Inhaltliche Originalquellen sind die öffentlich zugänglichen Videos vom "],
    ["privacy/index.html", "Diese Website bietet einen Überblick über öffentlich verfügbare Videos vom "],
  ]) {
    const page = pages.get(file);
    assert.ok(page.html.includes(`${prefix}${link}`), file);
    assert.match(renderMarkdown(page, config), /\[YouTube-Kanal Pretty Old Pixel[^\]]*\]\(<https:\/\/www\.youtube\.com\/@PrettyOldPixel>\)/u);
    assert.doesNotMatch(page.html.match(/<meta name="description"[^>]*>/u)[0], /<a\b/u);
  }
});

test("verlinkt Textstellen ohne HTML aus dem Text zu übernehmen", () => {
  const link = { url: "https://example.com/", label: "Kanal & Quelle" };
  assert.equal(linkText('<script> & "Text"', link), "&lt;script&gt; &amp; &quot;Text&quot;");
  assert.equal(linkText("Kanal & Quelle <b> Kanal & Quelle", link),
    '<a href="https://example.com/" rel="external">Kanal &amp; Quelle <span aria-hidden="true">↗</span><span class="visually-hidden"> (externe Website)</span></a> &lt;b&gt; <a href="https://example.com/" rel="external">Kanal &amp; Quelle <span aria-hidden="true">↗</span><span class="visually-hidden"> (externe Website)</span></a>');
  assert.throws(() => linkText("Kanal", { url: "javascript:alert(1)", label: "Kanal" }), /Ungültiger externer Link/u);
  assert.throws(() => linkText("Text", { ...link, label: "" }), /Linktext darf nicht leer sein/u);
});

test("enthält auf allen Seiten und in eingebetteten Player-Vorschauen nicht leere Bild-Alt-Texte", async () => {
  const model = await loadContentData(new URL("../../cache/", import.meta.url).pathname);
  const pages = renderSite(model, createSiteConfig(), "assets/site.css");
  const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  const decode = (value) => value.replace(/&(?:amp|lt|gt|quot|#39);/gu, (entity) => entities[entity]);
  let images = 0;
  let posters = 0;
  for (const [file, { html }] of pages) {
    const documents = [
      html,
      ...[...html.matchAll(/\b(?:srcdoc|data-poster)="([^"]*)"/gu)].map((match) => {
        posters++;
        return decode(match[1]);
      }),
    ];
    for (const document of documents) {
      for (const [image] of document.matchAll(/<img\b[^>]*>/gu)) {
        const alt = image.match(/\balt="([^"]*)"/u)?.[1];
        assert.ok(alt && decode(alt).trim(), `${file}: Bild ohne Alt-Text: ${image}`);
        images++;
      }
    }
  }
  assert.ok(images >= pages.size);
  assert.ok(posters > 0);
});

test("Datenschutz nennt Video- und Archivquellen als Linkliste", () => {
  const { pages } = render(fixture(1));
  const privacy = pages.get("privacy/index.html").html;
  const section = privacy.match(/<h2>Videoinformationen<\/h2>([\s\S]*?)<h2>/u)?.[1];
  assert.ok(section, "Abschnitt Videoinformationen vorhanden");
  const list = section.match(/<ul>([\s\S]*?)<\/ul>/u)?.[1];
  assert.ok(list, "Quellen stehen als Liste im Abschnitt Videoinformationen");
  const entries = [...list.matchAll(/<li>([\s\S]*?)<\/li>/gu)].map(([, entry]) => entry);
  const sources = [
    ["https://www.youtube.com/@PrettyOldPixel", "YouTube-Kanal Pretty Old Pixel"],
    ["https://www.kultmags.com/", "Kultmags"],
    ["https://reetroz.com/", "reetroz"],
    ["https://www.pcgamesdatabase.de/", "PC Games Database"],
    ["https://amr.abime.net/", "Amiga Magazine Rack (AMR)"],
    ["https://www.retromags.com/", "RetroMags"],
  ];
  assert.equal(entries.length, sources.length);
  for (const [index, [url, label]] of sources.entries()) {
    assert.ok(entries[index].includes(`<a href="${url}" rel="external">${label} `), label);
  }
});

test("Datenschutz zeigt die drei Player-Symbole bei ihren Erklärungen", () => {
  const { pages } = render(fixture(1));
  const privacy = pages.get("privacy/index.html").html;
  const section = privacy.match(/<h2>YouTube-Player<\/h2>([\s\S]*?)<h2>/u)?.[1];
  assert.ok(section, "Abschnitt YouTube-Player vorhanden");
  const symbols = [
    ["YouTube-Aktivierung", '<path d="M12 3v9m-5-7a9 9 0 1 0 10 0"/>'],
    ["Nächste Folge automatisch", '<path d="m4 5 9 7-9 7V5Zm10 0 8 7-8 7V5Z"/>'],
    ["Automatisch starten", '<path d="m7 4 14 8-14 8V4Z"/>'],
  ];
  for (const [label, path] of symbols) {
    const index = section.indexOf(`${path}</svg> „${label}“`);
    assert.ok(index > 0, `${label}: Originalsymbol direkt vor der Bezeichnung`);
    const opening = section.lastIndexOf("<svg", index);
    assert.ok(section.slice(opening, index).startsWith('<svg class="inline-icon"'), label);
    assert.ok(section.slice(opening, index).includes('aria-hidden="true"'), `${label}: dekoratives Symbol nicht doppelt vorgelesen`);
  }
  assert.equal((section.match(/class="inline-icon"/gu) ?? []).length, symbols.length);
});

test("alte allgemeine Seiten leiten auf englische Pfade außerhalb der Sitemap weiter", async (t) => {
  const options = await setup(t, fixture(1));
  for (const baseUrl of ["https://prettyoldpixel.com/", "https://example.org/projekt/"]) {
    await generateSite({ ...options, baseUrl });
    const sitemap = await readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8");
    const llms = await readFile(path.join(options.outputDirectory, "llms.txt"), "utf8");
    assert.ok(llms.includes("[YouTube-Kanal Pretty Old Pixel](https://www.youtube.com/@PrettyOldPixel)"));
    for (const [legacy, target] of [["ueber/", "about/"], ["kontakt/", "contact/"], ["datenschutz/", "privacy/"]]) {
      const redirect = await readFile(path.join(options.outputDirectory, legacy, "index.html"), "utf8");
      assert.ok(redirect.includes(`<meta http-equiv="refresh" content="0;url=../${target}">`));
      assert.ok(redirect.includes(`<link rel="canonical" href="${baseUrl}${target}">`));
      assert.ok(redirect.includes(`<a href="../${target}">Zur neuen Adresse</a>`));
      assert.ok(redirect.includes('content="noindex, follow"'));
      assert.ok(!sitemap.includes(`${baseUrl}${legacy}`));
      assert.ok(!llms.includes(`${baseUrl}${legacy}`));
      assert.ok(sitemap.includes(`${baseUrl}${target}`));
      const markdown = await readFile(path.join(options.outputDirectory, target, "index.md"), "utf8");
      assert.ok(markdown.includes(`HTML-Original: <${baseUrl}${target}>`));
    }
  }
});

test("Startseiten-Kategoriekacheln übernehmen die Schreibweise der Navigation", async () => {
  const model = await loadContentData(new URL("../../cache/", import.meta.url).pathname);
  const home = renderSite(model, createSiteConfig(), "assets/site.css").get("index.html").html;
  for (const entry of model.navigation.filter((item) => item.route !== "news/")) {
    assert.ok(home.includes(`<h3><a href="${entry.route}">${entry.name}</a></h3>`), entry.name);
  }
});

test("beschreibt nur sichtbare Menüpunkte, Startseitenthemen und Filterlisten mit passenden ItemLists", async () => {
  const models = [
    normalizeSources(fixture(1)),
    await loadContentData(new URL("../../cache/", import.meta.url).pathname),
  ];
  const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  const decode = (value) => value.replace(/&(?:amp|lt|gt|quot|#39);/gu, (entity) => entities[entity]);
  for (const model of models) {
    for (const baseUrl of ["https://prettyoldpixel.com/", "https://example.org/projekt/"]) {
      const config = createSiteConfig(baseUrl);
      const pages = renderSite(model, config, "assets/site.css");
      const home = pages.get("index.html").html;
      const section = home.match(/<section aria-labelledby="bereiche">([\s\S]*?)<\/section>/u)[1];
      const graph = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1])["@graph"];
      const lists = graph.find((entry) => entry["@type"] === "WebPage").mainEntity;
      const themes = [...section.matchAll(/<article><h3><a href="([^"]+)">([^<]+)<\/a>/gu)]
        .map(([, url, name]) => ({ url: decode(url), name: decode(name) }));
      const menu = home.match(/<nav aria-label="Hauptnavigation">([\s\S]*?)<\/nav>/u)[1];
      const menuItems = [...menu.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/gu)]
        .map(([, url, name]) => ({ url: decode(url), name: decode(name) }));
      const expected = [
        ...(menuItems.length ? [{ name: "Hauptnavigation", entries: menuItems }] : []),
        ...(themes.length ? [{ name: "Die Themen entdecken", entries: themes }] : []),
        ...[...section.matchAll(/<article><h3>([^<]+)<\/h3><ol class="theme-ranking">([\s\S]*?)<\/ol><\/article>/gu)]
          .map(([, name, ranking]) => ({
            name: decode(name),
            entries: [...ranking.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/gu)]
              .map(([, url, label]) => ({ url: decode(url), name: decode(label) })),
          })),
      ];
      assert.deepEqual(lists, expected.map(({ name, entries }) => ({
        "@type": "ItemList", name,
        itemListElement: entries.map((entry, index) => ({
          "@type": "ListItem", position: index + 1, ...entry,
        })),
      })));
      for (const list of lists) {
        for (const item of list.itemListElement) {
          const route = new URL(item.url, baseUrl).pathname.slice(new URL(baseUrl).pathname.length);
          assert.ok(pages.has(`${route}index.html`), item.url);
        }
      }
    }
  }
});

test("zeigt auf der Startseite den Markennamen nur im Kopf statt als zusätzliche Überschrift", () => {
  const { pages, config } = render();
  const html = pages.get("index.html").html;
  assert.ok(html.includes(`<a class="brand" href="./"><img class="brand-logo" src="${config.href("favicon.webp")}" alt="Pretty Old Pixel – Logo" width="40" height="40">Pretty Old Pixel</a>`));
  assert.ok(!html.includes("<h1>Pretty Old Pixel</h1>"));
  assert.ok(html.includes('<h1 class="visually-hidden">Pretty Old Pixel</h1>'));
  assert.ok(html.includes('<p class="lead">Retrospiele entdecken'));
});

test("beschreibt Websiteidentität und verlinkt quellengestützte Projekt- und Kontaktseiten", () => {
  for (const base of ["https://prettyoldpixel.com/", "https://example.org/projekt/"]) {
    const { pages, config, assets } = render(fixture(), base);
    validateSite(pages, assets, config);
    const home = pages.get("index.html").html;
    const graph = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1])["@graph"];
    const website = graph.find((entry) => entry["@type"] === "WebSite");
    const organization = graph.find((entry) => entry["@type"] === "Organization");
    assert.equal(new URL(website.url, base).href, base);
    assert.equal(website.publisher["@id"], organization["@id"]);
    assert.equal(organization["@id"], "./#org");
    assert.equal(new URL(organization.url, base).href, base);
    assert.equal(new URL(organization.logo, base).href, new URL("apple-touch-icon.png", base).href);
    assert.equal(organization.name, "Pretty Old Pixel");
    assert.equal(organization.description, "Privates, nicht kommerzielles Projekt über Retrospiele, Computerzeitschriften und Retro-Hardware.");
    assert.deepEqual(organization.sameAs, [
      "https://www.youtube.com/@PrettyOldPixel",
      "https://www.twitch.tv/prettyoldpixel",
    ]);
    assert.ok(!("contactPoint" in organization));
    assert.ok(!("address" in organization));
    assert.ok(!("offers" in organization));
    assert.equal(graph.find((entry) => entry["@type"] === "WebPage").isPartOf["@id"], website["@id"]);
    assert.equal(website.inLanguage, "de");
    assert.ok(home.includes("Retrospiele entdecken, alte Computerzeitschriften durchblättern"));
    for (const [route, type] of [["about/", "AboutPage"], ["contact/", "ContactPage"]]) {
      const html = pages.get(`${route}index.html`).html;
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/u)[1];
      const paragraphs = [...main.matchAll(/<p>([\s\S]*?)<\/p>/gu)].map((match) => match[1]).join(" ").replace(/<[^>]*>/gu, "");
      assert.ok(paragraphs.length >= 500, route);
      assert.ok(html.includes(`"@type":"${type}"`));
      assert.ok(html.includes('href="https://prettyoldpixel.de/" rel="external"'));
      assert.doesNotMatch(main, /href="[^"]*privacy\//u);
      assert.match(main, /<li><a href="https:\/\/prettyoldpixel\.de\/"[\s\S]*?<\/a>: Weitere Informationen/u);
      if (route === "about/") assert.match(main, /<li><a href="https:\/\/www\.twitch\.tv\/prettyoldpixel"[\s\S]*?<\/a>: Livestreams von Pretty Old Pixel\.<\/li>/u);
      assert.ok(!html.includes('"@type":"Organization"'));
      assert.ok(!html.includes('"contactPoint"'));
      for (const page of pages.values()) assert.ok(page.html.includes(`href="${config.href(route, page.route)}"`));
    }
  }
});

test("zeigt den Discord-Server nur in der Linkliste der erzeugten Kontaktseite", async (t) => {
  const options = await setup(t, fixture(1));
  await generateSite(options);
  const contact = await readFile(path.join(options.outputDirectory, "contact/index.html"), "utf8");
  const about = await readFile(path.join(options.outputDirectory, "about/index.html"), "utf8");
  const links = (html) => html.match(/<h2>Weiterführende Links<\/h2>\s*<ul>([\s\S]*?)<\/ul>/u)[1];
  const discord = '<li><a href="https://discord.gg/7Gkh4XxVu" rel="external">Discord-Server von Pretty Old Pixel <span aria-hidden="true">↗</span><span class="visually-hidden"> (externe Website)</span></a>: Community-Server zum Kanal: Austausch und Hinweise zu Videos.</li>';
  assert.doesNotMatch(about, /discord\.gg/u);
  assert.equal((links(about).match(/<li>/gu) ?? []).length, 4);
  for (const url of ["https://prettyoldpixel.de/", "https://www.youtube.com/@PrettyOldPixel", "https://www.twitch.tv/prettyoldpixel", "../so-entsteht-die-seite/"]) {
    assert.ok(links(about).includes(`href="${url}"`), url);
  }
  assert.ok(links(contact).includes(discord));
  assert.equal((links(contact).match(/<li>/gu) ?? []).length, 4);
  assert.doesNotMatch(links(contact), /twitch\.tv/u);
});

test("entfernt Startseite nur aus der Hauptnavigation und behält Markenlink und Brotkrümel", () => {
  const { pages, config } = render(issueFixture());
  for (const { html, route } of pages.values()) {
    const header = html.match(/<header[\s\S]*?<\/header>/u)[0];
    assert.ok(!header.includes(">Startseite</a>"));
    const pageConfig = config.forPage(route);
    assert.ok(header.includes(`<a class="brand" href="${pageConfig.href()}"><img class="brand-logo" src="${pageConfig.href("favicon.webp")}" alt="Pretty Old Pixel – Logo" width="40" height="40">Pretty Old Pixel</a>`));
    assert.equal((header.match(/class="brand-logo"/gu) ?? []).length, 1);
  }
  assert.ok(pages.get("zeitschriften/pc-games/index.html").html.includes('href="../../">Startseite</a>'));
});

test("eigene Seitentexte verwenden keine förmliche Ansprache oder veraltete Abschluss-Schreibweise", () => {
  const { pages } = render(issueFixture());
  for (const [file, { html }] of pages) {
    assert.doesNotMatch(html, /\b(?:Ihnen|Ihre[nmrse]*)\b|(?:[Ww]ählen|[Öö]ffnen|[Ss]tarten|[Nn]utzen|[Ee]ntdecken|[Kk]önnen|[Ff]inden) Sie\b|Abschlußgespräch/u, file);
  }
  assert.match(pages.get("privacy/index.html").html, /wenn du den Schalter <svg class="inline-icon"[^>]*>.*?<\/svg> „YouTube-Aktivierung“ einschaltest oder im Vorschaubild „YouTube-Player aktivieren“ wählst/u);
  assert.match(pages.get("404.html").html, /findest du die Videos/u);
});

test("verlinkt YouTube und Twitch als externe Kanäle in der letzten Fußzeile jeder Seite", () => {
  const { pages } = render(issueFixture());
  for (const { html } of pages.values()) {
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/u)[1];
    assert.equal((footer.match(/<p>/gu) ?? []).length, 1);
    const lastParagraph = [...footer.matchAll(/<p>([\s\S]*?)<\/p>/gu)].at(-1)[1];
    assert.ok(lastParagraph.includes('href="https://www.youtube.com/prettyoldpixel" rel="external"'));
    assert.ok(lastParagraph.includes('href="https://www.twitch.tv/prettyoldpixel" rel="external"'));
    assert.ok(lastParagraph.startsWith("Pretty Old Pixel"));
    assert.ok(lastParagraph.includes(">YouTube "));
    assert.ok(lastParagraph.includes(">Twitch "));
    assert.equal((lastParagraph.match(/externe Website/gu) ?? []).length, 2);
  }
});

test("trennt jede Ebene der Brotkrümelnavigation mit einem dekorativen Unicode-Pfeil", () => {
  const { pages } = render(issueFixture());
  for (const { html } of pages.values()) {
    const breadcrumbs = html.match(/<ol class="breadcrumbs">([\s\S]*?)<\/ol>/u)[1];
    const levels = (breadcrumbs.match(/<li>/gu) ?? []).length;
    const separator = '<span class="breadcrumb-separator" aria-hidden="true"> → </span>';
    assert.equal(breadcrumbs.split(separator).length - 1, levels - 1);
    assert.ok(!breadcrumbs.startsWith(`<li>${separator}`));
    assert.equal((breadcrumbs.match(/aria-current="page"/gu) ?? []).length, 1);
    assert.match(breadcrumbs, /<span aria-current="page">[^<]+<\/span><\/li>$/u);
  }
});

async function setup(t, input = fixture()) {
  const directory = await mkdtemp(path.join(tmpdir(), "pretty-pixel-build-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const cacheDirectory = path.join(directory, "cache");
  const outputDirectory = path.join(directory, "docs");
  await mkdir(cacheDirectory);
  async function save(data) {
    await Promise.all(Object.entries({
      "youtube-videos.json": data.videos,
      "youtube-playlists.json": data.playlists,
      "blaetterabend-videos.json": data.magazines,
    }).map(([file, value]) => writeFile(path.join(cacheDirectory, file), JSON.stringify(value))));
  }
  await save(input);
  return {
    cacheDirectory, outputDirectory, save,
    logger: { log() {}, warn() {} },
  };
}

test("erzeugt News mit Sonstiges-Detailseiten ohne Gesamtkatalog", () => {
  const { pages, config, assets } = render();
  assert.equal(pages.size, 63);
  assert.ok(![...pages.keys()].some((file) => file.startsWith("videos/")));
  assert.ok(pages.get("news/index.html").html.includes('href="../sonstiges/video-52-retrospiel/#video-b0000000052"'));
  for (const page of pages.values()) {
    assert.ok(!page.html.includes("Alle Videos"));
    assert.ok(!/href="[^"]*videos\//u.test(page.html));
    assert.ok(page.html.includes(`rel="canonical" href="${config.absolute(page.route)}"`));
  }
  assert.ok(![...pages.values()].some((page) => /href="[^"]*\/spiele\/|href="[^"]*\/zeitschriften\//u.test(page.html)));
  assert.ok(validateSite(pages, assets, config).maxHtmlGzip < 50 * 1024);
});

test("rendert News-Inhalte vollständig ohne Laufzeit-JavaScript und setzt VideoObject-Metadaten korrekt", () => {
  const { pages } = render();
  const news = pages.get("news/index.html").html;
  assert.equal((news.match(/<li><article>/gu) ?? []).length, 20);
  assert.ok(news.includes("<time datetime="));
  const video = issuePage(render(issueFixture()).pages);
  const graph = JSON.parse(video.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1])["@graph"];
  const schema = graph.find((item) => item["@type"] === "VideoObject" && item.sameAs.endsWith("b0000000001"));
  assert.equal(schema.duration, "PT1M1S");
  assert.equal(schema.uploadDate, "2020-01-02T00:00:00.000Z");
  assert.equal(schema.contentUrl, undefined);
  assert.ok(schema.url.endsWith("#video-b0000000001"));
  assert.equal(graph.at(-1)["@type"], "BreadcrumbList");
  assert.equal((video.match(/<script/gu) ?? []).length, 3);
  assert.ok(!video.includes("dateModified"));
});

test("beschreibt Seiteninhalte in Einleitungen und SEO-Texten statt Datenaufbereitung", () => {
  const input = issueFixture();
  input.magazines.videos[1].magazines[0].issue = {
    label: "1/1993", year: 1993, months: [1], number: null, special: false,
  };
  input.videos.videos.push({
    id: "b0000000002", title: "Blätterabend mit Gast",
    description: "Originalbeschreibung: Abruf der Daten bleibt unverändert.",
    publishedAt: "2020-02-01T00:00:00Z",
  });
  input.magazines.videos.push({ id: "b0000000002", magazines: [] });
  const { pages } = render(input);
  for (const [file, { html }] of pages) {
    if (file === "privacy/index.html") continue;
    const description = html.match(/<meta name="description" content="([^"]+)">/u)[1];
    assert.doesNotMatch(description, /Abruf|Metadaten|bestimmbar|chronologisch|Das Jahr bezeichnet/u, file);
    assert.ok(html.includes(`<meta property="og:description" content="${description}">`), file);
    const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gu, "")
      .replace(/<div class="description">[\s\S]*?<\/div>/gu, "");
    assert.doesNotMatch(content, /Maßgeblich ist|Jahrgänge beziehen sich|Das Jahr bezeichnet|nicht eindeutig bestimmbar/u, file);
  }
  const news = pages.get("news/index.html").html;
  assert.match(news, /Neue Videos von Pretty Old Pixel: Retrospiele, Blätterabende, Hardware und Gespräche/u);
  assert.match(pages.get("zeitschriften/index.html").html, /Computerzeitschrift.*im Blätterabend/u);
  const standalone = pages.get("zeitschriften/videos/blatterabend-mit-gast/index.html");
  assert.ok(standalone);
  assert.match(standalone.html, /Originalbeschreibung: Abruf der Daten bleibt unverändert\./u);
  const privacy = pages.get("privacy/index.html").html;
  assert.doesNotMatch(privacy, /pretty-old-pixel:app:\*/u);
  assert.match(privacy, /<h3>Darstellung und Player-Einstellungen<\/h3>\s*<p>Die Darstellung folgt/u);
  assert.match(privacy, /IP-Adresse/u);
  assert.match(privacy, /Local Storage/u);
});

test("nennt die öffentliche App-Adresse statt interner Speicherschlüssel", () => {
  const config = createSiteConfig();
  config.offlineApp = true;
  const privacy = renderSite(normalizeSources(fixture()), config, "assets/site.css").get("privacy/index.html").html;
  assert.ok(privacy.includes("Die Offline-App unter https://prettyoldpixel.com/app/ speichert ihre Einstellungen"));
  assert.doesNotMatch(privacy, /pretty-old-pixel:app:\*/u);
});

test("macht Gastvorschauen mit Heftausgaben und Namen der Gäste konkret", () => {
  const input = issueFixture();
  input.videos.videos[0].title = "Blätterabend mit @VirtualDimension – PC Games 11/1992";
  const { pages } = render(input);
  const html = pages.get("zeitschriften/gaeste/virtualdimension/index.html").html;
  const description = html.match(/<meta name="description" content="([^"]+)">/u)[1];
  assert.match(description, /Blätterabend mit @VirtualDimension: Blättere in PC Games 11\/1992/u);
  assert.doesNotMatch(description, /zugehörigen Zeitschriftenausgaben|Seite 1 von 1/u);
  const issueDescription = issuePage(pages).match(/<meta name="description" content="([^"]+)">/u)[1];
  assert.match(issueDescription, /Blätterabend zu PC Games 11\/1992: Blättere gemeinsam durch die historische Ausgabe/u);
});

test("verlinkt YouTube-Thumbnails als Social-Vorschaubilder auf Videoseiten", () => {
  const { pages } = render(issueFixture());
  const assertPreviewImage = (html) => {
    const image = html.match(/<meta property="og:image" content="([^"]+)">/u)?.[1];
    assert.match(image ?? "", /^https:\/\/i\.ytimg\.com\/vi\/b\d{10}\/mqdefault\.jpg$/u);
    assert.ok(html.includes(`<meta name="twitter:image" content="${image}">`));
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
    assert.match(html, /<meta property="og:image:alt" content="Vorschaubild: Video \d+ – Retrospiel">/u);
    assert.match(html, /<meta name="twitter:image:alt" content="Vorschaubild: Video \d+ – Retrospiel">/u);
    assert.ok(html.includes('<meta property="og:type" content="website">'));
  };
  assertPreviewImage(pages.get("index.html").html);
  assertPreviewImage(pages.get("news/index.html").html);
  assertPreviewImage(issuePage(pages));
  assert.ok(!pages.get("privacy/index.html").html.includes('property="og:image"'));
});

test("zeigt kompakte Videodaten in Berliner Winter- und Sommerzeit mit unverändertem ISO-Datum", () => {
  const input = issueFixture();
  const cases = [
    ["2016-11-23T17:42:00.000Z", "23.11.2016, 18:42", "23.11.2016"],
    ["2017-07-01T22:30:00.000Z", "02.07.2017, 00:30", "02.07.2017"],
  ];
  input.videos.videos.forEach((video, index) => {
    video.publishedAt = cases[index][0];
    video.durationSeconds = 929;
  });
  const { pages } = render(input);
  const news = pages.get("news/index.html").html;
  const detail = issuePage(pages);
  const menu = detail.match(/<details class="episode-menu"[\s\S]*?<\/details>/u)[0];
  for (const [iso, label, date] of cases) {
    const time = `<time datetime="${iso}">${label}</time>`;
    assert.ok(news.includes(`${time} · 15:29`));
    assert.ok(detail.includes(time));
    assert.ok(menu.includes(`<time datetime="${iso}">${date}</time>`));
    assert.ok(detail.includes(`"uploadDate":"${iso}"`));
  }
  let dates = 0;
  for (const [file, { html }] of pages) {
    for (const [, iso, label] of html.matchAll(/<time datetime="([^"]+)">([^<]+)<\/time>/gu)) {
      dates += 1;
      assert.ok(Number.isFinite(Date.parse(iso)), file);
      assert.ok(!/Europe\/Berlin|\b(?:UTC|MEZ|MESZ|GMT|CET|CEST)\b|[+-]\d{2}:?\d{2}|\dZ\b|Uhr/u.test(label), `${file}: ${label}`);
    }
  }
  assert.ok(dates > 0);
});

test("zeigt auf der Startseite korrekte Statistik statt neuer Videos und zählt Heftausgaben nur einmal", () => {
  const input = issueFixture();
  input.videos.videos[0].durationSeconds = 3600;
  input.videos.videos[1].durationSeconds = 1800;
  const { pages, config, assets } = render(input);
  const home = pages.get("index.html").html;
  for (const [label, value] of [["Videos insgesamt", "2"], ["Zeitschriften", "1"], ["Heftausgaben", "1"], ["Spiele", "0"], ["Playlists", "0"], ["Stunden Video", "1"]]) {
    assert.ok(home.includes(`<dt>${label}</dt><dd>${value}</dd>`), label);
  }
  assert.ok(!home.includes('class="channel-history"'));
  assert.ok(!home.includes("Videogeschichte"));
  assert.ok(home.includes('href="zeitschriften/"'));
  assert.ok(home.includes('href="news/"'));
  assert.ok(!home.includes("Zu den 20 neuesten Videos"));
  assert.ok(home.includes("nicht addierbar"));
  assert.ok(!home.includes('class="video-list"'));
  assert.ok(!home.includes("Neu auf dem Kanal"));
  assert.ok(!home.includes("VideoObject"));
  const graph = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1])["@graph"];
  const lists = graph.find((entry) => entry["@type"] === "WebPage").mainEntity;
  assert.deepEqual(lists.map((list) => list.name), ["Hauptnavigation", "Die Themen entdecken"]);
  assert.deepEqual(lists.find((list) => list.name === "Die Themen entdecken").itemListElement
    .map((item) => item.url), ["zeitschriften/"]);
  assert.ok(!home.includes("iframe"));
  assert.ok(!/Cache|lokal|bestätigt|fachlich geprüft/u.test(home));
  assert.ok(!home.includes('script type="module"'));
  validateSite(pages, assets, config);
});

test("verlinkt die Jahresstatistik als Text unter den Themen, nur für vorhandene Jahre", () => {
  const input = fixture(2);
  const link = '<a href="statistik/">Jahresstatistik</a>';
  let home = render(input).pages.get("index.html").html;
  assert.ok(home.includes(`Die ${link} zeigt Zahlen für 1 Jahr.`));
  assert.ok(home.indexOf(link) > home.indexOf("nicht addierbar."));
  assert.ok(!home.includes(`<h3>${link}</h3>`));

  input.videos.videos[1].publishedAt = "2021-01-01T12:00:00.000Z";
  home = render(input).pages.get("index.html").html;
  assert.ok(home.includes(`Die ${link} zeigt Zahlen für 2 Jahre.`));

  for (const video of input.videos.videos) video.publishedAt = null;
  const pages = render(input).pages;
  assert.ok(!pages.get("index.html").html.includes(link));
  assert.ok(!pages.has("statistik/index.html"));
});

test("zeigt den Katalogkartenlink im Absatz zur Jahresstatistik und auch ohne Jahreszahlen", () => {
  const input = fixture(1);
  const options = { games: [{
    id: "retrospiel", name: "Retrospiel", aliases: [], platforms: [], playlistIds: [],
    videoIds: [input.videos.videos[0].id], confirmedSingle: true,
  }], sections: [] };
  const config = createSiteConfig();
  const home = () => renderSite(normalizeSources(input, options), config, "assets/site.css").get("index.html").html;
  const mapLink = 'Erkunde die Themen beim <a href="entdecken/">Flug durch den Katalog</a>.';
  let html = home();
  assert.ok(html.includes(`<p>Die <a href="statistik/">Jahresstatistik</a> zeigt Zahlen für 1 Jahr. ${mapLink}</p>`));
  assert.equal(html.split(mapLink).length - 1, 1);
  input.videos.videos[0].publishedAt = null;
  html = home();
  assert.ok(html.includes(`<p>${mapLink}</p>`));
  assert.ok(!html.includes('href="statistik/"'));
});

test("kennzeichnet unvollständige Laufzeiten und zeigt keine Videogeschichte bei fehlenden Datumswerten", () => {
  const input = fixture(2);
  input.videos.videos[0].durationSeconds = 7200;
  input.videos.videos[1].durationSeconds = null;
  for (const video of input.videos.videos) video.publishedAt = null;
  const home = render(input).pages.get("index.html").html;
  assert.ok(home.includes("<dt>Stunden Video</dt><dd>2</dd>"));
  assert.ok(home.includes("Bekannte Laufzeiten: 1 von 2 Videos"));
  assert.ok(!home.includes("Videogeschichte"));
  assert.ok(!home.includes("datetime="));
  input.videos.videos[0].durationSeconds = null;
  assert.ok(!render(input).pages.get("index.html").html.includes("<dt>Stunden Video</dt>"));
});

test("zählt unterschiedliche Zeitschriften in der Infobox statt Videos oder Mehrfachzuordnungen", () => {
  for (const count of [0, 1, 2]) {
    const input = issueFixture();
    input.magazines.videos = input.magazines.videos.slice(0, count);
    const home = render(input).pages.get("index.html").html;
    if (count === 0) {
      assert.ok(!home.includes('href="zeitschriften/">Blätterabend</a>'));
    } else {
      const box = home.match(/<article><h3><a href="zeitschriften\/">Blätterabend<\/a>[\s\S]*?<\/article>/u)[0];
      assert.ok(box.includes('<p class="theme-count">1 Zeitschrift</p>'));
      assert.ok(!box.includes("Video"));
      assert.ok(home.includes(`<dt>Heftausgaben</dt><dd>1</dd>`));
    }
  }
  const input = issueFixture();
  input.magazines.videos[1].magazines.push({
    ...input.magazines.videos[1].magazines[0], name: "Power Play",
  });
  const home = render(input).pages.get("index.html").html;
  assert.ok(home.includes('<a href="zeitschriften/">Blätterabend</a></h3><p class="theme-count">2 Zeitschriften</p>'));
});

test("berechnet Startseitenzahlen nur aus öffentlichen Videos und aktualisiert Mengen ohne Videoliste", async (t) => {
  const input = fixture(2);
  input.videos.videos.push({ id: "f0000000000", title: "Zukunft", publishedAt: "2099-01-01T00:00:00Z" });
  const options = await setup(t, input);
  await generateSite(options);
  const homeFile = path.join(options.outputDirectory, "index.html");
  assert.ok((await readFile(homeFile, "utf8")).includes("<dt>Videos insgesamt</dt><dd>2</dd>"));
  input.videos.videos.shift();
  await options.save(input);
  await generateSite(options);
  assert.ok((await readFile(homeFile, "utf8")).includes("<dt>Videos insgesamt</dt><dd>1</dd>"));
});

test("erzeugt absolute Canonicals und Open-Graph-URLs bei relativen Links, Assets und JSON-LD", () => {
  for (const input of [fixture(), issueFixture()]) {
    for (const baseUrl of [undefined, "https://example.org/anderer/tiefer/pfad/", "http://localhost:8000/"]) {
      const { pages, config, assets } = render(input, baseUrl);
      validateSite(pages, assets, config);
      for (const page of pages.values()) {
        const canonical = page.html.match(/<link rel="canonical" href="([^"]+)">/u)[1];
        assert.equal(canonical, config.absolute(page.route));
        assert.equal(new URL(canonical).href, canonical);
        assert.ok(!page.html.includes('href="/'));
        assert.ok(!page.html.includes('src="/'));
        assert.ok(page.html.includes(`rel="icon" type="image/webp" href="${config.href("favicon.webp", page.route)}"`));
        assert.ok(page.html.includes(`rel="apple-touch-icon" sizes="180x180" href="${config.href("apple-touch-icon.png", page.route)}"`));
        assert.ok(page.html.includes(`rel="stylesheet" href="${config.href("assets/site.css", page.route)}"`));
        assert.ok(page.html.includes(`property="og:url" content="${canonical}"`));
        const breadcrumbs = JSON.parse(page.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1])["@graph"].at(-1);
        assert.equal(breadcrumbs.itemListElement[0].item, config.href("", page.route));
      }
    }
  }
});

test("lehnt relative, falsche oder doppelte Canonicals ab", () => {
  const { pages, config, assets } = render(issueFixture());
  const page = pages.get("news/index.html");
  const original = page.html;
  const canonical = `<link rel="canonical" href="${config.absolute(page.route)}">`;
  for (const invalid of [
    "",
    '<link rel="canonical" href="./">',
    '<link rel="canonical" href="/prettyOldPixel/news/">',
    '<link rel="canonical" href="https://example.org/news/">',
    `<link rel="canonical" href="${config.absolute()}">`,
    `<link rel="canonical" href="${config.absolute(page.route)}?t=90#video">`,
    `${canonical}${canonical}`,
  ]) {
    page.html = original.replace(canonical, invalid);
    assert.throws(() => validateSite(pages, assets, config), /Canonical/u);
  }
  page.html = original;
  assert.throws(() => validateSite(pages, assets, createSiteConfig("https://example.org/")), /Canonical/u);
});

test("lehnt absolute interne JSON-LD-URLs und Skriptpfade ab", () => {
  const { pages, config, assets } = render(issueFixture());
  const page = pages.get("news/index.html");
  const original = page.html;
  page.html = original.replace('"@id":"./#page"', `"@id":"${config.absolute("news/")}#page"`);
  assert.notEqual(page.html, original);
  assert.throws(() => validateSite(pages, assets, config), /seitenrelativ/u);
  page.html = original;
  const detail = [...pages.values()].find((page) => page.html.includes('type="module"'));
  detail.html = detail.html.replace(/(<script type="module" src=")[^"]+/u, `$1${config.absolute("assets/video-series.js")}`);
  assert.throws(() => validateSite(pages, assets, config), /seitenrelativ/u);
});

test("bindet den zugänglichen Darstellungs-Schalter und sein minifiziertes Inline-Skript vor dem CSS auf jeder Seite ein", async () => {
  const { pages, config, assets } = render(issueFixture());
  const source = await readFile(new URL("../../src/site-generation/theme.js", import.meta.url), "utf8");
  for (const page of pages.values()) {
    const inline = page.html.match(/<script>([\s\S]*?)<\/script>/u);
    assert.ok(inline);
    assert.ok(inline.index < page.html.indexOf('rel="stylesheet"'));
    assert.ok(inline[1].length < source.length * 0.7);
    assert.doesNotMatch(inline[1], /[\r\n]/u);
    assert.doesNotMatch(page.html, /<script[^>]+src="[^"]*theme[^"]*"/u);
    const header = page.html.match(/<header[\s\S]*?<\/header>/u)[0];
    assert.ok(header.includes('type="button" class="theme-toggle" data-theme-toggle hidden'));
    assert.ok(header.includes('aria-label="Darstellungsmodus wechseln"'));
    assert.ok(!header.includes("data-theme-status"));
    assert.match(header, /<li class="navigation-control"><a [^>]+>[^<]+<\/a><button/u);
    assert.match(header, /<details class="navigation-menu"><summary>Menü<\/summary><ul>/u);
  }
  validateSite(pages, assets, config);
});

test("escapet Quelltexte und JSON-LD, verlinkt nur HTTP(S) und kennzeichnet externe Ziele", () => {
  const input = issueFixture();
  input.videos.videos[0].title = '<img src=x onerror="alert(1)">';
  input.videos.videos[0].description = '</script><script>alert("x")</script>\n\nhttps://example.com/?x=1&y=2. javascript:alert(1)';
  const { pages, config, assets } = render(input);
  const html = issuePage(pages);
  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes('href="https://example.com/?x=1&amp;y=2" rel="external"'));
  assert.equal((html.match(/<script/gu) ?? []).length, 3);
  assert.ok(!jsonLd({ text: "</script>\u2028" }).includes("</script>"));
  assert.ok(descriptionHtml("https://example.com/path).").endsWith("</a>).</p>"));
  validateSite(pages, assets, config);
});

test("lädt vor Aktivierung keinen YouTube-Player und dokumentiert den aktuellen Datenschutzstand", () => {
  const { pages } = render(issueFixture());
  const html = issuePage(pages);
  assert.ok(!/<iframe[^>]*\ssrc="/u.test(html));
  assert.ok(html.includes('srcdoc="'));
  assert.ok(html.includes('name="issue-player"'));
  assert.ok(html.includes('name="issue-player"'));
  assert.ok(html.includes('data-player-enable disabled'));
  assert.ok(html.includes('data-video-widget'));
  assert.ok(html.includes('data-player-notice role="status" hidden'));
  assert.ok(html.includes('data-player-url="https://www.youtube-nocookie.com/embed/b0000000000"'));
  assert.ok(html.includes('Vorschaubild von YouTube · Player erst nach Aktivierung.'));
  assert.ok(!html.includes('href="#datenschutzhinweis"'));
  assert.ok(html.match(/<footer[\s\S]*?<\/footer>/u)[0].includes(">YouTube-Einbindung und Datenschutz</a>"));
  assert.equal((html.match(/<iframe /gu) ?? []).length, 1);
  assert.equal((html.match(/data-video-panel /gu) ?? []).length, 2);
  assert.ok(html.includes("keine Beschreibung vorhanden"));
  const privacy = pages.get("privacy/index.html").html;
  for (const text of ["nicht kommerziell", "GitHub Pages", "Auslieferung und Schutz über Cloudflare", "Externe Inhalte und Logos", "Symbol ↗", "statische Dateien", "Marken- und Kennzeichenrechte", "IP-Adresse", "Standardvertragsklauseln", "keine Cloudflare Web Analytics", "i.ytimg.com", "youtube-nocookie.com", "offizielle YouTube-IFrame-API", "Nächste Folge automatisch", "Local Storage", "YouTube-Aktivierung", "Automatisch starten", "Autostart", "Session Storage"]) {
    assert.ok(privacy.includes(text), text);
  }
  for (const url of ["https://www.cloudflare.com/de-de/privacypolicy/", "https://www.cloudflare.com/de-de/trust-hub/gdpr/", "https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/"]) {
    assert.ok(privacy.includes(`href="${url}" rel="external"`), url);
  }
  for (const page of pages.values()) assert.ok(page.html.includes(`href="${createSiteConfig().href("privacy/", page.route)}"`));
  assert.ok(pages.get("404.html").html.includes('content="noindex, follow"'));
});

test("stellt Zeitschriften mit Archiv-Match-Typ dar, ohne Cover-Hotlinks oder Phantomseiten", () => {
  const input = fixture(1);
  input.magazines.videos = [{
    id: input.videos.videos[0].id,
    magazines: [{ name: "Computer Gaming World", issue: null,
      reetroz: { match: "magazine", pageUrl: "https://reetroz.com/magazines/cgw", coverUrl: "https://example.com/cover.jpg" },
    }],
  }];
  const { pages, config, assets } = render(input);
  const html = pages.get("zeitschriften/computer-gaming-world/index.html").html;
  assert.ok(html.includes("Computer Gaming World"));
  assert.ok(html.includes("Zeitschriftenübersicht"));
  assert.ok(html.includes('"@type":"Periodical"'));
  assert.ok(!html.includes("cover.jpg"));
  validateSite(pages, assets, config);
});

test("prüft das JavaScript-Budget pro Seite statt unverbundene Interaktionsskripte zu addieren", () => {
  const { pages, config, assets } = render(issueFixture());
  const script = Array.from({ length: 50000 }, (_, i) => `${i}:${Math.imul(i, 2654435761) >>> 0};`).join("").slice(0, 7000);
  const size = gzipSync(script).length;
  assert.ok(size < 5 * 1024 && size * 2 > 5 * 1024);
  assets.set("assets/video-series.js", script);
  assets.set("assets/game-table.js", script);
  const news = pages.get("news/index.html");
  news.html = news.html.replace("</head>", '<script defer src="../assets/game-table.js"></script></head>');
  assert.ok(validateSite(pages, assets, config).jsGzip < 5 * 1024);
  news.html = news.html.replace(/<script>[\s\S]*?<\/script>/u, `<script>${script}</script>`);
  assert.throws(() => validateSite(pages, assets, config), /JavaScript überschreitet/u);
});

test("validiert defekte Links, Fragmente und HTML-/CSS-Budgets als Build-Fehler", () => {
  const { pages, config, assets } = render(fixture(1), "https://example.org/prettyOldPixel/");
  const original = pages.get("index.html").html;
  pages.get("index.html").html += '<a href="fehlt/">Falsch</a>';
  assert.throws(() => validateSite(pages, assets, config), /Nicht erzeugtes Linkziel/u);
  pages.get("index.html").html = `${original}<a href="#nicht-vorhanden">Falsch</a>`;
  assert.throws(() => validateSite(pages, assets, config), /Unbekanntes Fragment/u);
  pages.get("index.html").html = `${original}<a href="/videos/">Falsch</a>`;
  assert.throws(() => validateSite(pages, assets, config), /Projektpfad/u);
  for (const url of ["/prettyOldPixel/news/", `${config.baseUrl}news/`]) {
    pages.get("index.html").html = `${original}<a href="${url}">Falsch</a>`;
    assert.throws(() => validateSite(pages, assets, config), /seitenrelativ/u);
  }
  pages.get("index.html").html = `${original}<a href="https://example.com/">Extern</a>`;
  assert.throws(() => validateSite(pages, assets, config), /ohne Kennzeichnung/u);
  pages.get("index.html").html = `${original}<img src="https://example.com/cover.jpg" width="320" height="180" alt="Cover">`;
  assert.throws(() => validateSite(pages, assets, config), /Unerlaubte externe Ressource/u);
  pages.get("index.html").html = `${original}<picture><source type="image/webp" srcset="https://example.com/logo.webp"></picture>`;
  assert.throws(() => validateSite(pages, assets, config), /Unerlaubte externe Ressource/u);
  pages.get("index.html").html = `${original}<picture><source type="image/webp" srcset="missing-logo.webp"></picture>`;
  assert.throws(() => validateSite(pages, assets, config), /Nicht erzeugtes Linkziel/u);
  pages.get("index.html").html = original;
  const noise = Array.from({ length: 50000 }, (_, i) => `${i}:${Math.imul(i, 2654435761) >>> 0};`).join("");
  assert.ok(gzipSync(noise).length > 50 * 1024);
  assets.set("assets/site.css", noise);
  assert.throws(() => validateSite(pages, assets, config), /CSS überschreitet/u);
  assets.set("assets/site.css", "");
  assets.set("assets/video-series.js", noise);
  assert.throws(() => validateSite(pages, assets, config), /JavaScript überschreitet/u);
  assets.set("assets/video-series.js", "");
  pages.get("index.html").html = original + '<script type="module" src="https://example.com/script.js"></script>';
  assert.throws(() => validateSite(pages, assets, config), /Unerlaubte externe Ressource/u);
  pages.get("index.html").html = original + noise;
  assert.throws(() => validateSite(pages, assets, config), /HTML überschreitet/u);
});

test("akzeptiert CSS genau am gzip-Budget und lehnt ein Byte darüber ab", () => {
  const { pages, assets, config } = render();
  assets.set("assets/site.css", "");
  const noise = Buffer.concat(Array.from({ length: Math.ceil(cssGzipBudget / 32) }, (_, index) =>
    createHash("sha256").update(`css-budget-${index}`).digest()));
  const samples = new Map();
  for (let length = cssGzipBudget - 100; length <= cssGzipBudget; length += 1) {
    const content = noise.subarray(0, length);
    samples.set(gzipSync(content).length, content);
  }
  for (const bytes of [cssGzipBudget, cssGzipBudget + 1]) {
    assert.ok(samples.has(bytes), `Testdaten für ${bytes} Bytes gzip fehlen.`);
  }
  assets.set("assets/site.css", samples.get(cssGzipBudget));
  assert.equal(validateSite(pages, assets, config).cssGzip, cssGzipBudget);
  assets.set("assets/site.css", samples.get(cssGzipBudget + 1));
  assert.throws(() => validateSite(pages, assets, config), {
    message: `CSS überschreitet ${cssGzipBudget / 1024} KiB gzip: ${cssGzipBudget + 1} Bytes.`,
  });
});

test("baut offline, validiert die Sitemap und übernimmt unveränderte Dateien", async (t) => {
  const options = await setup(t);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error("Netzwerk im Build verboten"); };
  t.after(() => { globalThis.fetch = originalFetch; });
  const first = await generateSite(options);
  assert.equal(first.pages, 63);
  assert.equal(first.reused, 0);
  assert.ok(first.cssGzip <= cssGzipBudget);
  assert.ok(first.jsGzip <= 5 * 1024);
  const favicon = await readFile(path.join(options.outputDirectory, "favicon.webp"));
  assert.deepEqual(favicon, await readFile(new URL("../../src/site-generation/assets/favicon.webp", import.meta.url)));
  assert.equal(favicon.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(favicon.subarray(8, 12).toString("ascii"), "WEBP");
  assert.ok(favicon.length < 1.5 * 1024);
  await assert.rejects(stat(path.join(options.outputDirectory, "favicon.jpg")), { code: "ENOENT" });
  const touchIcon = await readFile(path.join(options.outputDirectory, "apple-touch-icon.png"));
  assert.deepEqual(touchIcon, await readFile(new URL("../../src/site-generation/assets/apple-touch-icon.png", import.meta.url)));
  assert.deepEqual(touchIcon.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(touchIcon.readUInt32BE(16), 180);
  assert.equal(touchIcon.readUInt32BE(20), 180);
  const newsHtml = await readFile(path.join(options.outputDirectory, "news", "index.html"), "utf8");
  assert.ok(newsHtml.includes('<link rel="icon" type="image/webp" href="../favicon.webp">'));
  assert.ok(newsHtml.includes('<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png">'));
  const css = (await readdir(path.join(options.outputDirectory, "assets"))).find((file) => file.endsWith(".css"));
  assert.match(css, /^site\.[a-f0-9]{12}\.css$/u);
  const stylesheet = await readFile(path.join(options.outputDirectory, "assets", css), "utf8");
  assert.ok(stylesheet.includes("Pico CSS"));
  const reducedPico = await readFile(new URL("../../src/site-generation/vendor/pico-2.1.1.site.min.css", import.meta.url), "utf8");
  assert.ok(stylesheet.startsWith(reducedPico));
  assert.ok(!stylesheet.includes("[data-tooltip]"));
  assert.ok(!stylesheet.includes("sourceMappingURL"));
  assert.match(stylesheet, /\.catalog-map\{margin-block:1\.5rem\}/u);
  const leadStyles = stylesheet.match(/\.lead\s*\{([^}]*)\}/u)?.[1];
  assert.ok(leadStyles);
  assert.doesNotMatch(leadStyles, /(?:max-)?width\s*:|white-space\s*:|text-wrap\s*:/u);
  assert.match(stylesheet, /\.detail-heading\s*\{[^}]*white-space:\s*nowrap;[^}]*text-overflow:\s*ellipsis/u);
  assert.match(stylesheet, /\.video-player\s*\{[^}]*max-height:\s*min\(60svh,\s*calc\(100svh - 12rem\)\)/u);
  assert.match(stylesheet, /\.detail-page \.container\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*none/u);
  assert.match(stylesheet, /@media\s*\(min-width:\s*768px\)\s*\{\s*\.detail-page \.video-player\s*\{[^}]*height:\s*auto;[^}]*max-height:\s*none/u);
  const sitemap = await readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8");
  const sitemapValidation = xmlLint(sitemap, ["--noout", "--schema", sitemapSchema]);
  assert.equal(sitemapValidation.status, 0, sitemapValidation.stderr);
  assert.ok(sitemap.includes("https://prettyoldpixel.com/news/"));
  assert.ok(!sitemap.includes("github.io"));
  assert.ok(!sitemap.includes("404.html"));
  assert.ok(!sitemap.includes("/videos/"));
  assert.equal(sitemapCount(sitemap, "count(//*[local-name()='url'])"), first.pages - 1);
  assert.match(await readFile(path.join(options.outputDirectory, "robots.txt"), "utf8"), /Sitemap: https:\/\/prettyoldpixel\.com\/sitemap.xml/u);
  const llms = await readFile(path.join(options.outputDirectory, "llms.txt"), "utf8");
  const apiCatalog = JSON.parse(await readFile(path.join(options.outputDirectory, ".well-known/api-catalog"), "utf8"));
  assert.equal(apiCatalog.linkset[0].anchor, "https://prettyoldpixel.com/api/v1/content.json");
  for (const relation of ["service-desc", "service-doc"]) {
    const url = new URL(apiCatalog.linkset[0][relation][0].href);
    assert.ok((await readFile(path.join(options.outputDirectory, url.pathname), "utf8")).length > 0);
  }
  const apiContent = JSON.parse(await readFile(path.join(options.outputDirectory, "api/v1/content.json"), "utf8"));
  assert.equal(apiContent.schemaVersion, 1);
  assert.equal(apiContent.videos.length, 53);
  assert.ok(llms.includes("https://prettyoldpixel.com/.well-known/api-catalog"));
  const markdown = await readFile(path.join(options.outputDirectory, "index.md"), "utf8");
  assert.ok(markdown.includes("# Pretty Old Pixel"));
  assert.ok(markdown.includes("HTML-Original: <https://prettyoldpixel.com/>"));
  const generatedHome = await readFile(path.join(options.outputDirectory, "index.html"), "utf8");
  assert.ok(generatedHome.includes('rel="alternate" type="text/markdown" href="index.md"'));
  const markdown404 = await readFile(path.join(options.outputDirectory, "404.md"), "utf8");
  assert.ok(markdown404.includes("Seite nicht gefunden"));
  for (const text of ["Wann diese Website verwenden", "Quellen und Zitieren", "Grenzen",
    "https://prettyoldpixel.com/about/", "https://prettyoldpixel.com/contact/",
    "https://prettyoldpixel.com/sitemap.xml"]) assert.ok(llms.includes(text), text);
  assert.ok(sitemap.includes("https://prettyoldpixel.com/about/"));
  assert.ok(sitemap.includes("https://prettyoldpixel.com/contact/"));
  assert.ok(sitemap.includes("https://prettyoldpixel.com/so-entsteht-die-seite/"));
  const processMarkdown = await readFile(path.join(options.outputDirectory, "so-entsteht-die-seite/index.md"), "utf8");
  assert.ok(processMarkdown.includes("F4 · Besucher und Auslieferung"));
  assert.ok(!processMarkdown.includes("offset-path"));
  const homePath = path.join(options.outputDirectory, "index.html");
  const preservedTime = new Date("2020-01-01T00:00:00Z");
  await utimes(homePath, preservedTime, preservedTime);
  const second = await generateSite(options);
  assert.equal(second.reused, second.files);
  assert.equal((await stat(homePath)).mtime.toISOString(), preservedTime.toISOString());
  const manifest = JSON.parse(await readFile(path.join(options.outputDirectory, "build-manifest.json"), "utf8"));
  assert.equal(manifest.pages["news/index.html"].contentPublishedAt, "2020-02-22T00:00:00.000Z");
});

test("ignoriert Abrufzeiten, aktualisiert nur betroffene Inhalte und entfernt veraltete Seiten", async (t) => {
  const input = fixture();
  const options = await setup(t, input);
  await generateSite(options);
  const newsPath = path.join(options.outputDirectory, "news/index.html");
  const before = await readFile(newsPath, "utf8");
  const otherPath = path.join(options.outputDirectory, "sonstiges/index.html");
  const otherBefore = await readFile(otherPath, "utf8");
  input.videos.fetchedAt = "2099-01-01T00:00:00Z";
  input.playlists.lastModified = "2099-01-01T00:00:00Z";
  input.magazines.generatedAt = "2099-01-01T00:00:00Z";
  await options.save(input);
  const unchanged = await generateSite(options);
  assert.equal(unchanged.reused, unchanged.files);
  input.videos.videos[0].description = "Korrektur an einem alten Video";
  await options.save(input);
  const changed = await generateSite(options);
  assert.ok(changed.reused < changed.files);
  assert.notEqual(await readFile(otherPath, "utf8"), otherBefore);
  assert.equal(await readFile(newsPath, "utf8"), before);
  input.videos.videos.pop();
  for (const route of ["videos", "videos/seite/2", "videos/b0000000052"]) {
    const legacy = path.join(options.outputDirectory, route);
    await mkdir(legacy, { recursive: true });
    await writeFile(path.join(legacy, "index.html"), "Alter Videokatalog");
  }
  await options.save(input);
  await generateSite(options);
  await assert.rejects(stat(path.join(options.outputDirectory, "videos")), { code: "ENOENT" });
  const manifest = JSON.parse(await readFile(path.join(options.outputDirectory, "build-manifest.json"), "utf8"));
  assert.ok(!Object.keys(manifest.pages).some((file) => file.startsWith("videos/")));
  assert.ok(!(await readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8")).includes("/videos/"));
  assert.notEqual(await readFile(newsPath, "utf8"), before);
});

test("erhält alte Assets nur für Deployments und bereinigt sie bei lokalen Builds", async (t) => {
  const options = { ...await setup(t, fixture(1)), retainPreviousAssets: true };
  const first = await generateSite(options);
  const assetsPath = path.join(options.outputDirectory, "assets");
  const previousAssets = new Map([
    ["site", "body{color:rebeccapurple}", "css"],
    ["site", "body{color:navy}", "css"],
    ["video-series", "console.log('previous version');", "js"],
  ].map(([name, content, extension]) => [
    `${name}.${createHash("sha256").update(content).digest("hex").slice(0, 12)}.${extension}`, content,
  ]));
  for (const [file, content] of previousAssets) await writeFile(path.join(assetsPath, file), content);
  await writeFile(path.join(assetsPath, "obsolete.css"), "Not a generated asset");
  for (let build = 0; build < 2; build += 1) {
    const result = await generateSite(options);
    assert.equal(result.files, first.files + previousAssets.size);
    assert.equal(result.cssGzip, first.cssGzip);
    assert.equal(result.jsGzip, first.jsGzip);
    for (const [file, content] of previousAssets) assert.equal(await readFile(path.join(assetsPath, file), "utf8"), content);
    await assert.rejects(stat(path.join(assetsPath, "obsolete.css")), { code: "ENOENT" });
  }
  const restoredOutput = path.join(path.dirname(options.outputDirectory), "ci", "docs");
  await mkdir(path.join(restoredOutput, "assets"), { recursive: true });
  for (const file of await readdir(assetsPath)) {
    await writeFile(path.join(restoredOutput, "assets", file), await readFile(path.join(assetsPath, file)));
  }
  await generateSite({ ...options, outputDirectory: restoredOutput });
  for (const [file, content] of previousAssets) {
    assert.equal(await readFile(path.join(restoredOutput, "assets", file), "utf8"), content);
  }
  const html = await readFile(path.join(restoredOutput, "index.html"), "utf8");
  assert.match(html, /<link rel="stylesheet" href="assets\/site\.[a-f0-9]{12}\.css">/u);
  for (const file of previousAssets.keys()) assert.ok(!html.includes(file));
  const cleaned = await generateSite({ ...options, retainPreviousAssets: false });
  assert.equal(cleaned.files, first.files);
  assert.equal(cleaned.cssGzip, first.cssGzip);
  assert.equal(cleaned.jsGzip, first.jsGzip);
  for (const file of previousAssets.keys()) {
    await assert.rejects(stat(path.join(assetsPath, file)), { code: "ENOENT" });
  }
  const currentAssets = await readdir(assetsPath);
  assert.equal(currentAssets.filter((file) => /^site\..*\.css$/u.test(file)).length, 1);
  assert.equal(currentAssets.filter((file) => /^video-series\..*\.js$/u.test(file)).length, 1);
  assert.equal(currentAssets.filter((file) => /^theme\..*\.js$/u.test(file)).length, 0);
});

test("verweigert beschädigte oder verlinkte historische Assets und erhält den bisherigen Build", async (t) => {
  const options = { ...await setup(t, fixture(1)), retainPreviousAssets: true };
  await generateSite(options);
  const htmlPath = path.join(options.outputDirectory, "index.html");
  const previousHtml = await readFile(htmlPath, "utf8");
  const assetPath = path.join(options.outputDirectory, "assets", "site.000000000000.css");
  await writeFile(assetPath, "Mismatched content");
  await assert.rejects(generateSite(options), /Inhalts-Hash des bisherigen Assets stimmt nicht/u);
  assert.equal(await readFile(htmlPath, "utf8"), previousHtml);
  await rm(assetPath);
  await symlink(htmlPath, assetPath);
  await assert.rejects(generateSite(options), /Versioniertes Asset muss eine echte Datei sein/u);
  await rm(assetPath);
  const assetsPath = path.join(options.outputDirectory, "assets");
  await rm(assetsPath, { recursive: true });
  await symlink(options.cacheDirectory, assetsPath);
  await assert.rejects(generateSite(options), /Asset-Verzeichnis muss ein echtes Verzeichnis sein/u);
  assert.equal(await readFile(htmlPath, "utf8"), previousHtml);
});

test("erhält technische Änderungszeiten und nutzt für Videolisten das neueste Videodatum", async (t) => {
  const input = fixture();
  const options = await setup(t, input);
  const firstTime = Date.parse("2021-01-01T12:00:00Z");
  const laterTime = Date.parse("2021-02-01T12:00:00Z");
  const manifestPath = path.join(options.outputDirectory, "build-manifest.json");
  const sitemapPath = path.join(options.outputDirectory, "sitemap.xml");
  const readManifest = async () => JSON.parse(await readFile(manifestPath, "utf8"));
  await generateSite({ ...options, now: firstTime });
  const first = await readManifest();
  const firstSitemap = await readFile(sitemapPath, "utf8");
  assert.equal(first.pages["news/index.html"].lastModified, new Date(firstTime).toISOString());
  assert.equal(first.pages["privacy/index.html"].lastModified, new Date(firstTime).toISOString());
  assert.ok(!firstSitemap.includes("404.html"));
  assertSitemapDate(firstSitemap, "", new Date(firstTime).toISOString());
  assertSitemapDate(firstSitemap, "privacy/", new Date(firstTime).toISOString());
  assertSitemapDate(firstSitemap, "news/", "2020-02-22T00:00:00.000Z");
  input.videos.fetchedAt = "2021-02-01T12:00:00Z";
  await options.save(input);
  const unchanged = await generateSite({ ...options, now: laterTime });
  assert.equal(unchanged.reused, unchanged.files);
  assert.equal(await readFile(sitemapPath, "utf8"), firstSitemap);

  input.videos.videos.at(-1).description = "Korrektur eines aktuellen Videos";
  await options.save(input);
  await generateSite({ ...options, now: laterTime });
  const updated = await readManifest();
  assert.equal(updated.pages["news/index.html"].lastModified, new Date(laterTime).toISOString());
  assert.equal(updated.pages["news/index.html"].contentPublishedAt, first.pages["news/index.html"].contentPublishedAt);
  assert.equal(updated.pages["privacy/index.html"].lastModified, first.pages["privacy/index.html"].lastModified);
  assertSitemapDate(await readFile(sitemapPath, "utf8"), "news/", "2020-02-22T00:00:00.000Z");

  const restoredOutput = path.join(path.dirname(options.outputDirectory), "ci", "docs");
  await mkdir(restoredOutput, { recursive: true });
  await writeFile(path.join(restoredOutput, "build-manifest.json"), JSON.stringify(updated));
  await generateSite({ ...options, outputDirectory: restoredOutput, now: laterTime + 86400000 });
  assert.equal(await readFile(path.join(restoredOutput, "sitemap.xml"), "utf8"), await readFile(sitemapPath, "utf8"));

  await generateSite({ ...options, now: laterTime + 86400000, baseUrl: "https://example.com/other/" });
  const relocated = await readManifest();
  assert.deepEqual(Object.keys(relocated.pages), Object.keys(updated.pages));
  for (const [file, page] of Object.entries(relocated.pages)) {
    assert.notEqual(page.fingerprint, updated.pages[file].fingerprint);
    assert.equal(page.contentPublishedAt, updated.pages[file].contentPublishedAt);
    assert.equal(page.lastModified, new Date(laterTime + 86400000).toISOString());
  }
  assert.ok((await readFile(sitemapPath, "utf8")).includes("https://example.com/other/news/"));
});

test("datiert Spiele und Zeitschriften nach ihren Videos, andere Seiten technisch", async (t) => {
  const input = fixture(4);
  input.videos.videos[0].publishedAt = "2020-01-05T12:00:00+02:00";
  input.videos.videos[1].publishedAt = "2020-01-06T09:00:00+01:00";
  input.videos.videos[2].publishedAt = "2020-03-01T00:00:00Z";
  input.videos.videos[3].publishedAt = null;
  input.playlists.playlists = [{
    id: "PLZW5k3rtbudqSHgAFraosQMdGOpK08alM", title: "re.play - Cadaver", description: "",
    videos: input.videos.videos.slice(0, 2).map((video, index) => ({
      videoId: video.id, position: index + 1, availability: "listed",
    })),
  }];
  const issue = { label: "11/1992", year: 1992, months: [11], number: null, special: false };
  input.magazines.videos = [
    ...input.videos.videos.slice(0, 2).map((video) => ({ id: video.id, magazines: [{ name: "PC Games", issue }] })),
    { id: input.videos.videos[3].id, magazines: [{ name: "Power Play", issue: null }] },
  ];
  const options = await setup(t, input);
  const now = Date.parse("2021-01-01T12:00:00Z");
  const readSitemap = () => readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8");
  await generateSite({ ...options, now });
  let sitemap = await readSitemap();
  for (const route of ["spiele/cadaver/", "zeitschriften/", "zeitschriften/pc-games/", "zeitschriften/pc-games/pc-games-11-1992/"]) {
    assertSitemapDate(sitemap, route, "2020-01-06T08:00:00.000Z");
  }
  assertSitemapDate(sitemap, "news/", "2020-03-01T00:00:00.000Z");
  assertSitemapDate(sitemap, "sonstiges/", "2020-03-01T00:00:00.000Z");
  for (const route of ["", "spiele/", "spiele/statistik/", "zeitschriften/power-play/", "privacy/"]) {
    assertSitemapDate(sitemap, route, "2021-01-01T12:00:00.000Z");
  }

  input.videos.videos[1].description = "Redaktionelle Korrektur";
  await options.save(input);
  await generateSite({ ...options, now: now + 86400000 });
  sitemap = await readSitemap();
  assertSitemapDate(sitemap, "spiele/cadaver/", "2020-01-06T08:00:00.000Z");
  assertSitemapDate(sitemap, "zeitschriften/pc-games/", "2020-01-06T08:00:00.000Z");
  const manifest = JSON.parse(await readFile(path.join(options.outputDirectory, "build-manifest.json"), "utf8"));
  assert.equal(manifest.pages["spiele/cadaver/index.html"].lastModified, "2021-01-02T12:00:00.000Z");

  input.videos.videos[1].publishedAt = "2020-01-07T08:00:00Z";
  await options.save(input);
  await generateSite({ ...options, now: now + 2 * 86400000 });
  sitemap = await readSitemap();
  assertSitemapDate(sitemap, "spiele/cadaver/", "2020-01-07T08:00:00.000Z");
  assertSitemapDate(sitemap, "zeitschriften/pc-games/", "2020-01-07T08:00:00.000Z");
});

test("migriert alte Manifeste und lehnt beschädigte Änderungsdaten vor dem Schreiben ab", async (t) => {
  const options = await setup(t, fixture(1));
  const manifestPath = path.join(options.outputDirectory, "build-manifest.json");
  const now = Date.parse("2021-01-01T12:00:00Z");
  await generateSite({ ...options, now });
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.version = 1;
  for (const page of Object.values(manifest.pages)) delete page.lastModified;
  await writeFile(manifestPath, JSON.stringify(manifest));
  await generateSite({ ...options, now: now + 86400000 });
  const migrated = JSON.parse(await readFile(manifestPath, "utf8"));
  assert.equal(migrated.version, 2);
  assert.ok(Object.values(migrated.pages).every((page) => page.lastModified === "2021-01-02T12:00:00.000Z"));
  const previousSitemap = await readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8");
  migrated.pages["news/index.html"].lastModified = "kein Datum";
  await writeFile(manifestPath, JSON.stringify(migrated));
  await assert.rejects(generateSite({ ...options, now }), /Ungültiger Seiten-Eintrag/u);
  assert.equal(await readFile(path.join(options.outputDirectory, "sitemap.xml"), "utf8"), previousSitemap);
  await assert.rejects(generateSite({ ...options, now: NaN }), /Ungültiger Build-Zeitpunkt/u);
});

test("erhält den letzten erfolgreichen Build bei ungültigen oder fehlenden Quelldaten", async (t) => {
  const input = fixture(1);
  const options = await setup(t, input);
  await generateSite(options);
  const previous = await readFile(path.join(options.outputDirectory, "index.html"), "utf8");
  input.playlists.complete = false;
  await options.save(input);
  await assert.rejects(generateSite(options), /nicht vollständig/u);
  assert.equal(await readFile(path.join(options.outputDirectory, "index.html"), "utf8"), previous);
  await rm(path.join(options.cacheDirectory, "youtube-videos.json"));
  await assert.rejects(generateSite(options), /Quelldatei kann nicht gelesen werden/u);
});

test("erkennt neue Themenlinks als Inhaltsänderung, ohne einen neuen Veröffentlichungszeitpunkt zu erfinden", async (t) => {
  const input = fixture(1);
  const options = await setup(t, input);
  await generateSite(options);
  const manifestFile = path.join(options.outputDirectory, "build-manifest.json");
  const first = JSON.parse(await readFile(manifestFile, "utf8")).pages["news/index.html"];
  input.magazines.videos = [{
    id: input.videos.videos[0].id,
    magazines: [{
      name: "Amiga Joker", issue: null,
      kultmags: { match: "magazine", pageUrl: "https://www.kultmags.com/mags.php?folder=test" },
    }],
  }];
  await options.save(input);
  await generateSite(options);
  const second = JSON.parse(await readFile(manifestFile, "utf8")).pages["news/index.html"];
  assert.notEqual(first.fingerprint, second.fingerprint);
  assert.equal(first.contentPublishedAt, second.contentPublishedAt);
  assert.ok((await readFile(path.join(options.outputDirectory, "news/index.html"), "utf8")).includes("Amiga Joker"));
  assert.ok((await readFile(path.join(options.outputDirectory, "zeitschriften/amiga-joker/index.html"), "utf8")).includes("kultmags.com/mags.php?folder=test"));
});

test("unterstützt lokale Vorschau-Basis und verweigert das Überschreiben von Quellen", async (t) => {
  const options = await setup(t, fixture(1));
  await generateSite({ ...options, baseUrl: "http://localhost:4173/" });
  const html = await readFile(path.join(options.outputDirectory, "index.html"), "utf8");
  assert.ok(html.includes('href="news/"'));
  assert.ok(html.includes('rel="canonical" href="http://localhost:4173/"'));
  await assert.rejects(generateSite({ ...options, outputDirectory: options.cacheDirectory }), /Unsicheres Ausgabeverzeichnis/u);
  const legacyOutput = path.join(path.dirname(options.outputDirectory), "public");
  await assert.rejects(generateSite({ ...options, outputDirectory: legacyOutput }), /Ausgabeordner muss docs heißen/u);
  await assert.rejects(stat(legacyOutput), { code: "ENOENT" });
});
