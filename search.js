function matchesSearchTerm(episode, searchTerm) {
  const episodeName = episode.name.toLowerCase();
  const episodeSummary = episode.summary.toLowerCase();

  return (
    episodeName.includes(searchTerm) || episodeSummary.includes(searchTerm)
  );
}

export function filterEpisodes(episodes, searchTerm) {
  const lowerCaseSearchTerm = searchTerm.toLowerCase();
  const filteredEpisodes = episodes.filter((episode) => {
    return matchesSearchTerm(episode, lowerCaseSearchTerm);
  });

  return filteredEpisodes;
}
