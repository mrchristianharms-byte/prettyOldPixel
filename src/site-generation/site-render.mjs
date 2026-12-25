import { gameMetadataFilters } from "../content-data/game-filters.mjs";
import { projectInfo, projectLinks, externalContentNotice, youtubeChannel } from "../content-data/project-info.mjs";
import { siteProcess } from "../content-data/site-process.mjs";
import { processDiagram, processExplanation } from "./widget/process-diagram.mjs";
import { markdownFile } from "../ai-bot-generation/markdown-path.mjs";
import { readFile } from "node:fs/promises";
import { minify } from "terser";
import { paginatedRoute, slugify, yearAnchor } from "./site-config.mjs";
import { escapeHtml, externalLink, linkText } from "./site-html.mjs";
import { videoHref, videoLink } from "./site-video-links.mjs";
import { icon, videoWidget } from "./widget/video.mjs";
import { episodeList } from "./widget/episode-list.mjs";
import { catalogGrid } from "./widget/catalog-grid.mjs";
import { gameTable } from "./widget/game-table.mjs";
import { countLabel, dateLabel } from "./site-format.mjs";
import { metadata } from "./widget/metadata.mjs";
import { videoList, videoListEntry } from "./widget/video-entry.mjs";
import { pagination } from "./widget/pagination.mjs";
import { archiveLinks } from "./widget/archive-links.mjs";
import { magazineLogo } from "./widget/magazine-logo.mjs";
import { hasMagazineCalendar, magazineCalendar } from "./widget/magazine-calendar.mjs";
import { videoPanel } from "./widget/video-panel.mjs";
import { gamePageNavigation, navigation } from "./widget/navigation.mjs";
import { themeToggle } from "./widget/theme-toggle.mjs";
import { gameStatisticsMarkup } from "./widget/game-statistics.mjs";
import { gameStatistics } from "../content-data/game-statistics.mjs";
import { yearStatistics } from "../content-data/year-statistics.mjs";
import { yearOverviewMarkup, yearPageMarkup } from "./widget/year-statistics.mjs";
import { catalogMapData } from "../content-data/catalog-map.mjs";
import { catalogMapMarkup } from "./widget/catalog-map.mjs";
import { mapHash } from "./catalog-map-history.mjs";

const { code: themeScript } = await minify(await readFile(new URL("./theme.js", import.meta.url), "utf8"));
if (!themeScript) throw new Error("Minifiziertes Darstellungs-Skript ist leer.");

export { escapeHtml, externalLink } from "./site-html.mjs";
export { videoHref } from "./site-video-links.mjs";
export { descriptionHtml } from "./widget/video-panel.mjs";

export function jsonLd(value) {
  return JSON.stringify(value).replace(/</gu, "\\u003c").replace(/>/gu, "\\u003e")
    .replace(/&/gu, "\\u0026").replace(/\u2028/gu, "\\u2028").replace(/\u2029/gu, "\\u2029");
}

function videoCount(count) {
  return countLabel(count, "Video", "Videos");
}

function previewList(values, limit = 2) {
  const unique = [...new Set(values.filter(Boolean))];
  const visible = unique.slice(0, limit);
  if (visible.length < 2) return visible[0] ?? "";
  if (unique.length > limit) return `${visible.join(", ")} und mehr`;
  return `${visible.slice(0, -1).join(", ")} und ${visible.at(-1)}`;
}

function previewDescription(value, maximum = 180) {
  const characters = [...value];
  if (characters.length <= maximum) return value;
  const prefix = characters.slice(0, maximum - 1).join("");
  const boundary = prefix.lastIndexOf(" ");
  return `${prefix.slice(0, boundary > maximum * 0.65 ? boundary : maximum - 1).trimEnd()}…`;
}

function latestPublication(videos) {
  const times = videos.map((video) => video.publishedTime).filter((value) => value !== null);
  return times.length ? new Date(Math.max(...times)).toISOString() : null;
}

function catalogDuration(videoIds, model, compact = false) {
  const durations = videoIds.map((id) => model.videoById.get(id).durationSeconds).filter((seconds) => seconds !== null);
  if (!durations.length) return compact ? "Videolaufzeit unbekannt" : "Gesamtlaufzeit unbekannt";
  const minutes = Math.round(durations.reduce((sum, seconds) => sum + seconds, 0) / 60);
  const hours = Math.floor(minutes / 60);
  const total = `${hours}:${String(minutes % 60).padStart(2, "0")}${compact ? "" : " "}h`;
  return durations.length === videoIds.length
    ? compact ? total : `Gesamtlaufzeit: ${total}`
    : `Bekannte ${compact ? "Videolaufzeit" : "Laufzeit"}: ${total} (${durations.length} von ${videoCount(videoIds.length)})`;
}

function homeOverview(model, config, filters, yearCount) {
  const number = (value) => new Intl.NumberFormat("de-DE").format(value);
  const knownDurations = model.videos.filter((video) => video.durationSeconds !== null);
  const hours = Math.floor(knownDurations.reduce((total, video) => total + video.durationSeconds, 0) / 3600);
  const issues = model.magazines.reduce((total, magazine) => total + magazine.issues.size, 0);
  const stats = [
    ["Videos insgesamt", number(model.videos.length), "Öffentliche Videos des Kanals"],
    ["Zeitschriften", number(model.magazines.length), "Unterschiedliche Magazine"],
    ["Heftausgaben", number(issues), "Ausgaben zum Durchblättern"],
    ["Spiele", number(model.games.length), "Retrospiele in Videoreihen"],
    ["Playlists", number(model.playlists.length), "Videos nach Themen und Reihen"],
    ...(knownDurations.length ? [["Stunden Video", number(hours), `${knownDurations.length === model.videos.length ? "Gesamtlaufzeit" : `Bekannte Laufzeiten: ${number(knownDurations.length)} von ${videoCount(model.videos.length)}`}, auf volle Stunden abgerundet`]] : []),
  ];
  const themes = [
    ...(model.magazines.length || model.unresolvedMagazines.length ? [{
      route: "zeitschriften/", name: "Zeitschriften",
      count: countLabel(model.magazines.length, "Zeitschrift", "Zeitschriften"),
      description: "Blätterabende zu klassischen Magazinen, geordnet nach Jahrgängen und Heftausgaben.",
    }] : []),
    ...(model.games.length ? [{
      route: "spiele/", name: "Spiele",
      count: videoCount(model.videos.filter((video) => video.games.length).length),
      description: `${countLabel(model.games.length, "Retrospiel", "Retrospiele")} wiederentdecken: vom ersten Start bis zum Fazit.`,
    }] : []),
    ...model.sections.map((section) => ({
      ...section, count: videoCount(section.entries.length),
    })),
  ].map((theme) => ({
    ...theme, name: model.navigation.find((entry) => entry.route === theme.route)?.name ?? theme.name,
  }));
  const topFilters = [...filters].map(([field, entries]) => ({ field, entries: [...entries.values()]
    .sort((a, b) => b.games.length - a.games.length
      || a.name.localeCompare(b.name, "de") || a.name.localeCompare(b.name, "en"))
    .slice(0, 5) })).filter(({ entries }) => entries.length)
    .map(({ field, entries }) => ({
      name: field === "year" ? "Erscheinungsjahre" : entries[0].label, entries,
    }));
  // Dieselbe Auswahl hält sichtbare Listen und strukturierte Daten synchron.
  return {
    schema: [
      { name: "Hauptnavigation", entries: model.navigation },
      { name: "Die Themen entdecken", entries: themes },
      ...topFilters,
    ]
      .filter(({ entries }) => entries.length)
      .map(({ name, entries }) => ({
        ...itemListSchema(entries.map((entry) => ({ title: entry.name, route: entry.route })), config),
        name,
      })),
    html: `<section class="home-statistics" aria-labelledby="statistik">
<h2 id="statistik">Pretty Old Pixel in Zahlen</h2>
<dl class="stats-grid">${stats.map(([label, value, note]) => `<div><dt>${label}</dt><dd>${value}</dd><dd class="stat-note">${note}</dd></div>`).join("")}</dl>
</section>
<section aria-labelledby="bereiche"><h2 id="bereiche">Die Themen entdecken</h2>
<div class="theme-grid">${themes.map((theme) => `<article><h3><a href="${config.href(theme.route)}">${escapeHtml(theme.name)}</a></h3><p class="theme-count">${escapeHtml(theme.count)}</p><p>${escapeHtml(theme.description)}</p></article>`).join("")}
${topFilters.map(({ name, entries }) => `<article><h3>${escapeHtml(name)}</h3><ol class="theme-ranking">${entries.map((entry) => `<li><span class="theme-ranking-entry"><a href="${config.href(entry.route)}" title="${escapeHtml(entry.name)}">${escapeHtml(entry.name)}</a><span class="meta">${countLabel(entry.games.length, "Spiel", "Spiele")}</span></span></li>`).join("")}</ol></article>`).join("")}</div>
<p class="meta">Ein Video kann zu mehreren Themen gehören; die Videozahlen der Themen sind daher nicht addierbar.</p>
${yearCount || model.games.length ? `<p>${yearCount ? `Die <a href="${config.href("statistik/")}">Jahresstatistik</a> zeigt Zahlen für ${countLabel(yearCount, "Jahr", "Jahre")}.` : ""}${model.games.length ? `${yearCount ? " " : ""}Erkunde die Themen beim <a href="${config.href("entdecken/")}">Flug durch den Katalog</a>.` : ""}</p>` : ""}</section>`,
  };
}

