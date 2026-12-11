import { episodeSearch, episodeSelect, showSelect, loadingMsg } from "./dom.js";
import { state, episodeCache } from "./state.js";
import { fetchData, SHOWS_URL, episodesUrl } from "./api.js";
//import { populateShowSelect } from "./selects.js";
import { showEpisodes, showShows, render } from "./render.js";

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
    //populateShowSelect(shows);
    //console.log(shows);
    state.shows = shows;
    showShows(state.shows);
    //console.log(state.shows);
    //showSelect.value = "82";
  });

  //loadEpisodes("82");

  showSelect.addEventListener("change", function () {
    loadEpisodes(showSelect.value);
  });

  episodeSearch.addEventListener("input", function () {
    state.searchTerm = episodeSearch.value;
    render();
  });

  episodeSelect.addEventListener("change", function () {
    const selectedId = episodeSelect.value;

    state.searchTerm = "";
    episodeSearch.value = "";
    render();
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
