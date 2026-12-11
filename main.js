import { showSearch, showSelect, episodeSearch, episodeSelect, loadingMsg } from "./dom.js";
import { state, episodeCache } from "./state.js";
import { fetchData, SHOWS_URL, episodesUrl } from "./api.js";
import { showEpisodes, showShows, renderEpisodes, renderShows } from "./render.js";

const render = 8;

function loadEpisodes(showId) {
  if (episodeCache[showId]) {
    showEpisodes(episodeCache[showId]);
    return;
  }

  loadingMsg.removeAttribute("hidden");

  fetchData(episodesUrl(showId)).then((episodes) => {
    if (episodes.length > 0) {
      episodeCache[showId] = episodes;
    }
    showEpisodes(episodes);
  });
};

function setup() {
  fetchData(SHOWS_URL).then((shows) => {
    shows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
    state.shows = shows;
    showShows(state.shows);
  });

  showSearch.addEventListener("input", function () {
    state.searchTerm = showSearch.value;
    episodeSearch.value = "";
    renderShows();
  });

  showSelect.addEventListener("change", function () {
    loadEpisodes(showSelect.value);
  });

  episodeSearch.addEventListener("input", function () {
    state.searchTerm = episodeSearch.value;
    renderEpisodes();
  });

  episodeSelect.addEventListener("change", function () {
    const selectedId = episodeSelect.value;

    state.searchTerm = "";
    episodeSearch.value = "";
    //render();
    episodeSelect.value = selectedId;

    if (selectedId === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = document.getElementById(`episode-${selectedId}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
}

window.onload = setup;
