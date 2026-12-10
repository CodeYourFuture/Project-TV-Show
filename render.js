import { state } from "./state.js";
import { searchBox, searchCount } from "./dom.js";
import { makePageForEpisodes } from "./episodes.js";
import { populateSelect } from "./selects.js";

export function showEpisodes(episodes) {
  state.episodes = episodes;
  state.searchTerm = "";
  searchBox.value = "";
  searchCount.textContent = `Showing ${episodes.length}/${episodes.length}`;
  populateSelect(state.episodes);
  makePageForEpisodes(state.episodes);
}

export function render() {
  const term = state.searchTerm.toLowerCase();

  const filteredEpisodes = state.episodes.filter(function (episode) {
    const name = (episode.name ?? "").toLowerCase();
    const summary = (episode.summary ?? "").toLowerCase();
    return name.includes(term) || summary.includes(term);
  });

  /*
  if (state.searchTerm.trim() === "") {
    searchCount.textContent = `Showing ${filteredEpisodes.length}/${state.episodes.length}`;
  } else {
    searchCount.textContent = `Showing ${filteredEpisodes.length}/${state.episodes.length}`;
  }
    */

  searchCount.textContent = `Showing ${filteredEpisodes.length}/${state.episodes.length}`;

  makePageForEpisodes(filteredEpisodes);
  populateSelect(filteredEpisodes);
}