function itemListSchema(videos, config, issueRoute) {
  return {
    "@type": "ItemList",
    itemListElement: videos.map((video, index) => ({
      "@type": "ListItem", position: index + 1, name: video.title,
      url: video.route ? config.href(video.route) : videoHref(video, config, issueRoute),
    })),
  };
}

function collectionSchema(videos, config, route, issueRoute) {
  return {
    "@type": "CollectionPage",
    "@id": `${config.href(route)}#page`,
    mainEntity: itemListSchema(videos, config, issueRoute),
  };
}

function breadcrumbsMarkup(crumbs, config) {
  return `<nav aria-label="Brotkrümelnavigation"><ol class="breadcrumbs">${crumbs.map((crumb, index) => `<li>${index > 0 ? '<span class="breadcrumb-separator" aria-hidden="true"> → </span>' : ""}${index === crumbs.length - 1
    ? `<span aria-current="page">${escapeHtml(crumb.name)}</span>`
    : `<a href="${config.href(crumb.route)}">${escapeHtml(crumb.name)}</a>`}</li>`).join("")}</ol></nav>`;
}

function layout({ route, title, description, body, schema, crumbs, image, imageAlt, noindex = false, previous, next, interactive = false, sortableGames = false, processInteractive = false, mapInteractive = false }, config, cssHref, jsHref, navigationEntries, tableHref, processHref, mapLoaderHref) {
  const canonical = config.absolute(route);
  const fullTitle = `${title} | ${config.name}`;
  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${config.href(route)}#breadcrumbs`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem", position: index + 1, name: crumb.name, item: config.href(crumb.route),
    })),
  };
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="icon" type="image/webp" href="${config.href("favicon.webp")}">
<link rel="apple-touch-icon" sizes="180x180" href="${config.href("apple-touch-icon.png")}">
${noindex ? '<meta name="robots" content="noindex, follow">' : ""}
<link rel="canonical" href="${canonical}">
${config.markdown ? `<link rel="alternate" type="text/markdown" href="${config.href(markdownFile(route))}">` : ""}
<meta property="og:title" content="${escapeHtml(fullTitle)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${escapeHtml(fullTitle)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
${image ? `<meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:alt" content="${escapeHtml(imageAlt ?? title)}"><meta name="twitter:image" content="${escapeHtml(image)}"><meta name="twitter:image:alt" content="${escapeHtml(imageAlt ?? title)}">` : ""}
${previous ? `<link rel="prev" href="${config.href(previous)}">` : ""}
${next ? `<link rel="next" href="${config.href(next)}">` : ""}
<script type="application/ld+json">${jsonLd({ "@context": "https://schema.org", "@graph": [...(Array.isArray(schema) ? schema : [schema]), breadcrumbSchema] })}</script>
<script>${themeScript}</script>
<link rel="stylesheet" href="${config.href(cssHref)}">
${interactive ? `<script type="module" src="${config.href(jsHref)}"></script>` : ""}
${sortableGames ? `<script defer src="${config.href(tableHref)}"></script>` : ""}
${processInteractive ? `<script defer src="${config.href(processHref)}"></script>` : ""}
${mapInteractive ? `<script type="module" src="${config.href(mapLoaderHref)}"></script>` : ""}
</head>
<body${interactive ? ' class="detail-page"' : ""}>
<a class="skip-link" href="#inhalt">Zum Inhalt</a>
<header class="container site-header">
<a class="brand" href="${config.href()}"><img class="brand-logo" src="${config.href("favicon.webp")}" alt="Pretty Old Pixel – Logo" width="40" height="40">${config.name}</a>
${navigation(navigationEntries, route, config, themeToggle())}
</header>
<main id="inhalt" class="container">
${breadcrumbsMarkup(crumbs, config)}
${body}
</main>
<footer class="container site-footer"><p>${config.name} · Privates, nicht kommerzielles Projekt. · <a href="${config.href("about/")}">Über das Projekt</a> · <a href="${config.href("contact/")}">Kontakt und Quellen</a> · <a href="${config.href("privacy/")}">${interactive ? "YouTube-Einbindung und Datenschutz" : "Datenschutz und Hinweise"}</a>${config.offlineApp ? ` · <a href="${config.href("app/")}">Offline-App</a>` : ""} · Videos und Vorschaubilder von YouTube. · ${externalLink("https://www.youtube.com/prettyoldpixel", "YouTube")} · ${externalLink("https://www.twitch.tv/prettyoldpixel", "Twitch")}</p></footer>
</body>
</html>
`;
}

function videoSchema(video, config, route) {
  const url = `${config.href(route)}#video-${video.id}`;
  return {
    "@type": "VideoObject", "@id": url,
    name: video.title, url, sameAs: video.url,
    embedUrl: video.embedUrl, thumbnailUrl: [video.thumbnailUrl],
    ...(video.description ? { description: video.description } : {}),
    ...(video.publishedAt ? { uploadDate: video.publishedAt } : {}),
    ...(video.duration ? { duration: video.duration } : {}),
    ...(video.chapters.length ? {
      hasPart: video.chapters.map((chapter, index) => {
        const endOffset = video.chapters[index + 1]?.seconds ?? video.durationSeconds;
        return {
          "@type": "Clip", name: chapter.label, startOffset: chapter.seconds,
          url: `${config.href(route)}?t=${chapter.seconds}#video-${video.id}`,
          ...(endOffset !== null ? { endOffset } : {}),
        };
      }),
    } : {}),
    ...(video.magazines.length || video.games.length ? {
      about: [
        ...video.magazines.map((magazine) => magazine.issue?.route
          ? issueSchema(magazine, magazine.issue, config) : periodicalSchema(magazine, config)),
        ...video.games.map((game) => gameSchema(game, config)),
      ],
      keywords: [...new Set([...video.magazines, ...video.games].map((entity) => entity.name))],
    } : {}),
  };
}

