import {
  showSearch,
  showSearchCount,
  showSelect,
  episodeSearch,
  episodeSearchCount,
  episodeSelect,
  backToShowsBtn,
  loadingMsg,
  container,
  title,
  showSelectLabel,
  episodeSelectLabel,
} from "./dom.js";
import { state, episodeCache } from "./state.js";
import { fetchData, SHOWS_URL, episodesUrl } from "./api.js";
import {
  showEpisodes,
  showShows,
  renderEpisodes,
  renderShows,
} from "./render.js";

const render = 8;

function loadEpisodes(showId) {
  window.scrollTo({ top: 0, behavior: "smooth" });
  title.innerText =
    state.shows[state.shows.findIndex((show) => show.id === showId)].name;
  title.hidden = false;
  showSearch.hidden = true;
  showSearchCount.hidden = true;
  showSelect.hidden = true;
  showSelectLabel.hidden = true;
  backToShowsBtn.hidden = false;
  episodeSearch.hidden = false;
  episodeSearchCount.hidden = false;
  episodeSelect.hidden = false;
  episodeSelectLabel.hidden = false;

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
}

function setup() {
  fetchData(SHOWS_URL).then((shows) => {
    shows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
    state.shows = shows;
    showShows(state.shows);
    container.addEventListener("click", function (e) {
      const showId = Number(e.target.parentElement.id);
      if (typeof showId === "number" && showId > 0) {
        loadEpisodes(showId);
      }
    });
  });

  showSearch.addEventListener("input", function () {
    state.searchTerm = showSearch.value;
    renderShows();
  });

  showSelect.addEventListener("change", function () {
    const target = document.getElementById(showSelect.value);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });

  episodeSearch.addEventListener("input", function () {
    state.searchTerm = episodeSearch.value;
    renderEpisodes();
  });

  episodeSelect.addEventListener("change", function () {
    const selectedId = episodeSelect.value;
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

  backToShowsBtn.addEventListener("click", function () {
    state.searchTerm = showSearch.value;
    title.hidden = true;
    showSearch.hidden = false;
    showSearchCount.hidden = false;
    showSelect.hidden = false;
    showSelectLabel.hidden = false;
    backToShowsBtn.hidden = true;
    episodeSearch.hidden = true;
    episodeSearchCount.hidden = true;
    episodeSelect.hidden = true;
    episodeSelectLabel.hidden = true;
    renderShows();
  });
}

window.onload = setup;
