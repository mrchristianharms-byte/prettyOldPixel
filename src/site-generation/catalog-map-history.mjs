import { gameFacets } from "./catalog-map-facets.mjs";

export function mapHash(route) {
  if (!route) return "";
  const params = new URLSearchParams([["karte", route.hub]]);
  for (const step of route.steps) {
    if (step.group) params.append("gruppe", step.group);
    else if (step.magazine) params.append("zeitschrift", step.magazine);
    else if (step.game) params.append("spiel", step.game);
    else {
      params.append("merkmal", step.field);
      params.append("wert", step.value);
    }
  }
  return `#${params}`;
}

export function parseMapHash(hash, data) {
  const entries = [...new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash)];
  if (entries[0]?.[0] !== "karte") return null;
  const hub = data.hubs.find((entry) => entry.id === entries[0][1]);
  const invalid = { error: "Diese Kartenadresse ist ungültig oder nicht mehr verfügbar." };
  if (!hub) return invalid;
  if (entries[1]?.[0] === "gruppe") {
    const group = hub.groups?.find((entry) => entry.id === entries[1][1]);
    return group && entries.length === 2 ? { hub, steps: [{ group }] } : invalid;
  }
  if (entries[1]?.[0] === "zeitschrift") {
    const magazine = hub.id === "zeitschriften" && data.magazines.find((entry) => entry.id === entries[1][1]);
    return magazine && entries.length === 2 ? { hub, steps: [{ magazine }] } : invalid;
  }
  let available = new Set(data.games.flatMap((game, index) => game.hubs.includes(hub.id) ? [index] : []));
  const steps = [];
  let offset = 1;
  while (offset < entries.length) {
    const [key, id] = entries[offset++];
    const index = data.games.findIndex((game) => game.id === id);
    if (key !== "spiel" || !available.has(index)) return invalid;
    steps.push({ game: id, index });
    if (offset === entries.length) break;
    const field = entries[offset++];
    const value = entries[offset++];
    if (field?.[0] !== "merkmal" || value?.[0] !== "wert") return invalid;
    const fieldIndex = data.facetFields.indexOf(field[1]);
    const facet = gameFacets(data, index).find((entry) => entry.field === fieldIndex && entry.text === value[1]);
    if (!facet?.matches.length) return invalid;
    steps.push({ field: field[1], value: value[1], facet });
    available = new Set([index, ...facet.matches]);
  }
  return { hub, steps };
}
