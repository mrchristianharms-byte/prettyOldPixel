import { escapeHtml } from "../site-html.mjs";
import { countLabel, dateLabel, durationLabel, numberLabel, totalDurationLabel } from "../site-format.mjs";
import { categoryChartSvg, chartStyles } from "./game-statistics.mjs";

const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONTH_NAMES = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const videos = (count) => countLabel(count, "Video", "Videos");
const hours = (seconds) => seconds / 3600;
const compactNumber = new Intl.NumberFormat("de-DE", { notation: "compact", maximumFractionDigits: 1 });
const viewValue = (views) => views.known || !views.missing ? views.total : null;
const viewLabel = (views) => viewValue(views) === null ? "k. A." : `${numberLabel(views.total)}${views.missing ? "*" : ""}`;
export const yearSectionIds = [
  "statistik-kennzahlen", "statistik-laufzeit", "statistik-kategorien", "statistik-monate",
  "statistik-aufrufe", "statistik-top10", "statistik-neue-spiele", "statistik-abschluss", "statistik-laengste",
];

function viewsNote(views) {
  if (!views.known) return "Für diese Videos liegen noch keine Aufrufzahlen vor.";
  const period = !views.oldest ? "" : views.oldest === views.newest
    ? `Abgerufen am ${dateLabel(views.oldest)}`
    : `Abgerufen zwischen ${dateLabel(views.oldest)} und ${dateLabel(views.newest)}`;
  return `${countLabel(views.known, "Video", "Videos")} mit Aufrufzahl${period ? `; ${period}` : ""}.${views.unknownDates ? ` Bei ${countLabel(views.unknownDates, "Video ist", "Videos ist")} der Abrufzeitpunkt unbekannt.` : ""}${views.missing ? ` *Teilsumme: Für ${countLabel(views.missing, "Video", "Videos")} liegen keine Aufrufzahlen vor.` : ""}`;
}

// Vier Achsenabschnitte mit runden Schrittweiten (1, 2, 5 × 10^n).
function niceStep(value) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value / 4));
  return [1, 2, 5, 10].find((factor) => value <= factor * magnitude * 4) * magnitude;
}

