import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";
import { populateEpisodeSelect, populateShowSelect } from "./select.js";
import { getEpisodes, getShows } from "./api.js";
import { createShowCard } from "./createShowCard.js";
import { filterShows } from "./filterShows.js";

const episodeSearchInput = document.getElementById("search-input");
const showSearchInput = document.getElementById("show-search-input");
const jumpSelect = document.getElementById("jump-select");
const showSelect = document.getElementById("show-select");
const episodeCountElement = document.getElementById("episode-count");
const showCountElement = document.getElementById("show-count");
const showView = document.getElementById("show-view");
const episodeView = document.getElementById("episode-view");
const backToShowsButton = document.getElementById("back-to-shows");

let allEpisodes = [];
let currentShowId = null;
let allShows = [];

async function setup() {
  showCountElement.textContent = "Loading shows...";
  showSearchInput.value = "";
  showSelect.disabled = true;
  showSearchInput.disabled = true;
  episodeSearchInput.disabled = true;
  jumpSelect.disabled = true;

  try {
    allShows = await getShows();
    populateShowSelect(allShows, showSelect);
    renderShows(allShows);

    showSelect.addEventListener("change", handleShowChange);
    showSearchInput.addEventListener("input", handleShowSearch);
    episodeSearchInput.addEventListener("input", handleEpisodeSearch);
    jumpSelect.addEventListener("change", handleJump);
    backToShowsButton.addEventListener("click", showShowsView);

    showSelect.disabled = false;
    showSearchInput.disabled = false;
  } catch (error) {
    showCountElement.textContent =
      "Unable to load shows. Please refresh the page to try again.";

    console.error(error);
  }
}

function handleEpisodeSearch() {
  const matches = filterEpisodes(allEpisodes, episodeSearchInput.value);
  renderEpisodes(matches);
  jumpSelect.value = "";
}

function handleShowSearch() {
  const matches = filterShows(allShows, showSearchInput.value);
  renderShows(matches);
}

function handleJump() {
  if (jumpSelect.value === "") return;

  const chosenId = jumpSelect.value;
  if (episodeSearchInput.value.trim()) {
    renderEpisodes(allEpisodes);
  }
  episodeSearchInput.value = "";

  const target = document.getElementById(`episode-${chosenId}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderEpisodes(episodeList) {
  const episodesContainer = document.getElementById("cards");
  const episodeCards = episodeList.map(createEpisodeCard);
  episodesContainer.replaceChildren(...episodeCards);
  episodeCountElement.textContent = `Displaying ${episodeList.length} of ${allEpisodes.length} episodes`;
}

function renderShows(showList) {
  const showsContainer = document.getElementById("shows");
  const showCards = showList.map((show) => createShowCard(show, loadEpisodes));
  showsContainer.replaceChildren(...showCards);
  showCountElement.textContent = `Displaying ${showList.length} of ${allShows.length} shows`;
}

async function loadEpisodes(showId) {
  showId = String(showId);
  currentShowId = showId;
  episodeSearchInput.value = "";
  episodeSearchInput.disabled = true;
  jumpSelect.disabled = true;
  allEpisodes = [];
  renderEpisodes(allEpisodes);
  populateEpisodeSelect(allEpisodes, jumpSelect);
  episodeCountElement.textContent = "Loading episodes...";
  showEpisodeView();
  try {
    const episodes = await getEpisodes(showId);
    if (showId !== currentShowId) return;

    allEpisodes = episodes;
    renderEpisodes(allEpisodes);
    populateEpisodeSelect(allEpisodes, jumpSelect);
    episodeSearchInput.disabled = false;
    jumpSelect.disabled = false;
  } catch (error) {
    if (showId !== currentShowId) return;
    episodeCountElement.textContent =
      "Unable to load episodes. Please refresh the page to try again.";

    console.error(error);
  }
}

function handleShowChange() {
  const showId = showSelect.value;
  loadEpisodes(showId);
}

function showShowsView() {
  showSelect.value = "";
  currentShowId = null;
  episodeView.hidden = true;
  showView.hidden = false;
}

function showEpisodeView() {
  showView.hidden = true;
  episodeView.hidden = false;
}

setup();
