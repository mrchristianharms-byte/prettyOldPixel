import { gameMetadataValues } from "./game-filters.mjs";
import { sonstigesTags } from "../data/data-sonstiges-tags.mjs";

const colors = {
  "spiele/": "#fbbf24",
  "zeitschriften/": "#f472b6",
  "reconsider/": "#a78bfa",
  "hardware/": "#38bdf8",
  "retrospektiven/": "#4ade80",
  "interviews/": "#fb923c",
  "sonstiges/": "#cbd5e1",
};

const fields = ["developer", "publisher", "genre", "platform", "year"];
const tagsById = new Map(sonstigesTags.map(({ id, label }) => [id, { id, label }]));

export function catalogMapData(model, href, videoHref) {
  const sections = new Map(model.sections.map((section) => [section.route, section]));
  const hubs = model.navigation.filter(({ route }) => route !== "news/").map(({ route, name }, index, all) => {
    const section = sections.get(route);
    const angle = 2 * Math.PI * index / all.length;
    return {
      id: route.slice(0, -1), label: name, color: colors[route] ?? "#cbd5e1", url: href(route),
      count: route === "spiele/" ? model.games.length
        : route === "zeitschriften/" ? model.magazines.length : section.entries.length,
      countLabel: route === "spiele/" ? "Spiele" : route === "zeitschriften/" ? "Zeitschriften" : "Videos",
      position: [Math.round(320 * Math.cos(angle)), Math.round(220 * Math.sin(angle)), 0],
    };
  });
  const games = model.games.map((game) => {
    const sectionsForGame = new Set(game.videos.flatMap((id) => model.videoById.get(id).sections.map((entry) => entry.id)));
    const hubsForGame = hubs.filter((hub) => hub.id === "spiele" || sectionsForGame.has(hub.id)
      || (hub.id === "zeitschriften" && game.videos.some((id) => model.videoById.get(id).blaetterabend)));
    return {
      id: game.id, title: game.name, year: game.releaseYear, videoCount: game.videos.length,
      genre: gameMetadataValues(game, "genre"), platform: game.platforms.length ? game.platforms : gameMetadataValues(game, "platform"),
      developer: gameMetadataValues(game, "developer"), publisher: gameMetadataValues(game, "publisher"),
      hubs: hubsForGame.map((hub) => hub.id), videoUrl: href(game.route),
    };
  });
  for (const hub of hubs) {
    if (hub.id === "zeitschriften") continue;
    const members = games.filter((game) => game.hubs.includes(hub.id));
    if (members.length && hub.id !== "interviews") continue;
    const contents = sections.get(`${hub.id}/`).entries.map(({ videoId }) => {
      const video = model.videoById.get(videoId);
      return { title: video.title, url: videoHref(video) };
    });
    hub.contents = contents.map(({ title, url }) => [title, url]);
    if (hub.id === "sonstiges") {
      const groups = new Map();
      const tags = sections.get("sonstiges/").entries.map(({ videoId }) => {
        const videoTags = model.videoById.get(videoId).tags ?? [];
        if (videoTags.length > 1) throw new Error(`${videoId}: Sonstiges erwartet höchstens ein Tag.`);
        const tag = videoTags.length ? tagsById.get(videoTags[0]) : { id: "ungeordnet", label: "Noch nicht eingeordnet" };
        if (!tag) throw new Error(`${videoId}: Unbekanntes Sonstiges-Tag ${videoTags[0]}.`);
        groups.set(tag.id, tag);
        return tag.id;
      });
      hub.groups = [...groups.values()].sort((a, b) => a.label.localeCompare(b.label, "de"));
      if (hub.groups.length > 10) throw new Error("Sonstiges: Mehr als zehn Kartengruppen.");
      const groupIndexes = new Map(hub.groups.map((group, index) => [group.id, index]));
      // Jede Ziffer verweist auf eine Gruppe und steht an der Position des Videos in contents.
      hub.groupMembership = tags.map((id) => groupIndexes.get(id)).join("");
    }
  }
  const facetValues = Object.fromEntries(fields.map((field) => [field, []]));
  const pairs = new Map();
  for (const [fieldIndex, field] of fields.entries()) {
    const groups = new Map();
    games.forEach((game, index) => {
      const values = field === "year" ? (game.year === null ? [] : [String(game.year)]) : game[field];
      for (const value of values) {
        if (!groups.has(value)) groups.set(value, []);
        groups.get(value).push(index);
      }
    });
    for (const [value, members] of groups) {
      const valueIndex = facetValues[field].push(value) - 1;
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) {
          const s = members[i];
          const t = members[j];
          const key = `${s}:${t}`;
          if (!pairs.has(key)) pairs.set(key, { s, t, facet: [] });
          // Indizes statt wiederholter Facettentexte halten das eingebettete JSON kompakt.
          pairs.get(key).facet.push([fieldIndex, valueIndex]);
        }
      }
    }
  }
  const magazines = model.magazines.map((magazine) => ({
    id: magazine.id, title: magazine.name, url: href(magazine.route),
    years: magazine.years.map((entry) => entry.year),
    issues: magazine.issues instanceof Map ? magazine.issues.size : magazine.issues.length,
    items: [
      ...[...magazine.issues.values()].map((issue) => {
        if (!issue.route.startsWith(magazine.route)) throw new Error(`${magazine.name}: Ausgabe liegt außerhalb der Zeitschriftenroute.`);
        // Das dritte Tupelfeld markiert den Pfad relativ zur Zeitschriften-URL.
        return [issue.label, issue.route.slice(magazine.route.length), true];
      }),
      ...magazine.entries.filter(({ mention }) => !mention.issue?.id).map(({ videoId, mention }) => {
        const video = model.videoById.get(videoId);
        return [`${mention.issue?.label ?? "Heftausgabe unbekannt"} – ${video.title}`, videoHref(video)];
      }),
    ],
  }));
  return { hubs, games, magazines, facetFields: fields, facetValues, edges: [...pairs.values()] };
}
