export function targetCount(item, data) {
  if (item.group) return item.group.members.length;
  if (item.magazine) return item.magazine.calendar ? item.magazine.issues : item.magazine.items.length;
  if (item.hub) {
    if (item.hub.id === "zeitschriften") return data.magazines.length;
    const games = data.games.filter((game) => game.hubs.includes(item.hub.id)).length;
    return item.hub.groups?.length || item.hub.contents?.length || games || 0;
  }
  if (item.game) {
    return 1 + data.facetFields.reduce((count, field) => count + (field === "year"
      ? Number(item.game.year !== null) : new Set(item.game[field]).size), 0);
  }
  if (item.facet) return item.facet.matches.length ? item.facet.matches.length + 2 : 0;
  return 0;
}

export function nodeRadius(item, data) {
  const count = item.sizeByVideos ? item.game.videoCount : targetCount(item, data);
  return 6 + 1.4 * Math.sqrt(count);
}

export function nodeScale(viewport, visibleCount, largestRadius) {
  const side = Math.min(viewport.width, viewport.height);
  return Math.min(2.5, side / 500 * Math.sqrt(24 / Math.max(visibleCount, 1)), side * .065 / largestRadius);
}

export function layoutNodes(items, center, kind, viewport = { width: 900, height: 500 }) {
  if (kind === "facets" || kind === "related" || kind === "magazine") {
    if (items.length) items[0].position = [center[0], center[1], 0];
    let rings = 0;
    while (3 * rings * (rings + 1) < items.length - 1) rings++;
    const outerX = viewport.width * 1.5;
    const outerY = viewport.height * 1.5;
    const innerX = Math.min(.85, Math.max(.3, 115 / Math.max(1, viewport.width / 2 - 25)));
    const innerY = Math.min(.85, Math.max(.3, 75 / Math.max(1, viewport.height / 2 - 25)));
    let index = 1;
    let ring = 1;
    while (index < items.length) {
      const count = Math.min(ring * 6, items.length - index);
      const fraction = rings === 1 ? 1 : (ring - 1) / (rings - 1);
      const radiusX = outerX * (innerX + (1 - innerX) * fraction);
      const radiusY = outerY * (innerY + (1 - innerY) * fraction);
      for (let i = 0; i < count; i++, index++) {
        const angle = 2 * Math.PI * (i / count + (ring % 2) / (2 * count));
        items[index].position = [center[0] + radiusX * Math.cos(angle), center[1] + radiusY * Math.sin(angle), 0];
      }
      ring++;
    }
    return { width: viewport.width * 3.4, height: viewport.height * 3.4 };
  }
  const aspect = Math.max(viewport.width, 1) / Math.max(viewport.height, 1);
  const radius = Math.sqrt(items.length) * 110;
  const radiusX = radius * Math.sqrt(aspect);
  const radiusY = radius / Math.sqrt(aspect);
  items.forEach((item, index) => {
    // Goldener Winkel und Wurzelradius verteilen die Knoten ohne sichtbares Gitter.
    const fraction = Math.sqrt((index + .5) / items.length);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    item.position = [
      center[0] + radiusX * fraction * Math.cos(angle),
      center[1] + radiusY * fraction * Math.sin(angle),
      0,
    ];
  });
  return { width: radiusX * 2 + 240, height: radiusY * 2 + 160 };
}
