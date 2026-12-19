export function filterShows(shows, term) {
  const query = term.trim().toLowerCase();
  return shows.filter(
    (show) =>
      (show.name || "").toLowerCase().includes(query) ||
      (show.summary || "").toLowerCase().includes(query) ||
      (show.genres || []).some((genre) => genre.toLowerCase().includes(query)),
  );
}
