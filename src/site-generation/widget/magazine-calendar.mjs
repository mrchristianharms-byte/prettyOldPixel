import { escapeHtml } from "../site-html.mjs";

export function hasMagazineCalendar(magazine) {
  return new Set(magazine.videos).size > 30;
}

export function magazineCalendar(magazine, config, yearHref = (year) => `#${year.anchor}`, { mobileNavigation = true } = {}) {
  const cells = new Map();
  for (const issue of magazine.issues.values()) {
    if (issue.year === null || issue.special || !issue.videos.length) continue;
    const month = issue.months[0] ?? (issue.number >= 1 && issue.number <= 12 ? issue.number : null);
    if (month === null) continue;
    const key = `${issue.year}:${month}`;
    if (!cells.has(key)) cells.set(key, []);
    const issueNumber = issue.number === null ? issue.months.join("+") : `#${issue.number}`;
    const videoId = issue.videos[0];
    cells.get(key).push(`<a href="${escapeHtml(`${config.href(issue.route)}#video-${videoId}`)}" aria-label="${escapeHtml(`${magazine.name} ${issue.label}: Video ansehen`)}">${escapeHtml(issueNumber)}</a>`);
  }
  return `<div class="magazine-calendar-scroll"><table class="magazine-calendar">
<caption>Ausgaben nach Jahr und Nummer; Jahreszahlen springen zum jeweiligen Jahrgang.</caption>
<thead><tr><th scope="col">Ausgabe</th>${magazine.years.map((year) => `<th scope="col" class="table-number"><a href="${escapeHtml(yearHref(year))}">${year.year}</a></th>`).join("")}</tr></thead>
<tbody>${Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return `<tr><th scope="row" class="table-number">${month}</th>${magazine.years.map((year) => {
      const links = cells.get(`${year.year}:${month}`) ?? [];
      return `<td class="table-number">${links.join(" · ")}</td>`;
    }).join("")}</tr>`;
  }).join("")}</tbody>
</table></div>${mobileNavigation ? `<nav class="magazine-calendar-mobile" aria-label="Jahrgänge von ${escapeHtml(magazine.name)}"><ul class="year-list">${magazine.years.map((year) => `<li><a href="${escapeHtml(yearHref(year))}">${year.year}</a></li>`).join("")}</ul></nav>` : ""}`;
}
