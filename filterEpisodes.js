export function filterEpisodes(episodes, term) {
  const query = term.trim().toLowerCase();
  return episodes.filter(
    (episode) =>
      (episode.name || "").toLowerCase().includes(query) ||
      (episode.summary || "").toLowerCase().includes(query),
  );
}