function privacyBody(config) {
  return `<h1>Datenschutz und Hinweise</h1>
<p>Pretty Old Pixel ist ein privates, nicht kommerzielles Projekt. Diese Website bietet einen Überblick über öffentlich verfügbare Videos vom ${externalLink(youtubeChannel.url, youtubeChannel.label)}.</p>
<h2>Hosting über GitHub Pages</h2>
<p><a href="${config.href(siteProcess.route)}">Zusammenspiel der Dienste</a>: GitHub Actions, GitHub Pages, Cloudflare und YouTube.</p>
<p>Diese Website wird bei GitHub Pages gehostet. Beim Besuch können technische Zugriffsdaten wie IP-Adresse, Zeitpunkt und Browserinformationen beim Hosting-Anbieter verarbeitet werden.
${externalLink("https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement", "Datenschutzerklärung von GitHub")}</p>
<h2>Auslieferung und Schutz über Cloudflare</h2>
<p>Für die Domain prettyoldpixel.com verwenden wir Cloudflare als DNS-Anbieter und als vorgeschalteten Proxy mit Content Delivery Network (CDN). Die Website wird weiterhin bei GitHub Pages gehostet; Cloudflare übernimmt die vorgeschaltete Auslieferung, Zwischenspeicherung öffentlicher Inhalte und den Schutz vor Angriffen.</p>
<p>Beim Online-Aufruf werden Anfragen zunächst über Cloudflare verarbeitet. Dabei können insbesondere IP-Adresse, angeforderte Adresse, Zeitpunkt, Browser- und Betriebssysteminformationen sowie sicherheitsbezogene Verbindungsdaten verarbeitet werden. Dies dient der sicheren, zuverlässigen und zügigen Bereitstellung der Website. Die Verbindung zu Cloudflare besteht bereits beim Seitenaufruf und ist unabhängig von der Aktivierung eines YouTube-Players.</p>
<p>Cloudflare betreibt ein weltweites Netzwerk. Eine Verarbeitung personenbezogener Daten außerhalb der EU beziehungsweise des EWR, insbesondere in den USA, ist möglich. Cloudflare beschreibt die hierfür verwendeten Übermittlungsmechanismen, darunter das EU-US Data Privacy Framework und Standardvertragsklauseln, in seinen Datenschutzinformationen. Eine ausschließlich europäische Verarbeitung wird für diese Website nicht zugesichert.</p>
<p>Wir setzen keine Cloudflare Web Analytics, kein Turnstile und keine von uns bewusst aktivierten Bot-Challenges ein. Je nach eingesetzter Schutzfunktion kann Cloudflare technisch bedingte Cookies verwenden; der Proxy allein bedeutet nicht, dass alle in der Cookie-Dokumentation genannten Cookies gesetzt werden. Weitere Informationen: ${externalLink("https://www.cloudflare.com/de-de/privacypolicy/", "Datenschutzrichtlinie von Cloudflare")}, ${externalLink("https://www.cloudflare.com/de-de/trust-hub/gdpr/", "Cloudflare und Datenschutz")} und ${externalLink("https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/", "Cloudflare-Cookies und ihre Zwecke")}.</p>
<h2>Videoinformationen</h2>
<p>Titel, Beschreibungen und Veröffentlichungsdaten stammen aus öffentlichen Angaben auf YouTube. Die Heftangaben werden durch Informationen aus Zeitschriftenarchiven ergänzt. Das Laden dieser Texte allein stellt keine Verbindung zu YouTube oder den Archiven her.</p>
<p>Quellen:</p>
<ul>
<li>${externalLink(youtubeChannel.url, youtubeChannel.label)}</li>
<li>${externalLink("https://www.kultmags.com/", "Kultmags")}</li>
<li>${externalLink("https://reetroz.com/", "reetroz")}</li>
<li>${externalLink("https://www.pcgamesdatabase.de/", "PC Games Database")}</li>
<li>${externalLink("https://amr.abime.net/", "Amiga Magazine Rack (AMR)")}</li>
<li>${externalLink("https://www.retromags.com/", "RetroMags")}</li>
</ul>
<h2>YouTube-Vorschaubilder</h2>
<p>Auf Spiel- und Ausgabenseiten, in der tabellarischen Spieleübersicht sowie in den Videolisten werden Vorschaubilder direkt von i.ytimg.com geladen. Seiten mit Videobezug verweisen außerdem in ihren Metadaten auf ein YouTube-Vorschaubild für Linkvorschauen. Soziale Netzwerke können dieses Bild beim Teilen direkt von YouTube abrufen. Bereits solche Bildabrufe übermitteln insbesondere deine IP-Adresse und technische Anfragedaten an den Anbieter. Die kleinen Listen- und Tabellenvorschauen werden geladen, sobald sie sich dem sichtbaren Bereich nähern, unabhängig von der Player-Aktivierung. Die Spiele- und Zeitschriftenkacheln enthalten keine externen Bilder.</p>
<h2>YouTube-Player</h2>
<p>Der eingebettete Player wird erstmals geladen, wenn du den Schalter ${icon("enable", true)} „YouTube-Aktivierung“ einschaltest oder im Vorschaubild „YouTube-Player aktivieren“ wählst. Er verwendet youtube-nocookie.com, den erweiterten Datenschutzmodus von YouTube. Das bedeutet nicht, dass keine Daten verarbeitet werden. Nach der Aktivierung kann YouTube/Google weitere Verbindungen aufbauen und Daten während der Wiedergabe verarbeiten. Du kannst stattdessen auch den direkten YouTube-Link verwenden.</p>
<p>Diese Website merkt sich die Aktivierung in diesem Browser im Local Storage. Danach wird der Player auch bei weiteren Videos und Seitenbesuchen direkt geladen. Ohne die zusätzliche Auswahl „Automatisch starten“ spielt er nicht automatisch ab. Die Einstellung bleibt bis zum Zurücksetzen oder Löschen der Browserdaten erhalten. Zum Zurücksetzen der YouTube-Aktivierung schaltest du „YouTube-Aktivierung“ unter dem Player aus; dadurch wird die Freigabe gelöscht und wieder das Vorschaubild angezeigt.</p>
<p>Nach der Aktivierung wird außerdem die offizielle YouTube-IFrame-API von www.youtube.com geladen. Sie ermöglicht Kapitelsprünge im Player und erkennt das Videoende. Dabei wird deine IP-Adresse auch an diesen Anbieter übermittelt. Wenn die Steuerung nicht verfügbar ist, kannst du die externen Kapitellinks verwenden und den Player manuell bedienen.</p>
<p>${icon("next", true)} „Nächste Folge automatisch“ ist zunächst ausgeschaltet. Deine Auswahl wird separat in diesem Browser im Local Storage gespeichert und auf weiteren Spiel- und Ausgabenseiten wiederhergestellt. Wenn du die Option einschaltest und ein Video startest, kann danach die nächste Folge mit bekanntem Veröffentlichungsdatum desselben Spiels oder derselben Heftausgabe beginnen. Du kannst die Option jederzeit ausschalten. Am Reihenende, vor Videos ohne Datum oder bei Wiedergabeproblemen stoppt die Fortsetzung, ohne deine gespeicherte Auswahl zu ändern. Die Folgenoption allein startet auf neuen Seiten kein Video automatisch. Das Zurücksetzen der YouTube-Aktivierung löscht diese Auswahl nicht. Du kannst sie am Schalter ausschalten oder durch Löschen der Browserdaten entfernen.</p>
<p>${icon("start", true)} „Automatisch starten“ ist standardmäßig aus und nur bei aktiver YouTube-Freigabe bedienbar. Die Auswahl wird separat im Local Storage gespeichert. Nach ausdrücklichem Einschalten versucht der Player, das aktuelle Video sowie später ausgewählte Videos und Videos auf weiteren Detailseiten automatisch zu starten. Browser können dies blockieren; dann ist ein manueller Start nötig. Ausschalten der YouTube-Aktivierung verhindert auch den Autostart, ohne die gespeicherte Autostart-Auswahl zu löschen.</p>
<p>Gespeichert werden nur die Player-Aktivierung und die Einstellungen zu Autostart und automatischer Folgenfortsetzung, kein Wiedergabeverlauf. Das ausgewählte Video bleibt in der Seitenadresse erhalten. Ohne JavaScript werden die Einstellungen nicht gespeichert. Kapitellinks öffnen YouTube, und die Folgenfortsetzung ist nicht verfügbar. Du kannst den Player weiterhin einzeln aktivieren, alle Beschreibungen lesen und den YouTube-Links folgen.</p>
<p>${externalLink("https://policies.google.com/privacy?hl=de", "Datenschutzerklärung von Google")} · ${externalLink("https://www.youtube.com/t/terms", "Nutzungsbedingungen von YouTube")}</p>
<h2>Externe Links und eigene Speicherung</h2>
<h3>Externe Inhalte und Logos</h3>
<p>${escapeHtml(externalContentNotice)}</p>
${config.offlineApp ? `<h3>Separate Offline-App</h3><p>Die <a href="${config.href("app/")}">Offline-App</a> lädt erst beim bewussten Öffnen ihren Katalog und einen eigenen Service Worker. Sie speichert öffentliche Katalogdaten, App-Code, Logos und Icons lokal im Cache Storage. „Offline bereit“ bestätigt den vollständigen Katalog. Der zusätzliche Bildzähler zeigt die gespeicherten Vorschaubilder. Die App lädt alle Video-Vorschaubilder beim Einrichten und Ergänzen direkt von i.ytimg.com ohne Zugangsdaten und Referrer in einen lokalen Cache. Dabei werden insbesondere deine IP-Adresse und technische Anfragedaten an YouTube/Google übertragen. Gespeicherte Bilder sind danach offline verfügbar und bleiben bei App-Updates erhalten. Videos benötigen weiterhin eine Internetverbindung und werden nicht im App-Cache gespeichert. Beim Öffnen mit Internetverbindung kann die App auf Updates prüfen. Es gibt kein eigenes Tracking.</p><p>Die Offline-App unter https://prettyoldpixel.com/app/ speichert ihre Einstellungen für Darstellung, Player und Folgenfortsetzung getrennt von den Einstellungen der Website. Die App-Hilfe erklärt die Installation und das gezielte Löschen der App-Daten einschließlich der Vorschaubilder. Das Entfernen des Home-Bildschirm-Icons garantiert nicht, dass alle Website-Daten gelöscht werden. Das Betriebssystem kann gespeicherte Daten entfernen. Für eine erneute Einrichtung ist eine Internetverbindung erforderlich.</p>` : ""}
<h3>Darstellung und Player-Einstellungen</h3>
<p>Die Darstellung folgt zunächst dem im Browser eingestellten hellen oder dunklen Modus. Mit dem Symbol im Seitenkopf kannst du umschalten. Deine manuelle Auswahl wird als „light“ oder „dark“ unter „pretty-old-pixel:theme“ im Local Storage gespeichert. Nach dem Löschen dieser Browserdaten gilt wieder die Browsereinstellung. Ohne JavaScript folgt die Darstellung weiterhin dem Browsermodus.</p>
<p>Im Local Storage stehen ausschließlich deine Player-Aktivierung, die Einstellung zur automatischen Folgenfortsetzung und deine manuelle Auswahl des Darstellungsmodus. Session Storage wird nicht verwendet. Diese Website setzt selbst keine Tracking-Cookies ein und verwendet keine Analytics-Dienste.</p>
<p><a href="${config.href()}">Zur Startseite und den Themen</a></p>`;
}

function periodicalSchema(magazine, config) {
  return {
    "@type": "Periodical", "@id": `${config.href(magazine.route)}#periodical`,
    name: magazine.name, url: config.href(magazine.route),
  };
}

