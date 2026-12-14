import { state } from "./state.js";
import {
  showSearch,
  showSearchCount,
  episodeSearch,
  episodeSearchCount,
} from "./dom.js";
import { makePageForEpisodes } from "./episodes.js";
import { makePageForShows } from "./shows.js";
import { populateEpisodeSelect, populateShowSelect } from "./selects.js";

export function showEpisodes(episodes) {
  state.episodes = episodes;
  episodeSearch.value = "";
  episodeSearchCount.textContent = `Showing ${episodes.length}/${episodes.length} episodes`;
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

export function renderEpisodes() {
  const term = state.searchTerm.toLowerCase();

  const filteredEpisodes = state.episodes.filter(function (episode) {
    const name = (episode.name ?? "").toLowerCase();
    const summary = (episode.summary ?? "").toLowerCase();
    return name.includes(term) || summary.includes(term);
  });

  episodeSearchCount.textContent = `Showing ${filteredEpisodes.length}/${state.episodes.length} episodes`;

  makePageForEpisodes(filteredEpisodes);
  populateEpisodeSelect(filteredEpisodes);
}

export function renderShows() {
  const term = state.searchTerm.toLowerCase();

  const filteredShows = state.shows.filter(function (show) {
    const name = (show.name ?? "").toLowerCase();
    const summary = (show.summary ?? "").toLowerCase();
    const genres = (show.genres.join(" ").toLowerCase());
    return name.includes(term) || summary.includes(term) || genres.includes(term);
  });

  showSearchCount.textContent = `Showing ${filteredShows.length} shows`;

  makePageForShows(filteredShows);
  populateShowSelect(filteredShows);
}
