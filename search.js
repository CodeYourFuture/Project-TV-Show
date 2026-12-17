function matchesSearchTerm(episode, searchTerm) {
  const episodeName = (episode.name || "").toLowerCase();

  const episodeSummary = (episode.summary || "").toLowerCase();
  return (
    episodeName.includes(searchTerm) || episodeSummary.includes(searchTerm)
  );
}

export function filterEpisodes(episodes, searchTerm) {
  const formattedSearchTerm = searchTerm.trim().toLowerCase();
  return episodes.filter((episode) =>
    matchesSearchTerm(episode, formattedSearchTerm),
  );
}