function issueSchema(magazine, issue, config) {
  return {
    "@type": "PublicationIssue", "@id": `${config.href(issue.route)}#issue`,
    name: `${magazine.name} ${issue.label}`, url: config.href(issue.route),
    isPartOf: periodicalSchema(magazine, config),
    ...(issue.number !== null ? { issueNumber: issue.number } : {}),
    ...(issue.year !== null ? { temporalCoverage: String(issue.year) } : {}),
  };
}

function entryVideoList(entries, model, config, headingLevel = 4) {
  return `<ol class="video-list">${entries.map(({ videoId, mention }) => {
    const video = model.videoById.get(videoId);
    return videoListEntry(video, config, undefined, headingLevel, {
      label: `${mention.part ? `Teil ${mention.part}: ` : ""}${video.title}`,
      issueRoute: mention.issue?.route,
      showMagazineLinks: false,
    });
  }).join("")}</ol>`;
}

function groupedEntries(entries, model, config) {
  const sections = new Map();
  for (const entry of entries) {
    const issue = entry.mention.issue;
    const year = issue?.year ?? null;
    const title = `${year === null ? "Jahrgang unbekannt" : `Jahrgang ${year}`} – ${issue?.special ? "Sonderhefte" : "Ausgaben"}`;
    if (!sections.has(title)) sections.set(title, Object.assign(new Map(), { year }));
    const groups = sections.get(title);
    const key = `${entry.mention.id ?? ""}/${issue?.id ?? entry.videoId}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  const anchored = new Set();
  return [...sections].map(([title, groups]) => {
    const anchor = yearAnchor(groups.year);
    const id = anchored.has(anchor) ? "" : ` id="${anchor}"`;
    anchored.add(anchor);
    return `<section${id}><h2>${title}</h2>${[...groups.values()].map((group) => {
    const mention = group[0].mention;
    const issue = mention.issue;
    const archives = issue?.route ? issue.archives : mention.archives;
    return `<section class="issue-group"><h3>${issue?.route
      ? `<a href="${config.href(issue.route)}">${escapeHtml(`${mention.name} ${issue.label}`)}</a>`
      : issue ? escapeHtml(`${mention.name} ${issue.label}`) : `${escapeHtml(mention.name)} – Heftausgabe unbekannt`}${archives.length ? ` ${archiveLinks(archives, true)}` : ""}</h3>
${entryVideoList(group, model, config)}
${!archives.length ? archiveLinks([]) : ""}
</section>`;
  }).join("")}</section>`;
  }).join("");
}

function magazineEntryHighlights(entries, model) {
  return entries.map((entry) => {
    if (entry.magazine) return entry.magazine.name;
    if (entry.guest) return `Blätterabend mit ${entry.guest.name}`;
    if (entry.videoId) return model.videoById.get(entry.videoId)?.title;
    const issue = entry.mention?.issue;
    return issue ? `${entry.mention.name} ${issue.label}` : null;
  });
}

function renderMagazinePages(model, siteConfig, add) {
  if (!model.magazines.length && !model.unresolvedMagazines.length) return;
  const root = { route: "", name: "Startseite" };
  const index = { route: "zeitschriften/", name: "Zeitschriften" };
  function addPaginated({ route: baseRoute, entries, title, headingHtml, description, crumbs, intro, render, schema = () => [], items, pageSize = siteConfig.pageSize }) {
    const pageCount = entries.length ? Math.max(1, Math.ceil(entries.length / pageSize)) : 0;
    for (let page = 1; page <= pageCount; page += 1) {
      const route = paginatedRoute(baseRoute, page);
      const config = siteConfig.forPage(route);
      const pageSchema = schema(config);
      const subset = entries.slice((page - 1) * pageSize, page * pageSize);
      const videos = [...new Set(subset.flatMap((entry) => entry.videoId
        ? [entry.videoId] : entry.videoIds ?? []))].map((id) => model.videoById.get(id));
      const pageTitle = `${title}${page > 1 ? ` – Seite ${page}` : ""}`;
      add({
        route, title: pageTitle, sitemapVideoDate: true,
        description: previewDescription(`${pageTitle}: ${typeof description === "function" ? description(subset) : description}`),
        crumbs: page === 1 ? crumbs : [...crumbs, { route, name: `Seite ${page}` }],
        schema: [{
          ...collectionSchema(items ? items(subset) : videos, config, route),
          ...(pageSchema.length ? { about: { "@id": pageSchema.at(-1)["@id"] } } : {}),
        }, ...pageSchema],
        previous: page > 1 ? paginatedRoute(baseRoute, page - 1) : null,
        next: page < pageCount ? paginatedRoute(baseRoute, page + 1) : null,
        body: `<h1>${typeof headingHtml === "function" ? headingHtml(config) : headingHtml ?? escapeHtml(title)}${page > 1 ? ` – Seite ${page}` : ""}</h1>${typeof intro === "function" ? intro(config) : intro}${page > 1 ? `<p>Seite ${page} von ${pageCount}: weitere Einträge zu ${escapeHtml(title)}.</p>` : ""}${pagination(baseRoute, page, pageCount, config)}${render(subset, config)}${pagination(baseRoute, page, pageCount, config)}`,
      }, videos);
    }
  }
  const indexEntries = [
    ...model.magazines.map((magazine) => ({ magazine, videoIds: magazine.videos })),
    ...model.magazineGuests.map((guest) => ({ guest, videoIds: guest.videoIds })),
    ...model.unresolvedMagazines.map((video) => ({ videoId: video.id })),
  ];
  addPaginated({
    route: index.route, entries: indexEntries, title: "Blätterabend – Zeitschriften und Gäste",
    headingHtml: (config) => `Blätterabend – Zeitschriften und ${model.magazineGuests.length ? `<a href="${config.href(paginatedRoute(index.route, Math.floor(model.magazines.length / config.pageSize) + 1))}#gaeste">Gäste</a>` : "Gäste"}`,
    description: (entries) => `Entdecke ${previewList(magazineEntryHighlights(entries, model))} – mit Videos zu klassischen Computerzeitschriften und ihren Ausgaben.`,
    crumbs: [root, index],
    items: (entries) => entries.map((entry) => entry.magazine
      ? { title: entry.magazine.name, route: entry.magazine.route }
      : entry.guest ? { title: entry.guest.name, route: entry.guest.route } : model.videoById.get(entry.videoId)),
    intro: `<p>${countLabel(model.magazines.length, "Computerzeitschrift", "Computerzeitschriften")} im Blätterabend: Zeitschriften, Gäste, Heftausgaben und Jahrgänge mit Videos und Archivlinks.</p>`,
    render: (entries, config) => {
      const magazines = entries.filter((entry) => entry.magazine).map((entry) => entry.magazine);
      const guests = entries.filter((entry) => entry.guest).map((entry) => entry.guest);
      const unresolved = entries.filter((entry) => entry.videoId);
      return `${magazines.length ? `<section aria-labelledby="zeitschriften"><h2 id="zeitschriften">Zeitschriften</h2>${catalogGrid(magazines.map((magazine) => ({
        ...magazine, facts: [
          ...(magazine.years.length ? [countLabel(magazine.years.length, "Jahrgang", "Jahrgänge")] : []),
          videoCount(magazine.videos.length), catalogDuration(magazine.videos, model),
        ],
      })), config)}</section>` : ""}
${guests.length ? `<section aria-labelledby="gaeste"><h2 id="gaeste">Blätterabend mit Gast</h2>${catalogGrid(guests.map((guest) => ({
        ...guest, facts: [
          ...(guest.issueCount ? [countLabel(guest.issueCount, "bekannte Ausgabe", "bekannte Ausgaben")] : ["Ausgabe ungeklärt"]),
          videoCount(guest.videoIds.length),
        ],
      })), config)}</section>` : ""}
${unresolved.length ? `<section><h2>Weitere Blätterabende</h2><p>Weitere Streifzüge durch klassische Computer- und Spielezeitschriften.</p>${entryVideoList(unresolved.map((entry) => ({ ...entry, mention: {} })), model, config, 3)}</section>` : ""}`;
    },
  });
  for (const guest of model.magazineGuests) {
    const handleIndex = guest.name.lastIndexOf("@");
    addPaginated({
      route: guest.route, entries: guest.entries, title: `Blätterabend mit ${guest.name}`,
      headingHtml: guest.channelUrl
        ? `Blätterabend mit ${escapeHtml(guest.name.slice(0, handleIndex))}${externalLink(guest.channelUrl, guest.name.slice(handleIndex))}`
        : undefined,
      description: (entries) => {
        const issues = previewList(entries.flatMap((entry) => entry.mention.issue
          ? [`${entry.mention.name} ${entry.mention.issue.label}`] : []));
        return issues
          ? `Blättere in ${issues} und entdecke klassische Computerzeitschriften gemeinsam im Video.`
          : "Entdecke klassische Computerzeitschriften und ihre Geschichten im Video.";
      },
      crumbs: [root, index, { route: guest.route, name: guest.name }],
      intro: `<p>Blätterabend mit ${escapeHtml(guest.name)}: ${videoCount(guest.videoIds.length)}, ${countLabel(guest.issueCount, "bekannte Ausgabe", "bekannte Ausgaben")}.</p>`,
      render: (entries, config) => groupedEntries(entries, model, config),
    });
  }
  for (const magazine of model.magazines) {
    const magazineCrumb = { route: magazine.route, name: magazine.name };
    const years = (config) => hasMagazineCalendar(magazine)
      ? magazineCalendar(magazine, config)
      : magazine.years.length > 1
        ? `<nav aria-label="Jahrgänge von ${escapeHtml(magazine.name)}"><ul class="year-list">${magazine.years.map((year) => `<li><a href="#${year.anchor}">${year.year}</a> (${videoCount(year.entries.length)})</li>`).join("")}</ul></nav>`
        : "";
    const unknownIndex = magazine.entries.findIndex((entry) => entry.mention.issue?.year === null || !entry.mention.issue);
    const unknownLink = () => unknownIndex < 0 ? "" : `<p><a href="#${yearAnchor(null)}">Jahrgang unbekannt</a>: ${videoCount(magazine.entries.filter((entry) => !entry.mention.issue || entry.mention.issue.year === null).length)} ohne bekanntes Heftjahr.</p>`;
    addPaginated({
      route: magazine.route, entries: magazine.entries,
      title: `${magazine.name} – Blätterabend-Videos`,
      description: (entries) => `Entdecke ${previewList(magazineEntryHighlights(entries, model))} – historische Ausgaben im Video.`,
      crumbs: [root, index, magazineCrumb], schema: (config) => [periodicalSchema(magazine, config)],
      intro: (config) => `${magazineLogo(magazine, config)}<p>Blätterabend-Videos zu ${escapeHtml(magazine.name)}: ${videoCount(magazine.videos.length)}.</p>${years(config)}${unknownLink()}`,
      // One page per magazine so that year links stay same-page anchors.
      pageSize: Infinity,
      render: (entries, config) => `<div id="ausgaben">${groupedEntries(entries, model, config)}</div>`,
    });
    for (const issue of magazine.issues.values()) {
      const config = siteConfig.forPage(issue.route);
      const videos = issue.videos.map((videoId) => model.videoById.get(videoId));
      const title = `${magazine.name} ${issue.label}`;
      add({
        route: issue.route, title: `${title} – Blätterabend`, interactive: true, sitemapVideoDate: true,
        description: previewDescription(`Blätterabend zu ${title}: Blättere gemeinsam durch die historische Ausgabe und entdecke verfügbare Archivlinks zum Heft.`),
        crumbs: [root, index, magazineCrumb, { route: issue.route, name: title }],
        schema: [collectionSchema(videos, config, issue.route, issue.route), periodicalSchema(magazine, config),
          issueSchema(magazine, issue, config), ...videos.map((video) => videoSchema(video, config, issue.route))],
        body: `${seriesVideos(videos, title, config, null, `<p>Blätterabend zu ${escapeHtml(title)}: ${videoCount(videos.length)} zur Zeitschriftenausgabe mit passenden Archivlinks.</p>${metadata([
  ["Zeitschrift", `<a href="${config.href(magazine.route)}">${escapeHtml(magazine.name)}</a>`],
  ["Ausgabe", `${escapeHtml(issue.label)}${issue.special ? " (Sonderheft)" : ""}`],
  ["Archivlinks", archiveLinks(issue.archives, false, { visibleLabel: true })],
])}`)}
<p><a href="${config.href(magazine.route)}">Weitere Ausgaben von ${escapeHtml(magazine.name)}</a> · <a href="${config.href(index.route)}">Andere Zeitschriften entdecken</a></p>`,
      }, videos);
    }
  }
}

function seriesVideos(videos, title, config, game, introduction = "") {
  const platforms = game?.platforms.length ? game.platforms
    : game?.metadata?.status === "ready" ? game.metadata.data.scope?.platforms ?? [] : [];
  const platform = platforms[0] === "MS-DOS" ? "DOS" : platforms[0];
  let heading = game && [...title].length < 20 && platforms.length === 1
    && !title.toLowerCase().endsWith(platform.toLowerCase()) ? `${title} - ${platform}` : title;
  if (game && [...heading].length < 20) heading += " - Spielinformationen und Videos";
  const entries = new Map(game?.series.entries.map((entry) => [entry.videoId, entry]) ?? []);
  const runs = new Map(game?.series.runs.map((run) => [run.id, run]) ?? []);
  const menu = episodeList(videos, game);
  const panels = `<div class="video-panels">${videos.map((video, index) => videoPanel(video, config, {
    index, total: videos.length, previous: videos[index - 1], next: videos[index + 1],
    game, entry: entries.get(video.id), run: runs.get(entries.get(video.id)?.runId),
  })).join("")}</div>`;
  return `<section data-video-series data-title="${escapeHtml(title)}" class="detail-layout">
<div class="detail-main">
<h1 class="detail-heading" title="${escapeHtml(heading)}">${escapeHtml(heading)}</h1>
${videoWidget(videos[0], videos.length)}
<div class="detail-information">${introduction}<hr>${panels}</div>
</div>${menu}
</section>`;
}

function gameSchema(game, config) {
  return {
    "@type": "VideoGame", "@id": `${config.href(game.route)}#game`,
    name: game.name, url: config.href(game.route),
    ...(game.platforms?.length ? { gamePlatform: game.platforms } : {}),
    ...(game.aliases?.length ? { alternateName: game.aliases } : {}),
  };
}

