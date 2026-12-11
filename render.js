import { state } from "./state.js";
import { episodeSearch, episodeSearchCount } from "./dom.js";
import { makePageForEpisodes } from "./episodes.js";
import { populateSelect } from "./selects.js";

export function showEpisodes(episodes) {
  state.episodes = episodes;
  state.searchTerm = "";
  episodeSearch.value = "";
  episodeSearchCount.textContent = `Showing ${episodes.length}/${episodes.length}`;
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

  episodeSearchCount.textContent = `Showing ${filteredEpisodes.length}/${state.episodes.length}`;

  makePageForEpisodes(filteredEpisodes);
  populateSelect(filteredEpisodes);
}
