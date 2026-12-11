import { state } from "./state.js";
import { showSearch, showSearchCount, episodeSearch, episodeSearchCount } from "./dom.js";
import { makePageForEpisodes } from "./episodes.js";
import { makePageForShows } from "./shows.js";
import { populateEpisodeSelect, populateShowSelect } from "./selects.js";

export function showEpisodes(episodes) {
  state.episodes = episodes;
  state.searchTerm = "";
  episodeSearch.value = "";
  episodeSearchCount.textContent = `Showing ${episodes.length}/${episodes.length}`;
  populateEpisodeSelect(state.episodes);
  makePageForEpisodes(state.episodes);
}

export function showShows(shows) {
  state.searchTerm = "";
  showSearch.value = "";
  showSearchCount.textContent = `Showing ${shows.length} shows`;
  populateShowSelect(shows);
  makePageForShows(shows);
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
  populateEpisodeSelect(filteredEpisodes);
}