function gameReleaseSource(url, iconOnly = false) {
  const hostname = new URL(url).hostname;
  const label = hostname === "www.mobygames.com" ? "MobyGames" : hostname;
  return iconOnly
    ? `<a href="${escapeHtml(new URL(url).href)}" rel="external" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)} (externe Website)"><span aria-hidden="true">↗</span></a>`
    : externalLink(url, label);
}


function renderGameMetadata(game, config, filters) {
  const record = game.metadata;
  const data = record?.status === "ready" ? record.data : null;
  const { evidence, scope, genres = [], releases = [], additionalReleases = [] } = data ?? {};
  const supplementary = additionalReleases.flatMap((entry) => entry.releases.map((release) => ({
    ...release, sourceTitle: entry.title, sourceUrl: entry.sourceUrl,
  })));
  const groups = new Map();
  for (const release of [...releases, ...supplementary]) {
    const key = JSON.stringify([release.platform, release.year, release.developer,
      release.publisher, release.publisherLabel, release.sourceTitle]);
    if (!groups.has(key)) groups.set(key, { ...release, countries: new Set() });
    const countries = release.countries?.split(",").map((country) => country.trim()).filter(Boolean) ?? [];
    for (const country of countries) {
      groups.get(key).countries.add(country);
    }
  }
  const fields = ["platform", "year", "developer", "publisher", "publisherLabel", "sourceTitle"];
  const groupedReleases = [...groups.values()];
  const displayedReleases = groupedReleases.filter((release) => !groupedReleases.some((other) =>
    other !== release
    && release.sourceTitle === other.sourceTitle
    && fields.every((field) => release[field] === null || release[field] === undefined
      || release[field] === "" || release[field] === other[field])
    && fields.some((field) => !release[field] && Boolean(other[field]))
    && [...release.countries].every((country) => other.countries.has(country))))
    .sort((a, b) => Number(Boolean(a.sourceTitle)) - Number(Boolean(b.sourceTitle))
      || (a.year ?? Infinity) - (b.year ?? Infinity)
      || fields.filter((field) => Boolean(b[field])).length - fields.filter((field) => Boolean(a[field])).length
      || JSON.stringify(fields.map((field) => a[field])).localeCompare(JSON.stringify(fields.map((field) => b[field])), "de"));
  const missing = (value) => value ? escapeHtml(String(value)) : "Keine Angabe";
  const linked = (field, value) => {
    const filter = filters.get(field).get(value);
    return filter ? `<a href="${config.href(filter.route)}">${escapeHtml(value)}</a>` : missing(value);
  };
  // Alle Werte aus releases wie in den Filterseiten und der Statistik, nicht nur das primäre Release.
  const companyLinks = (field) => {
    const labels = new Map();
    for (const release of releases) {
      const name = release[field];
      if (!name) continue;
      const label = field === "publisher" ? release.publisherLabel : null;
      if (!labels.has(name) || (!labels.get(name) && label)) labels.set(name, label);
    }
    if (!labels.size) return "Keine Angabe";
    return [...labels].map(([name, label]) =>
      `${linked(field, name)}${label ? ` (${escapeHtml(label)})` : ""}`).join(", ");
  };
  const primary = displayedReleases[0];
  const additional = displayedReleases.slice(1);
  const countries = (release, multiline = false) => {
    const names = [...release.countries].sort((a, b) => a.localeCompare(b, "de"));
    return names.length ? (multiline
      ? names.map((name) => `<span class="release-country">${escapeHtml(name)}</span>`).join("")
      : escapeHtml(names.join(", "))) : "Keine Angabe";
  };
  const platforms = game.platforms.length ? game.platforms : scope?.platforms ?? [];
  const sources = [...new Set([
    ...(game.releaseYearSource ? [gameReleaseSource(game.releaseYearSource, true)] : []),
    ...(evidence ? [gameReleaseSource(evidence.sourceUrl, true)] : []),
  ])];
  const linkedReleaseYear = Number.isInteger(game.releaseYear)
    ? linked("year", String(game.releaseYear)) : null;
  const yearLines = [];
  if (linkedReleaseYear) yearLines.push(
    `${linkedReleaseYear} ${gameReleaseSource(game.releaseYearSource, true)}`);
  if (primary) {
    const releaseYear = primary.year === game.releaseYear && linkedReleaseYear
      ? linkedReleaseYear : missing(primary.year);
    const releaseText = `${releaseYear} · ${missing(primary.platform)} · ${countries(primary)}`;
    if (primary.year === game.releaseYear && yearLines.length) {
      yearLines[0] = `${releaseText} ${sources.join(" ")}`;
    } else yearLines.push(`${releaseText} ${gameReleaseSource(evidence.sourceUrl, true)}`);
  }
  return `<section aria-label="Zusätzliche Spielinformationen" class="game-info"><h2>Spielinformationen</h2>
${metadata([
    ...(platforms.length ? [["Plattform", escapeHtml(platforms.join(", "))]] : []),
    ...(data ? [
      ["Genre", genres.length ? genres.map((genre) => linked("genre", genre)).join(", ") : "Keine Angabe"],
      ["Entwickler", companyLinks("developer")],
      ["Publisher", companyLinks("publisher")],
    ] : []),
    ["Erscheinungsjahr", yearLines.length ? yearLines.join("<br>") : "Unbekannt"],
    ...(game.aliases.length ? [["Weitere Titel", escapeHtml(game.aliases.join(", "))]] : []),
  ])}
${!data ? "<p>Weitere Spielinformationen sind derzeit nicht verfügbar.</p>" : ""}
${evidence?.companySource ? `<p>Quelle für Entwickler und Publisher: ${externalLink(evidence.companySource.url, evidence.companySource.label)}</p>` : ""}
${additional.length ? `<details><summary>Weitere Veröffentlichungen (${additional.length})</summary>
<div class="overflow-auto"><table class="release-table"><caption>Veröffentlichungen für ${escapeHtml([...new Set([...scope.platforms, ...additionalReleases.flatMap((entry) => entry.platforms)])].join(", "))}</caption>
<thead><tr>${supplementary.length ? '<th scope="col">Veröffentlichung</th>' : ""}<th scope="col">Plattform</th><th scope="col" class="table-number">Jahr</th><th scope="col">Entwickler</th><th scope="col">Publisher</th><th scope="col">Länder</th></tr></thead>
<tbody>${additional.map((release) => `<tr>${supplementary.length ? `<td>${release.sourceTitle ? `${escapeHtml(release.sourceTitle)} ${gameReleaseSource(release.sourceUrl, true)}` : escapeHtml(game.name)}</td>` : ""}<td>${missing(release.platform)}</td><td class="table-number">${missing(release.year)}</td><td>${linked("developer", release.developer)}</td><td>${linked("publisher", release.publisher)}${release.publisherLabel ? ` (${escapeHtml(release.publisherLabel)})` : ""}</td><td>${countries(release, true)}</td></tr>`).join("")}</tbody>
</table></div></details>` : ""}</section>`;
}

