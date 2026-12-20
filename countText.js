export function getEpisodeCountText(
  total,
  matchCount,
  searchTerm,
  selectedCount,
) {
  if (selectedCount !== undefined) {
    return `Showing ${selectedCount} of ${total} episodes`; // state 3
  }
  if (searchTerm.trim() === "") {
    return `All episodes (${total})`; // state 1
  }
  return `Matching episodes (${matchCount})`; // state 2
}

export function getShowCountText(total, matchCount, searchTerm) {
  if (searchTerm.trim() === "") {
    return `All shows (${total})`;
  }

  return `Matching shows (${matchCount})`;
}
