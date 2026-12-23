const labels = { developer: "Entwickler", publisher: "Publisher", genre: "Genre", platform: "Plattform", year: "Jahr" };

export function gameFacets(data, index) {
  const game = data.games[index];
  const result = [];
  for (const [fieldIndex, field] of data.facetFields.entries()) {
    const values = field === "year" ? (game.year === null ? [] : [String(game.year)]) : game[field];
    for (const value of new Set(values)) {
      const valueIndex = data.facetValues[field].indexOf(value);
      const matches = data.edges.filter((edge) => (edge.s === index || edge.t === index)
        && edge.facet.some(([type, entry]) => type === fieldIndex && entry === valueIndex))
        .map((edge) => edge.s === index ? edge.t : edge.s);
      result.push({
        field: fieldIndex, value: valueIndex, origin: index, text: value,
        label: `${labels[field]}: ${value} (${matches.length + 1})`, matches,
      });
    }
  }
  return result;
}