function renderGameBackground(description) {
  if (!description) return "";
  const paragraph = (title, value) => value ? `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(value)}</p>` : "";
  const list = (title, values) => values.length ? `<h3>${escapeHtml(title)}</h3><ul>${values.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>` : "";
  const assessment = (title, values) => values.length ? `<h4>${title}</h4><ul>${values.map((value) =>
    `<li>${escapeHtml(value.text)} (Quelle: ${externalLink(description.sources[value.source].url, description.sources[value.source].title)})</li>`).join("")}</ul>` : "";
  const sections = [
    paragraph("Teaser", description.overview),
    list("Kurzfakten", description.facts),
    paragraph("Setting & Story", description.story),
    paragraph("Gameplay & Besonderheiten", description.gameplay),
    description.strengths.length || description.weaknesses.length
      ? `<h3>Stärken &amp; Schwächen – Fremdeinschätzungen</h3>${assessment("Stärken", description.strengths)}${assessment("Schwächen", description.weaknesses)}` : "",
    paragraph("Für wen geeignet?", description.audience),
  ].filter(Boolean).join("\n");
  const sources = description.sources.map((source) => `<li>${externalLink(source.url, source.title)} (${escapeHtml(source.language)}); ${escapeHtml(source.attribution)}; ${externalLink(source.licenseUrl, source.license)}; ${escapeHtml(source.changes)}</li>`).join("\n");
  return `<section><h2>Hintergrundinformationen zum Spiel</h2>
${sections}
<h3>Quellen und Lizenz</h3><ul>${sources}</ul></section>`;
}

