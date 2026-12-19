import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";
import { populateEpisodeSelect, populateShowSelect } from "./select.js";
import { getEpisodes, getShows } from "./api.js";
import { createShowCard } from "./createShowCard.js";
import { filterShows } from "./filterShows.js";

const searchInput = document.getElementById("search-input");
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
  searchInput.disabled = true;
  jumpSelect.disabled = true;

  try {
    allShows = await getShows();
    populateShowSelect(allShows, showSelect);
    renderShows(allShows);

    showSelect.addEventListener("change", handleShowChange);
    showSearchInput.addEventListener("input", handleShowSearch);
    searchInput.addEventListener("input", handleSearch);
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

function handleSearch() {
  const matches = filterEpisodes(allEpisodes, searchInput.value);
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
  if (searchInput.value.trim()) {
    renderEpisodes(allEpisodes);
  }
  searchInput.value = "";

  const target = document.getElementById(`episode-${chosenId}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderEpisodes(episodeList) {
  const cardElem = document.getElementById("cards");
  const episodeCards = episodeList.map(createEpisodeCard);
  cardElem.replaceChildren(...episodeCards);
  episodeCountElement.textContent = `Displaying ${episodeList.length} of ${allEpisodes.length} episodes`;
}

function renderShows(showList) {
  const showElem = document.getElementById("shows");
  const showCards = showList.map((show) => createShowCard(show, loadEpisodes));
  showElem.replaceChildren(...showCards);
  showCountElement.textContent = `Displaying ${showList.length} of ${allShows.length} shows`;
}

async function loadEpisodes(showId) {
  showId = String(showId);
  currentShowId = showId;
  searchInput.value = "";
  searchInput.disabled = true;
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
    searchInput.disabled = false;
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
