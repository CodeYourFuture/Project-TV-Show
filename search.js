function matchesSearchTerm(episode, searchTerm) {
  const query = searchTerm.trim().toLowerCase();
  const episodeName = (episode.name || "").toLowerCase();
  const episodeSummary = episode.summary.toLowerCase();

  return episodeName.includes(query) || episodeSummary.includes(query);
}

export function filterEpisodes(episodes, searchTerm) {
  return episodes.filter((episode) => matchesSearchTerm(episode, searchTerm));
}