function renderGamePages(model, siteConfig, add, filters, statistics) {
  if (!model.games.length) return;
  const root = { route: "", name: "Startseite" };
  const index = { route: "spiele/", name: "Spiele" };
  const overview = { route: "spiele/uebersicht/", name: "Alle Spiele als Tabelle" };
  const statisticsPage = { route: "spiele/statistik/", name: "Spielestatistiken" };
  const overviewConfig = siteConfig.forPage(overview.route);
  const statisticsConfig = siteConfig.forPage(statisticsPage.route);
  const mapHref = (config) => `${config.href("entdecken/")}${mapHash({ hub: "spiele", steps: [] })}`;
  const rows = model.games.map((game) => {
    const videos = game.videos.map((id) => model.videoById.get(id));
    const firstVideo = [...videos].sort((a, b) =>
      (a.publishedTime ?? Infinity) - (b.publishedTime ?? Infinity) || a.id.localeCompare(b.id, "en"))[0];
    const data = game.metadata?.status === "ready" ? game.metadata.data : null;
    const source = data?.evidence?.sourceUrl ?? game.releaseYearSource;
    const releases = [
      ...(data?.releases ?? []),
      ...(data?.additionalReleases ?? []).flatMap((entry) => entry.releases),
    ];
    const companies = (field) => [...new Set(releases.map((release) => release[field]).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "de"));
    return {
      ...game,
      firstYear: firstVideo.publishedAt ? Number(dateLabel(firstVideo.publishedAt, false).slice(-4)) : null,
      platforms: game.platforms.length ? game.platforms
        : game.metadata?.status === "ready" ? game.metadata.data.scope?.platforms ?? [] : [],
      genres: data?.genres ?? [],
      publishers: companies("publisher"),
      developers: companies("developer"),
      durationSeconds: videos.every((video) => video.durationSeconds !== null)
        ? videos.reduce((total, video) => total + video.durationSeconds, 0) : null,
      mobyGamesUrl: source && ["www.mobygames.com", "mobygames.com"].includes(new URL(source).hostname) ? source : null,
      conclusionVideo: model.videoById.get(game.series.entries.find((entry) => entry.phase.id === "conclusion")?.videoId),
      video: firstVideo, duration: catalogDuration(game.videos, model, true),
    };
  }).sort((a, b) => (b.video.publishedTime ?? -Infinity) - (a.video.publishedTime ?? -Infinity)
    || a.name.localeCompare(b.name, "de") || a.id.localeCompare(b.id, "en"));
  add({
    route: overview.route, title: overview.name, sortableGames: true,
    description: "Alle Retrospiele von Pretty Old Pixel als Tabelle: erstes Videojahr, Titel, Erscheinungsjahr, Plattform, Videovorschau und gesamte Videolaufzeit.",
    crumbs: [root, index, overview],
    schema: collectionSchema(rows.map((game) => ({ title: game.name, route: game.route })), overviewConfig, overview.route),
    body: `${gamePageNavigation(overview.route, overviewConfig.href, { mapHref: mapHref(overviewConfig) })}
<h1>${overview.name}</h1>
${gameTable(rows, overviewConfig)}`,
  }, [...new Set(rows.flatMap((game) => game.videos))].map((id) => model.videoById.get(id)));
  add({
    route: statisticsPage.route, title: "re.play – Spielestatistiken",
    description: "Erscheinungsjahre, Genres, Publisher und belegte Gemeinsamkeiten der katalogisierten Spiele bei Pretty Old Pixel.",
    crumbs: [root, index, statisticsPage],
    schema: { "@type": "WebPage", "@id": "./#page", name: statisticsPage.name, url: "./" },
    body: gameStatisticsMarkup(statistics, {
      href: statisticsConfig.href, filters, yearChartHref: (route) => statisticsConfig.href(route), mapHref: mapHref(statisticsConfig),
    }),
  });
  const listings = [
    { ...index, games: model.games },
    ...[...filters].flatMap(([field, entries]) => [...entries.values()].map((entry) => {
      const name = `${entry.label}: ${entry.name}`;
      const prefixes = {
        year: "Spiele erschienen im Jahr",
        genre: "Spiele im Genre",
        developer: "Spiele des Entwicklers",
        publisher: "Spiele des Publishers",
        platform: "Spiele für die Plattform",
      };
      let heading = field === "year" ? `${prefixes.year} ${entry.name}`
        : [...name].length < 20 ? `${prefixes[field]} ${entry.name}` : name;
      if ([...heading].length < 20) heading += " – Retrospiele und Videos";
      return { ...entry, name, heading };
    })),
  ];
  for (const listing of listings) {
    const filtered = listing.route !== index.route;
    const heading = filtered ? listing.heading : listing.name;
    const crumbs = filtered ? [root, index, { route: listing.route, name: listing.name }] : [root, index];
    const pageCount = Math.ceil(listing.games.length / siteConfig.pageSize);
    for (let page = 1; page <= pageCount; page += 1) {
      const route = paginatedRoute(listing.route, page);
      const config = siteConfig.forPage(route);
      const games = listing.games.slice((page - 1) * config.pageSize, page * config.pageSize);
      const videos = [...new Set(games.flatMap((game) => game.videos))].map((id) => model.videoById.get(id));
      const gameHighlights = previewList(games.map((game) => game.name));
      add({
        route, title: `${filtered ? heading : "Spiele – Retro-Spielereihen"}${page > 1 ? ` – Seite ${page}` : ""}`,
        description: previewDescription(filtered
          ? `${heading}: Entdecke ${gameHighlights} mit Spielreihen, Unboxings und Hintergrundwissen zu Retro-Klassikern.`
          : `Retrospiele von Pretty Old Pixel: ${gameHighlights} und mehr – Spielreihen vom Intro bis zum Fazit, Unboxings und Hintergrundgeschichten.`),
        crumbs: page === 1 ? crumbs : [...crumbs, { route, name: `Seite ${page}` }],
        schema: collectionSchema(games.map((game) => ({ title: game.name, route: game.route })), config, route),
        previous: page > 1 ? paginatedRoute(listing.route, page - 1) : null,
        next: page < pageCount ? paginatedRoute(listing.route, page + 1) : null,
        body: `${gamePageNavigation(route, config.href, { mapHref: mapHref(config) })}
<h1>${escapeHtml(heading)}${page > 1 ? ` – Seite ${page}` : ""}</h1><p>${filtered ? `${escapeHtml(heading)}: ` : ""}${countLabel(listing.games.length, "Retrospiel", "Retrospiele")}, alphabetisch geordnet. Entdecke Spielverläufe, Unboxings und Gespräche rund um die Spiele.</p>
${pagination(listing.route, page, pageCount, config)}
<div class="game-catalog">${catalogGrid(games.map((game) => ({
          ...game, facts: [
            game.platforms.join(", "), `Erscheinungsjahr: ${game.releaseYear ?? "unbekannt"}`,
            videoCount(game.videos.length), catalogDuration(game.videos, model),
          ].filter(Boolean),
        })), config)}</div>
${pagination(listing.route, page, pageCount, config)}`,
      }, videos);
    }
  }
  for (const game of model.games) {
    const config = siteConfig.forPage(game.route);
    const videos = game.videos.map((id) => model.videoById.get(id));
    add({
      route: game.route, title: `${game.name} – Spielinformationen und Videos`, interactive: true, sitemapVideoDate: true,
      description: `${game.name}${game.platforms.length ? ` (${game.platforms.join(", ")})` : ""}: ${videoCount(videos.length)} von Pretty Old Pixel. Gameplay, Hintergründe und Spielinformationen zu Genre, Entwicklung und Veröffentlichung.`,
      crumbs: [root, index, { route: game.route, name: game.name }],
      schema: [{ ...collectionSchema(videos, config, game.route, game.route), about: { "@id": `${config.href(game.route)}#game` } },
        gameSchema(game, config), ...videos.map((video) => videoSchema(video, config, game.route))],
      body: `${seriesVideos(videos, game.name, config, game, `<p>${videoCount(videos.length)} rund um ${escapeHtml(game.name)} auf Pretty Old Pixel.</p>
${renderGameMetadata(game, config, filters)}`)}${renderGameBackground(game.backgroundDescription)}`,
    }, videos);
  }
}

function renderSectionPages(model, siteConfig, add) {
  for (const section of model.sections) {
    const count = Math.ceil(section.entries.length / siteConfig.pageSize);
    for (let page = 1; page <= count; page += 1) {
      const route = paginatedRoute(section.route, page);
      const config = siteConfig.forPage(route);
      const entries = section.entries.slice((page - 1) * config.pageSize, page * config.pageSize);
      const videos = entries.map((entry) => model.videoById.get(entry.videoId));
      const byVideo = new Map(entries.filter((entry) => entry.topic !== undefined).map((entry) => [entry.videoId, entry]));
      let listing;
      if (section.id === "retrospektiven") {
        const groups = new Map();
        for (const entry of entries) {
          if (!groups.has(entry.topic)) groups.set(entry.topic, []);
          groups.get(entry.topic).push(model.videoById.get(entry.videoId));
        }
        listing = [...groups].map(([topic, videos]) => `<section><h2>${escapeHtml(topic)}</h2>${videoList(videos, config, byVideo, 3)}</section>`).join("");
      } else {
        listing = videoList(videos, config, byVideo);
      }
      add({
        route, title: `${section.name}${page > 1 ? ` – Seite ${page}` : ""}`, sitemapVideoDate: true,
        description: previewDescription(section.description),
        crumbs: [{ route: "", name: "Startseite" }, { route: section.route, name: section.name },
          ...(page > 1 ? [{ route, name: `Seite ${page}` }] : [])],
        schema: collectionSchema(videos, config, route),
        previous: page > 1 ? paginatedRoute(section.route, page - 1) : null,
        next: page < count ? paginatedRoute(section.route, page + 1) : null,
        body: `<h1>${escapeHtml(section.name)}${page > 1 ? ` – Seite ${page}` : ""}</h1>
<p>${escapeHtml(section.description)}</p><p>${videoCount(section.entries.length)}. ${section.id === "retrospektiven"
  ? "Wähle ein Thema und entdecke die Geschichte der Spiele Folge für Folge."
  : "Entdecke die Beiträge, beginnend mit den neuesten Videos."}</p>
${section.id === "sonstiges" ? "" : pagination(section.route, page, count, config)}${listing}${pagination(section.route, page, count, config)}`,
      }, videos);
    }
  }
}

function renderYearStatisticsPages(model, stats, siteConfig, add) {
  if (!stats.years.length) return;
  const root = { route: "", name: "Startseite" };
  const index = { route: "statistik/", name: "Jahresstatistik" };
  const indexConfig = siteConfig.forPage(index.route);
  add({
    route: index.route, title: "Jahresstatistik – Videos und Laufzeit je Jahr",
    description: "Videos, Laufzeit und Kategorien von Pretty Old Pixel je Veröffentlichungsjahr mit Diagrammen und Verweisen auf die einzelnen Jahresstatistiken.",
    crumbs: [root, index],
    schema: collectionSchema(stats.years.map((entry) => ({ title: `Jahresstatistik ${entry.year}`, route: entry.route })), indexConfig, index.route),
    body: yearOverviewMarkup(stats, { href: indexConfig.href }),
  }, model.videos);
  for (const entry of stats.years) {
    const config = siteConfig.forPage(entry.route);
    const page = { route: entry.route, name: `Jahr ${entry.year}` };
    add({
      route: entry.route, title: `Jahresstatistik ${entry.year} – Videos, Kategorien und Top 10`,
      description: `Videos, Laufzeit, Kategorien und die Top 10 der re.play-Spiele von Pretty Old Pixel im Jahr ${entry.year}.`,
      crumbs: [root, index, page],
      schema: { "@type": "WebPage", "@id": "./#page", name: `Jahresstatistik ${entry.year}`, url: "./" },
      body: yearPageMarkup(stats, entry.year, { href: config.href, videoItem: (video) => videoLink(video, config) }),
    }, entry.videoIds.map((id) => model.videoById.get(id)));
  }
}

