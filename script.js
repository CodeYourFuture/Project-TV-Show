import { state } from "./state.js";
import { message, showSelect } from "./dom.js";
import { fetchShows, fetchEpisodes } from "./api.js";
import { renderShows } from "./showsView.js";
import { addEpisodeListeners, displayLoadedEpisodes } from "./episodesView.js";

const showsView = document.getElementById("shows-view");
const episodesView = document.getElementById("episodes-view");
const showTitle = document.getElementById("show-title");
const backLink = document.getElementById("back-to-shows");
const showSearchBox = document.getElementById("show-search");

async function setup() {
  addShowSelectListener();
  addEpisodeListeners(state);
  backLink.addEventListener("click", function (event) {
    event.preventDefault();
    displayShowsView();
  });

  showSearchBox.addEventListener("input", function (event) {
    state.showSearchTerm = event.target.value;
    renderShows(loadEpisodesForShow);
  });

  message.textContent = "Loading shows, Please wait...";

  try {
    const shows = await fetchShows();

    function compareByName(a, b) {
      if (a.name.toUpperCase() < b.name.toUpperCase()) {
        return -1;
      }
      if (a.name.toUpperCase() > b.name.toUpperCase()) {
        return 1;
      }
      return 0;
    }
    shows.sort(compareByName);

    state.allShows = shows;
    renderShows(loadEpisodesForShow);

    message.textContent = "";

    showSelect.innerHTML = "<option value='shows'>Select a show</option>";

    shows.forEach((show) => {
      const option = document.createElement("option");
      option.value = show.id;
      option.textContent = show.name;
      showSelect.append(option);
    });
  } catch {
    message.textContent =
      "Sorry, we couldn't load the shows. Please try again later.";
  }
}

function addShowSelectListener() {
  showSelect.addEventListener("change", handleShowSelect);
}

function handleShowSelect(event) {
  loadEpisodesForShow(event.target.value);
}

async function loadEpisodesForShow(showId) {
  const selectedShow = state.allShows.find(
    (show) => String(show.id) === showId,
  );

  if (!selectedShow) {
    displayShowsView();
    return;
  }

  displayEpisodesView(selectedShow);
  message.textContent = "Loading episodes, Please wait...";

  try {
    state.allEpisodes = await fetchEpisodes(showId);
    displayLoadedEpisodes();
  } catch {
    message.textContent =
      "Sorry, we couldn't load the episodes. Please try again later.";
  }
}

function displayShowsView() {
  showsView.hidden = false;
  episodesView.hidden = true;
}

function displayEpisodesView(show) {
  showsView.hidden = true;
  episodesView.hidden = false;
  showTitle.textContent = show.name;
  showSelect.value = String(show.id);
  window.scrollTo(0, 0);
}

window.onload = setup;
