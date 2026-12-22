export function dateLabel(iso, withTime = true) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(iso));
}

export function durationLabel(seconds) {
  if (seconds === null) return "";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours ? `${hours}:` : ""}${hours ? String(minutes).padStart(2, "0") : minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export function videoDate(video) {
  return video.publishedAt
    ? `<time datetime="${video.publishedAt}">${dateLabel(video.publishedAt)}</time>`
    : "Veröffentlichungsdatum unbekannt";
}

export function numberLabel(value) {
  return new Intl.NumberFormat("de-DE").format(value);
}

export function countLabel(count, singular, plural) {
  return `${numberLabel(count)} ${count === 1 ? singular : plural}`;
}

// Gesamtlaufzeit: erst summieren, dann auf volle Minuten runden (ab 30 Sekunden aufwärts).
export function totalDurationLabel(seconds) {
  const minutes = Math.round(seconds / 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")} h`;
}
