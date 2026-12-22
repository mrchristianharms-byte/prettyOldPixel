const TOP_GAMES = 10;
const LONGEST_VIDEOS = 5;
const berlinParts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "numeric" });

function berlinYearMonth(iso) {
  const parts = Object.fromEntries(berlinParts.formatToParts(new Date(iso)).map(({ type, value }) => [type, Number(value)]));
  return { year: parts.year, month: parts.month };
}

const sum = (videos) => videos.reduce((total, video) => total + (video.durationSeconds ?? 0), 0);
const unknownDurations = (videos) => videos.filter((video) => video.durationSeconds === null).length;
const byGermanName = (a, b) => a.localeCompare(b, "de");

function viewStatistics(videos) {
  const known = videos.filter((video) => video.viewCount != null);
  const total = known.reduce((sum, video) => sum + video.viewCount, 0);
  if (!Number.isSafeInteger(total)) throw new Error("Die Summe der Aufrufzahlen ist zu groß.");
  const dates = known.map((video) => video.viewCountFetchedAt).filter(Boolean).sort();
  return {
    total, known: known.length, missing: videos.length - known.length,
    oldest: dates[0] ?? null, newest: dates.at(-1) ?? null,
    unknownDates: known.length - dates.length,
  };
}

function categoryDefinitions(model) {
  const navigationName = (route, fallback) => model.navigation.find((entry) => entry.route === route)?.name ?? fallback;
  return [
    ...(model.games.length ? [{ id: "spiele", name: navigationName("spiele/", "re.play"), route: "spiele/" }] : []),
    ...(model.magazines.length || model.unresolvedMagazines.length
      ? [{ id: "blaetterabend", name: navigationName("zeitschriften/", "Blätterabend"), route: "zeitschriften/" }] : []),
    ...model.sections.map((section) => ({ id: section.id, name: section.navigationName ?? section.name, route: section.route })),
  ];
}

// Jedes Video zählt genau einmal: Bereiche vor Blätterabend vor Spielen.
function primaryCategory(video) {
  return video.sections[0]?.id ?? (video.blaetterabend ? "blaetterabend" : video.games.length ? "spiele" : "ohne-kategorie");
}

function categoryEntries(videos, definitions) {
  return definitions.map((definition) => {
    const members = videos.filter((video) => primaryCategory(video) === definition.id);
    return { ...definition, count: members.length, seconds: sum(members), unknownDurations: unknownDurations(members) };
  });
}

export function yearStatistics(model) {
  const dated = model.videos.filter((video) => video.publishedAt)
    .map((video) => ({ video, ...berlinYearMonth(video.publishedAt) }));
  const known = categoryDefinitions(model);
  const definitions = dated.some(({ video }) => !known.some(({ id }) => id === primaryCategory(video)))
    ? [...known, { id: "ohne-kategorie", name: "Ohne Kategorie", route: null }] : known;
  const gameById = new Map(model.games.map((game) => [game.id, game]));
  const conclusionVideoIds = new Set(model.games.flatMap((game) => game.series.entries
    .filter((entry) => entry.phase.id === "conclusion").map((entry) => entry.videoId)));
  const firstGameYear = new Map();
  for (const { video, year } of dated) {
    for (const { id } of video.games) {
      if (!firstGameYear.has(id) || year < firstGameYear.get(id)) firstGameYear.set(id, year);
    }
  }
  const years = [...new Set(dated.map(({ year }) => year))].sort((a, b) => a - b).map((year) => {
    const entries = dated.filter((entry) => entry.year === year);
    const videos = entries.map(({ video }) => video);
    const groups = new Map();
    for (const video of videos) {
      for (const { id } of video.games) {
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id).push(video);
      }
    }
    const games = [...groups].map(([id, gameVideos]) => ({
      game: gameById.get(id),
      count: gameVideos.length, seconds: sum(gameVideos), unknownDurations: unknownDurations(gameVideos),
      views: viewStatistics(gameVideos),
      startedInYear: firstGameYear.get(id) === year, firstYear: firstGameYear.get(id),
    })).filter((entry) => entry.game)
      .sort((a, b) => b.count - a.count || b.seconds - a.seconds || byGermanName(a.game.name, b.game.name));
    const timed = videos.filter((video) => video.durationSeconds !== null);
    return {
      year, videos: videos.length, seconds: sum(videos), unknownDurations: unknownDurations(videos),
      views: viewStatistics(videos),
      averageSeconds: timed.length ? Math.round(sum(timed) / timed.length) : null,
      categories: categoryEntries(videos, definitions),
      months: Array.from({ length: 12 }, (_, index) => {
        const members = entries.filter(({ month }) => month === index + 1).map(({ video }) => video);
        return { month: index + 1, count: members.length, seconds: sum(members), views: viewStatistics(members) };
      }),
      topGames: games.slice(0, TOP_GAMES),
      activeGames: games.length,
      conclusions: videos.filter((video) => conclusionVideoIds.has(video.id)),
      newGames: games.filter((entry) => entry.startedInYear).map((entry) => entry.game).sort((a, b) => byGermanName(a.name, b.name)),
      longest: [...timed].sort((a, b) => b.durationSeconds - a.durationSeconds || a.id.localeCompare(b.id, "en")).slice(0, LONGEST_VIDEOS),
      route: `statistik/${year}/`, videoIds: videos.map((video) => video.id),
    };
  });
  const allVideos = dated.map(({ video }) => video);
  return {
    years, videos: allVideos.length, seconds: sum(allVideos), unknownDurations: unknownDurations(allVideos),
    views: viewStatistics(allVideos),
    undated: model.videos.length - allVideos.length,
    categories: categoryEntries(allVideos, definitions),
  };
}
