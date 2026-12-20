function matchesShowSearch(show, searchTerm) {
  const name = (show.name || "").toLowerCase();
  const summary = (show.summary || "").toLowerCase();
  const genres = (show.genres || []).join(" ").toLowerCase();

  return (
    name.includes(searchTerm) ||
    summary.includes(searchTerm) ||
    genres.includes(searchTerm)
  );
}

export function filterShows(shows, searchTerm) {
  const formattedSearchTerm = searchTerm.trim().toLowerCase();

  return shows.filter((show) => matchesShowSearch(show, formattedSearchTerm));
}
