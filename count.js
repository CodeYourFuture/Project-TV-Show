export function getCountText(total, matchCount, searchTerm, selectedCount) {
  if (selectedCount !== undefined) {
    return `Showing ${selectedCount} of ${total} episodes`; // state 3
  }
  if (searchTerm.trim() === "") {
    return `All episodes (${total})`; // state 1
  }
  return `Matching episodes (${matchCount})`; // state 2
}