export function renderSite(model, config, cssHref, jsHref = "assets/video-series.js", tableHref = "assets/game-table.js", processHref = "assets/process-diagram.js", statistics = gameStatistics(model.games), mapAssets = { loader: "assets/catalog-map-loader.js", graph: "assets/catalog-map.js" }) {
  const pages = new Map();
  const filters = gameMetadataFilters(model.games);
  function add(options, videos = []) {
    const file = options.file ?? `${options.route}index.html`;
    if (pages.has(file)) throw new Error(`Kollidierender Ausgabepfad: ${file}`);
    const previewVideo = videos.find((video) => video?.thumbnailUrl);
    const pageOptions = previewVideo ? {
      ...options,
      image: options.image ?? previewVideo.thumbnailUrl,
      imageAlt: options.imageAlt ?? `Vorschaubild: ${previewVideo.title}`,
    } : options;
    pages.set(file, {
      html: layout(pageOptions, config.forPage(options.route), cssHref, jsHref, model.navigation, tableHref, processHref, mapAssets.loader),
      route: options.route, indexable: !options.noindex,
      ...(options.mapInteractive ? { mapGraphAsset: mapAssets.graph } : {}),
      ...(options.sitemapVideoDate ? { sitemapVideoDate: true } : {}),
      contentPublishedAt: latestPublication(videos),
    });
  }
  const root = { route: "", name: "Startseite" };
  const yearStats = yearStatistics(model);
  const overview = homeOverview(model, config, filters, yearStats.years.length);
  add({
    route: "", title: "Retrospiele, Computerzeitschriften und Retro-Hardware",
    description: "Retrospiele, klassische Computerzeitschriften und Retro-Hardware bei Pretty Old Pixel: Let's Plays, Blätterabende, Retrospektiven und Interviews entdecken.",
    crumbs: [root], schema: [
      { "@type": "WebSite", "@id": "./#website", name: config.name, url: "./", inLanguage: "de",
        description: "Retrospiele entdecken, alte Computerzeitschriften durchblättern und Videos wiederfinden. Videokatalog zum YouTube-Kanal Pretty Old Pixel.",
        publisher: { "@id": "./#org" } },
      { "@type": "Organization", "@id": "./#org", name: config.name, url: "./",
        logo: config.href("apple-touch-icon.png"),
        description: "Privates, nicht kommerzielles Projekt über Retrospiele, Computerzeitschriften und Retro-Hardware.",
        sameAs: [youtubeChannel.url, "https://www.twitch.tv/prettyoldpixel"] },
      { "@type": "WebPage", "@id": "./#page", name: "Pretty Old Pixel in Zahlen", url: "./",
        isPartOf: { "@id": "./#website" }, mainEntity: overview.schema },
    ],
    body: `<h1 class="visually-hidden">Pretty Old Pixel</h1>
<p class="lead">Retrospiele entdecken, alte Computerzeitschriften durchblättern und Videos wiederfinden.</p>
<p>Der Videokatalog zum ${externalLink(youtubeChannel.url, youtubeChannel.label)} bündelt Spielreihen, Blätterabende, Hardware und Gespräche mit Links zu den Originalquellen.</p>
${overview.html}`,
  }, model.videos);
  const newsConfig = config.forPage("news/");
  add({
    route: "news/", title: "News – die 20 neuesten Videos", sitemapVideoDate: true,
    description: "Neue Videos von Pretty Old Pixel: die neuesten Beiträge zu Retrospielen, Blätterabenden, Hardware und Gesprächen aus der Computerkultur.",
    crumbs: [root, { route: "news/", name: "News" }],
    schema: collectionSchema(model.news, newsConfig, "news/"),
    body: `<h1>News – die neuesten Videos</h1><p>Neue Videos von Pretty Old Pixel: Retrospiele, Blätterabende, Hardware und Gespräche aus der Welt der Computer- und Videospiele.</p>${videoList(model.news, newsConfig)}`,
  }, model.news);

  renderMagazinePages(model, config, add);
  const gameById = new Map(model.games.map((game) => [game.id, game]));
  for (const video of model.videos.filter((video) => video.detailRoute)) {
    const pageConfig = config.forPage(video.detailRoute);
    const section = video.blaetterabend
      ? { route: "zeitschriften/", name: "Zeitschriften" }
      : video.sections.find((section) => video.detailRoute.startsWith(section.route));
    add({
      route: video.detailRoute, title: `${video.title} – ${video.blaetterabend ? "Blätterabend" : "Videoinformationen"}`, interactive: true, sitemapVideoDate: true,
      description: video.blaetterabend
        ? `${video.title}: klassische Computer- und Spielezeitschriften im Blätterabend von Pretty Old Pixel.`
        : `${video.title}: ${section.name} bei Pretty Old Pixel.`,
      crumbs: [root, section, { route: video.detailRoute, name: video.title }],
      schema: videoSchema(video, pageConfig, video.detailRoute),
      body: seriesVideos([video], video.title, pageConfig, null, video.blaetterabend
        ? `<p>${escapeHtml(video.title)}: klassische Computer- und Spielezeitschriften im Blätterabend von Pretty Old Pixel.</p>`
        : video.games.map((entry) => gameById.get(entry.id)).filter(Boolean)
          .map((game) => renderGameMetadata(game, pageConfig, filters)).join("")),
    }, [video]);
  }
  renderGamePages(model, config, add, filters, statistics);
  renderSectionPages(model, config, add);
  renderYearStatisticsPages(model, yearStats, config, add);

  if (model.games.length) {
    const route = "entdecken/";
    const mapConfig = config.forPage(route);
    const data = catalogMapData(model, mapConfig.href, (video) => videoHref(video, mapConfig));
    const calendars = model.magazines.filter(hasMagazineCalendar).map((magazine) => ({
      id: magazine.id,
      html: `<h2><a href="${escapeHtml(mapConfig.href(magazine.route))}">${escapeHtml(magazine.name)}</a></h2>${magazineCalendar(magazine, mapConfig, (year) => `${mapConfig.href(magazine.route)}#${year.anchor}`, { mobileNavigation: false })}<p><a href="${escapeHtml(mapConfig.href(magazine.route))}">Alle Ausgaben und Beiträge</a></p>`,
    }));
    const calendarIds = new Set(calendars.map((calendar) => calendar.id));
    for (const magazine of data.magazines) {
      magazine.calendar = calendarIds.has(magazine.id);
      if (magazine.calendar) magazine.items = [];
    }
    add({
      route, title: "Flug durch den Katalog", mapInteractive: true,
      description: "Spiele und Themen von Pretty Old Pixel erkunden und gemeinsame Genres, Plattformen und Hersteller entdecken.",
      crumbs: [root, { route, name: "Flug durch den Katalog" }],
      schema: { "@type": "CollectionPage", "@id": "./#page", name: "Flug durch den Katalog", url: "./" },
      body: catalogMapMarkup(data, jsonLd(data), mapConfig.href(mapAssets.graph), calendars),
    });
  }

  for (const info of projectInfo) {
    add({
      route: info.route, title: info.title, description: info.description,
      crumbs: [root, { route: info.route, name: info.title }],
      schema: { "@type": info.route === "about/" ? "AboutPage" : "ContactPage",
        "@id": "./#page", name: info.title, url: "./",
        isPartOf: { "@id": `${config.href("", info.route)}#website` } },
      body: `<h1>${escapeHtml(info.title)}</h1>${info.paragraphs.map((text) => `<p>${linkText(text, youtubeChannel)}</p>`).join("\n")}
<h2>Weiterführende Links</h2>
<ul>${projectLinks.filter((entry) => !entry.aboutOnly || info.route === "about/")
  .filter((entry) => !entry.contactOnly || info.route === "contact/")
  .map((entry) => `<li>${externalLink(entry.url, entry.label)}: ${escapeHtml(entry.description)}</li>`).join("\n")}
<li><a href="${config.href(siteProcess.route, info.route)}">So entsteht diese Website</a>: Das Zusammenspiel von GitHub Actions, GitHub Pages, Cloudflare und YouTube.</li></ul>`,
    });
  }

  add({
    route: siteProcess.route, title: siteProcess.title, description: siteProcess.description, processInteractive: true,
    crumbs: [root, { route: "about/", name: "Über das Projekt" }, { route: siteProcess.route, name: siteProcess.title }],
    schema: { "@type": "WebPage", "@id": "./#page", name: siteProcess.title, url: "./" },
    body: `<h1>${escapeHtml(siteProcess.title)}</h1>${processDiagram()}${processExplanation()}`,
  });

  add({
    route: "privacy/", title: "Datenschutz und Hinweise",
    description: "Hinweise zu GitHub Pages, Cloudflare, öffentlichen Metadaten und der direkten YouTube-Einbindung auf dem privaten, nicht kommerziellen Projekt Pretty Old Pixel.",
    crumbs: [root, { route: "privacy/", name: "Datenschutz" }],
    schema: { "@type": "WebPage", "@id": "./#page", name: "Datenschutz und Hinweise" },
    body: privacyBody(config.forPage("privacy/")),
  });
  add({
    route: "404.html", file: "404.html", title: "Seite nicht gefunden", noindex: true,
    description: "Diese Seite wurde nicht gefunden. Über die Startseite und die Themenbereiche findest du die Videos von Pretty Old Pixel.",
    crumbs: [root, { route: "404.html", name: "Seite nicht gefunden" }],
    schema: { "@type": "WebPage", name: "Seite nicht gefunden" },
    body: `<h1>Seite nicht gefunden</h1><p>Unter dieser Adresse gibt es keine Seite.</p><p><a href="${config.href()}">Zur Startseite und den Themen</a></p>`,
  });
  return pages;
}