function columnChartSvg(entries, { idPrefix, title, description, axisTitle, formatTick = numberLabel }) {
  const width = 840;
  const height = 360;
  const right = 22;
  const top = 30;
  const bottom = 52;
  const step = niceStep(Math.max(0, ...entries.map((entry) => entry.value)));
  const ticks = [0, 1, 2, 3, 4].map((index) => ({ value: index * step, label: formatTick(index * step) }));
  const left = Math.max(58, 36 + Math.max(...ticks.map((tick) => tick.label.length)) * 10);
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maximum = step * 4;
  const slot = plotWidth / Math.max(1, entries.length);
  const barWidth = Math.min(44, slot * 0.62);
  const y = (value) => top + plotHeight - (value / maximum) * plotHeight;
  const bars = entries.map((entry, index) => {
    const center = left + slot * (index + 0.5);
    const topY = y(entry.value ?? 0);
    const label = `<text class="chart-axis-label" x="${center.toFixed(2)}" y="${height - bottom + 20}" text-anchor="middle">${escapeHtml(entry.label)}</text>`;
    const value = `<text class="chart-axis-label" x="${center.toFixed(2)}" y="${(topY - 6).toFixed(2)}" text-anchor="middle">${escapeHtml(entry.shortValue ?? entry.value)}</text>`;
    const bar = `<title>${escapeHtml(entry.title)}</title>${entry.value === null ? "" : `<rect class="chart-bar" x="${(center - barWidth / 2).toFixed(2)}" y="${topY.toFixed(2)}" width="${barWidth.toFixed(2)}" height="${(top + plotHeight - topY).toFixed(2)}" rx="2"/>`}`;
    return entry.href
      ? `<a class="year-chart-link" href="${escapeHtml(entry.href)}" aria-label="${escapeHtml(entry.title)}">${bar}${value}${label}</a>`
      : `<g>${bar}${value}${label}</g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${idPrefix}-chart-title ${idPrefix}-chart-description">
${chartStyles}
<title id="${idPrefix}-chart-title">${escapeHtml(title)}</title><desc id="${idPrefix}-chart-description">${escapeHtml(description)}</desc>
<rect class="chart-background" width="${width}" height="${height}"/>
${ticks.map((tick) => `<g><line class="chart-grid" x1="${left}" y1="${y(tick.value).toFixed(2)}" x2="${width - right}" y2="${y(tick.value).toFixed(2)}"/><text class="chart-axis-label" x="${left - 10}" y="${(y(tick.value) + 4).toFixed(2)}" text-anchor="end">${escapeHtml(tick.label)}</text></g>`).join("")}
<line class="chart-axis" x1="${left}" y1="${top}" x2="${left}" y2="${top + plotHeight}"/><line class="chart-axis" x1="${left}" y1="${top + plotHeight}" x2="${width - right}" y2="${top + plotHeight}"/>
${bars}
<text class="chart-axis-title" transform="translate(15 ${top + plotHeight / 2}) rotate(-90)" text-anchor="middle">${escapeHtml(axisTitle)}</text></svg>`;
}

function chartFigure(svg, label, caption) {
  return `<figure class="statistics-chart"><div class="statistics-chart-scroll" role="region" aria-label="${escapeHtml(label)}; zum Erkunden horizontal verschiebbar" tabindex="0">${svg}</div>${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}</figure>`;
}

function durationNote(seconds, unknown) {
  return `${totalDurationLabel(seconds)}${unknown ? ` (ohne ${countLabel(unknown, "Video", "Videos")} mit unbekannter Laufzeit)` : ""}`;
}

export function yearNavigation(stats, currentYear, href, sectionHref) {
  return `<nav class="game-page-navigation" aria-label="Jahresstatistiken"><ul>
<li><a href="${href("statistik/")}"${currentYear === null ? ' aria-current="page"' : ""}>Jahresstatistik</a></li>
${stats.years.map((entry) => `<li><a href="${escapeHtml(currentYear === null ? sectionHref(entry.route, "statistik-kennzahlen") : href(entry.route))}"${entry.year === currentYear ? ' aria-current="page"' : ""}>${entry.year}</a></li>`).join("\n")}
</ul></nav>`;
}

function keyFigures(entries, id) {
  return `<dl class="stats-grid"${id ? ` id="${id}"` : ""}>${entries.map(([label, value, note, anchor]) => `<div${anchor ? ` id="${anchor}"` : ""}><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>${note ? `<dd class="stat-note">${escapeHtml(note)}</dd>` : ""}</div>`).join("")}</dl>`;
}

function categoryTable(categories, href) {
  return `<div class="statistics-table-scroll"><table class="statistics-table">
<thead><tr><th scope="col">Kategorie</th><th scope="col" class="table-number">Videos</th><th scope="col" class="table-number">Laufzeit</th></tr></thead><tbody>
${categories.map((entry) => `<tr><th scope="row">${entry.route ? `<a href="${href(entry.route)}">${escapeHtml(entry.name)}</a>` : escapeHtml(entry.name)}</th><td class="table-number">${numberLabel(entry.count)}</td><td class="table-number">${totalDurationLabel(entry.seconds)}</td></tr>`).join("")}
</tbody></table></div>`;
}

export function yearOverviewMarkup(stats, { href, sectionHref = (route, section) => `${href(route)}#${section}` }) {
  const first = stats.years[0]?.year;
  const last = stats.years.at(-1)?.year;
  const categories = stats.categories;
  const videosByYear = stats.years.map((entry) => ({
    label: String(entry.year), value: entry.videos, href: sectionHref(entry.route, "statistik-monate"),
    title: `${entry.year}: ${videos(entry.videos)} – Jahresstatistik anzeigen`,
  }));
  const hoursByYear = stats.years.map((entry) => ({
    label: String(entry.year), value: Math.round(hours(entry.seconds) * 10) / 10, shortValue: numberLabel(Math.round(hours(entry.seconds))), href: sectionHref(entry.route, "statistik-laufzeit"),
    title: `${entry.year}: ${totalDurationLabel(entry.seconds)} Videolaufzeit – Jahresstatistik anzeigen`,
  }));
  const conclusionsByYear = stats.years.map((entry) => ({
    label: String(entry.year), value: entry.conclusions.length, href: sectionHref(entry.route, "statistik-abschluss"),
    title: `${entry.year}: ${countLabel(entry.conclusions.length, "Abschlussgespräch oder Fazit", "Abschlussgespräche oder Fazits")} – Jahresstatistik anzeigen`,
  }));
  const viewsByYear = stats.years.map((entry) => ({
    label: String(entry.year), value: viewValue(entry.views), href: sectionHref(entry.route, "statistik-aufrufe"),
    shortValue: viewValue(entry.views) === null ? "k. A." : `${compactNumber.format(entry.views.total)}${entry.views.missing ? "*" : ""}`,
    title: `${entry.year}: ${viewLabel(entry.views)} Aufrufe – Jahresstatistik anzeigen`,
  }));
  return `${yearNavigation(stats, null, href, sectionHref)}
<h1>Jahresstatistik</h1>
<p>Videos und Videolaufzeit von Pretty Old Pixel je Veröffentlichungsjahr${first ? ` (${first}–${last})` : ""}. Das Jahr richtet sich nach dem Veröffentlichungsdatum in deutscher Ortszeit. Jedes Video wird einer Kategorie zugeordnet.</p>
${keyFigures([
    ["Videos", numberLabel(stats.videos), "Mit Veröffentlichungsdatum"],
    ["Jahre", numberLabel(stats.years.length), first ? `${first} bis ${last}` : ""],
    ["Laufzeit", totalDurationLabel(stats.seconds), stats.unknownDurations ? `Ohne ${countLabel(stats.unknownDurations, "Video", "Videos")} mit unbekannter Laufzeit` : "Gesamtlaufzeit"],
  ])}
<section aria-labelledby="statistik-videos-pro-jahr"><h2 id="statistik-videos-pro-jahr">Videos pro Jahr</h2>
${chartFigure(columnChartSvg(videosByYear, {
    idPrefix: "videos-per-year", title: "Videos pro Jahr", axisTitle: "Videos",
    description: `Balkendiagramm der Videos pro Jahr: ${videosByYear.map((entry) => `${entry.label}: ${entry.value}`).join(", ")}. Die senkrechte Achse beginnt bei null; die Balken verlinken auf die Jahresstatistik.`,
  }), "Videos pro Jahr", "Jahreszahlen und Balken verlinken auf die jeweilige Jahresstatistik. Das neueste Jahr kann unvollständig sein.")}</section>
<section aria-labelledby="statistik-stunden-pro-jahr"><h2 id="statistik-stunden-pro-jahr">Videolaufzeit pro Jahr</h2>
${chartFigure(columnChartSvg(hoursByYear, {
    idPrefix: "hours-per-year", title: "Videolaufzeit pro Jahr in Stunden", axisTitle: "Stunden",
    description: `Balkendiagramm der Videolaufzeit in Stunden pro Jahr: ${stats.years.map((entry) => `${entry.year}: ${totalDurationLabel(entry.seconds)}`).join(", ")}. Die senkrechte Achse beginnt bei null.`,
  }), "Videolaufzeit pro Jahr")}
<div class="statistics-table-scroll"><table class="statistics-table">
<thead><tr><th scope="col" class="table-number">Jahr</th><th scope="col" class="table-number">Videos</th><th scope="col" class="table-number">Laufzeit</th><th scope="col" class="table-number">Ø Länge</th><th scope="col" class="table-number">Spiele mit Videos</th><th scope="col" class="table-number">Abschluss / Fazit</th></tr></thead><tbody>
${stats.years.map((entry) => `<tr><th scope="row" class="table-number"><a href="${escapeHtml(sectionHref(entry.route, "statistik-kennzahlen"))}">${entry.year}</a></th><td class="table-number">${numberLabel(entry.videos)}</td><td class="table-number">${totalDurationLabel(entry.seconds)}</td><td class="table-number">${entry.averageSeconds === null ? "unbekannt" : durationLabel(entry.averageSeconds)}</td><td class="table-number">${numberLabel(entry.activeGames)}</td><td class="table-number">${numberLabel(entry.conclusions.length)}</td></tr>`).join("")}
</tbody></table></div></section>
<section aria-labelledby="statistik-aufrufe"><h2 id="statistik-aufrufe">Aufrufe nach Veröffentlichungsjahr</h2>
<p>Die Zahlen zeigen die bisher insgesamt auf YouTube gezählten Aufrufe der Videos ihres jeweiligen Veröffentlichungsjahres, nicht die Aufrufe innerhalb dieses Jahres.</p>
${stats.views.known ? chartFigure(columnChartSvg(viewsByYear, {
    idPrefix: "views-per-year", title: "Aufrufe nach Veröffentlichungsjahr", axisTitle: "Aufrufe", formatTick: (value) => compactNumber.format(value),
    description: `Gesamtaufrufe der Videos nach Veröffentlichungsjahr: ${stats.years.map((entry) => `${entry.year}: ${viewLabel(entry.views)}`).join(", ")}. Die senkrechte Achse beginnt bei null; die Balken verlinken auf die Jahresstatistik.`,
  }), "Aufrufe nach Veröffentlichungsjahr") : ""}
<p class="meta">${escapeHtml(viewsNote(stats.views))}</p></section>
<section aria-labelledby="statistik-abschluss"><h2 id="statistik-abschluss">Abschlussgespräche und Fazits pro Jahr</h2>
<p>Gezählt werden Videos zu Spielen, die als Abschluss oder Fazit erkannt wurden. Ein Video zählt auch bei mehreren Spielzuordnungen nur einmal.</p>
${chartFigure(columnChartSvg(conclusionsByYear, {
    idPrefix: "conclusions-per-year", title: "Abschlussgespräche und Fazits pro Jahr", axisTitle: "Videos",
    description: `Balkendiagramm der Abschlussgespräche und Fazits pro Jahr: ${conclusionsByYear.map((entry) => `${entry.label}: ${entry.value}`).join(", ")}. Die senkrechte Achse beginnt bei null; die Balken verlinken auf die Jahresstatistik.`,
  }), "Abschlussgespräche und Fazits pro Jahr", "Jahreszahlen und Balken führen zu den Videos des jeweiligen Jahres.")}</section>
<section aria-labelledby="statistik-kategorien"><h2 id="statistik-kategorien">Kategorien insgesamt</h2>
${categoryTable(categories, href)}
<h3>Videos je Kategorie und Jahr</h3>
<div class="statistics-table-scroll"><table class="statistics-table">
<thead><tr><th scope="col" class="table-number">Jahr</th>${categories.map((entry) => `<th scope="col" class="table-number">${escapeHtml(entry.name)}</th>`).join("")}</tr></thead><tbody>
${stats.years.map((year) => `<tr><th scope="row" class="table-number"><a href="${escapeHtml(sectionHref(year.route, "statistik-kategorien"))}">${year.year}</a></th>${year.categories.map((entry) => `<td class="table-number">${numberLabel(entry.count)}</td>`).join("")}</tr>`).join("")}
</tbody></table></div>
<p class="meta">Ein Video zählt nur einmal: zuerst nach Bereich (z. B. Hardware, Interviews), dann als Blätterabend, sonst als Video zu einem Spiel.</p></section>`;
}

export function yearPageMarkup(stats, year, { href, videoItem, sectionHref = (route, section) => `${href(route)}#${section}` }) {
  const entry = stats.years.find((candidate) => candidate.year === year);
  const index = stats.years.indexOf(entry);
  const previous = stats.years[index - 1];
  const next = stats.years[index + 1];
  const categories = entry.categories.filter((category) => category.count);
  const monthChart = columnChartSvg(entry.months.map((month) => ({
    label: MONTHS[month.month - 1], value: month.count,
    title: `${MONTH_NAMES[month.month - 1]} ${year}: ${videos(month.count)}, ${totalDurationLabel(month.seconds)}`,
  })), {
    idPrefix: "months", title: `Videos je Monat ${year}`, axisTitle: "Videos",
    description: `Balkendiagramm der Videos je Monat ${year}: ${entry.months.map((month) => `${MONTH_NAMES[month.month - 1]}: ${month.count}`).join(", ")}. Die senkrechte Achse beginnt bei null.`,
  });
  const topEntries = entry.topGames.map((game) => ({
    name: game.game.name.length > 34 ? `${game.game.name.slice(0, 33)}…` : game.game.name,
    count: game.count, valueLabel: videos(game.count), href: escapeHtml(href(game.game.route)),
  }));
  const longest = entry.longest[0];
  const viewsByMonth = entry.months.map((month) => ({
    label: MONTHS[month.month - 1], value: viewValue(month.views),
    shortValue: viewValue(month.views) === null ? "k. A." : `${compactNumber.format(month.views.total)}${month.views.missing ? "*" : ""}`,
    title: `${MONTH_NAMES[month.month - 1]} ${year}: ${viewLabel(month.views)} Aufrufe`,
  }));
  const sections = [
    ["statistik-kennzahlen", "Kennzahlen"], ["statistik-kategorien", "Kategorien"],
    ["statistik-monate", "Videos je Monat"], ["statistik-aufrufe", "Aufrufe"],
    ["statistik-top10", "Top 10 re.play-Spiele"],
    ...(entry.newGames.length ? [["statistik-neue-spiele", "Neue Spiele"]] : []),
    ["statistik-abschluss", "Abschlussgespräche und Fazits"],
    ...(entry.longest.length ? [["statistik-laengste", "Längste Videos"]] : []),
  ];
  return `${yearNavigation(stats, year, href, sectionHref)}
<h1>Jahresstatistik ${year}</h1>
<p>Videos von Pretty Old Pixel, veröffentlicht ${year} (Berliner Zeit). Jedes Video zählt genau einer Kategorie.${index === stats.years.length - 1 ? " Das neueste Jahr kann unvollständig sein." : ""}</p>
<nav class="game-page-navigation" aria-label="Abschnitte dieser Jahresstatistik"><ul>${sections.map(([id, label]) => `<li><a href="${escapeHtml(sectionHref(entry.route, id))}">${escapeHtml(label)}</a></li>`).join("")}</ul></nav>
${keyFigures([
    ["Videos", numberLabel(entry.videos), "Veröffentlicht in diesem Jahr"],
    ["Laufzeit", totalDurationLabel(entry.seconds), entry.unknownDurations ? `Ohne ${countLabel(entry.unknownDurations, "Video", "Videos")} mit unbekannter Laufzeit` : "Gesamtlaufzeit", "statistik-laufzeit"],
    ["Ø Länge", entry.averageSeconds === null ? "unbekannt" : durationLabel(entry.averageSeconds), "Pro Video mit bekannter Laufzeit"],
    ["Spiele mit Videos", numberLabel(entry.activeGames), entry.newGames.length ? `${countLabel(entry.newGames.length, "Spiel", "Spiele")} erstmals im Jahr` : "Keines erstmals im Jahr"],
    ...(longest ? [["Längstes Video", durationLabel(longest.durationSeconds), longest.title]] : []),
    ["Videoabrufe", entry.views.known ? numberLabel(entry.views.total) : "unbekannt",
      !entry.views.known ? "Keine Aufrufzahlen vorhanden" : entry.views.missing
        ? `Teilsumme für ${numberLabel(entry.views.known)} von ${numberLabel(entry.videos)} Videos` : "Gesamtaufrufe der Videos"],
  ], "statistik-kennzahlen")}
<section aria-labelledby="statistik-kategorien"><h2 id="statistik-kategorien">Kategorien</h2>
${categories.length ? `${chartFigure(categoryChartSvg(categories.map((category) => ({ name: category.name, count: category.count, valueLabel: numberLabel(category.count), href: category.route ? escapeHtml(href(category.route)) : undefined })), {
    idPrefix: "category-count", title: `Videos je Kategorie ${year}`, emptyDescription: "Keine Videos.",
  }), `Videos je Kategorie ${year}`)}
${chartFigure(categoryChartSvg(categories.filter((category) => category.seconds).map((category) => ({ name: category.name, count: hours(category.seconds), valueLabel: totalDurationLabel(category.seconds), href: category.route ? escapeHtml(href(category.route)) : undefined })), {
    idPrefix: "category-hours", title: `Videolaufzeit je Kategorie ${year}`, emptyDescription: "Keine Laufzeiten vorhanden.", right: 110,
  }), `Videolaufzeit je Kategorie ${year}`)}` : "<p>Keine Videos in diesem Jahr.</p>"}</section>
<section aria-labelledby="statistik-monate"><h2 id="statistik-monate">Videos je Monat</h2>
${chartFigure(monthChart, `Videos je Monat ${year}`)}</section>
<section aria-labelledby="statistik-aufrufe"><h2 id="statistik-aufrufe">Aufrufe nach Veröffentlichungsmonat</h2>
<p>So oft wurden die ${year} veröffentlichten Videos bisher insgesamt auf YouTube aufgerufen, nach ihrem Veröffentlichungsmonat. Die Zahlen zeigen keine monatlichen Abrufe.</p>
${entry.views.known ? `${chartFigure(columnChartSvg(viewsByMonth, {
    idPrefix: "views-per-month", title: `Aufrufe nach Veröffentlichungsmonat ${year}`, axisTitle: "Aufrufe", formatTick: (value) => compactNumber.format(value),
    description: `Gesamtaufrufe der ${year} veröffentlichten Videos nach Veröffentlichungsmonat: ${entry.months.map((month) => `${MONTH_NAMES[month.month - 1]}: ${viewLabel(month.views)}`).join(", ")}. Die senkrechte Achse beginnt bei null.`,
  }), `Aufrufe nach Veröffentlichungsmonat ${year}`)}
<p>Insgesamt: ${viewLabel(entry.views)} Aufrufe.</p>` : ""}
<p class="meta">${escapeHtml(viewsNote(entry.views))}</p></section>
<section aria-labelledby="statistik-top10"><h2 id="statistik-top10">Top 10 re.play-Spiele</h2>
${entry.topGames.length ? `<p>Spiele mit den meisten Videos, die ${year} veröffentlicht wurden. Läuft eine Reihe über mehrere Jahre, zählen nur ihre Folgen aus ${year}.</p>
${chartFigure(categoryChartSvg(topEntries, {
    idPrefix: "top-games", title: `Top 10 re.play-Spiele ${year}`, emptyDescription: "Keine Spiele.", right: 110,
  }), `Top 10 re.play-Spiele ${year}`, "Die Beschriftungen verlinken auf die Spieleseiten.")}
<div class="statistics-table-scroll"><table class="statistics-table">
<thead><tr><th scope="col" class="table-number">Rang</th><th scope="col">Spiel</th><th scope="col" class="table-number">Videos</th><th scope="col" class="table-number">Aufrufe</th><th scope="col" class="table-number">Laufzeit</th><th scope="col">Reihe</th></tr></thead><tbody>
${entry.topGames.map((game, rank) => `<tr><td class="table-number">${rank + 1}</td><th scope="row"><a href="${href(game.game.route)}">${escapeHtml(game.game.name)}</a></th><td class="table-number">${numberLabel(game.count)}</td><td class="table-number">${game.views.known ? `${numberLabel(game.views.total)}${game.views.missing ? " (Teilsumme)" : ""}` : "k. A."}</td><td class="table-number">${durationNote(game.seconds, game.unknownDurations)}</td><td>${game.startedInYear ? "Neu in diesem Jahr" : `Seit ${game.firstYear}`}</td></tr>`).join("")}
</tbody></table></div>` : `<p>${year} wurden keine Videos zu Spielen veröffentlicht.</p>`}</section>
${entry.newGames.length ? `<section aria-labelledby="statistik-neue-spiele"><h2 id="statistik-neue-spiele">Neue Spiele in ${year}</h2>
<p>${countLabel(entry.newGames.length, "Spiel hat", "Spiele haben")} ${year} das erste Video erhalten.</p>
<ul>${entry.newGames.map((game) => `<li><a href="${href(game.route)}">${escapeHtml(game.name)}</a></li>`).join("")}</ul></section>` : ""}
<section aria-labelledby="statistik-abschluss"><h2 id="statistik-abschluss">Abschlussgespräche und Fazits</h2>
<p>${countLabel(entry.conclusions.length, "Video wurde", "Videos wurden")} als Abschluss oder Fazit zu einem Spiel erkannt.</p>
${entry.conclusions.length ? `<ul>${entry.conclusions.map((video) => `<li>${videoItem(video)}</li>`).join("")}</ul>` : ""}</section>
${entry.longest.length ? `<section aria-labelledby="statistik-laengste"><h2 id="statistik-laengste">Längste Videos</h2>
<ol>${entry.longest.map((video) => `<li>${videoItem(video)} <span class="meta">${durationLabel(video.durationSeconds)}</span></li>`).join("")}</ol></section>` : ""}
<p class="meta">${previous ? `<a href="${href(previous.route)}">← ${previous.year}</a>` : ""}${previous && next ? " · " : ""}${next ? `<a href="${href(next.route)}">${next.year} →</a>` : ""}</p>`;
}
