function stripTags(html) {
  return html.replace(/<[^>]+>/g, "");
}

function matchesSearchTerm(episode, searchTerm) {
  const episodeName = (episode.name || "").toLowerCase();

  const episodeSummary = stripTags(episode.summary || "").toLowerCase();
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

function matchesShowSearch(show, searchTerm) {
  const showName = (show.name || "").toLowerCase();
  const showSummary = stripTags(show.summary || "").toLowerCase();
  const showGenres = (show.genres || []).join(" ").toLowerCase();

  return (
    showName.includes(searchTerm) ||
    showSummary.includes(searchTerm) ||
    showGenres.includes(searchTerm)
  );
}

export function filterShows(shows, searchTerm) {
  const formattedSearchTerm = searchTerm.trim().toLowerCase();

  return shows.filter((show) => matchesShowSearch(show, formattedSearchTerm));
}
