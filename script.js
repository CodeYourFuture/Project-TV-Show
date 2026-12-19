import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";
import { populateEpisodeSelect, populateShowSelect } from "./select.js";
import { getEpisodes, getShows } from "./api.js";
import { createShowCard } from "./createShowCard.js";

const searchInput = document.getElementById("search-input");
const jumpSelect = document.getElementById("jump-select");
const showSelect = document.getElementById("show-select");
const episodeCountElement = document.getElementById("episode-count");
const showCountElement = document.getElementById("show-count");

let allEpisodes = [];
let currentShowId = null;

async function setup() {
  showCountElement.textContent = "Loading shows...";
  showSelect.disabled = true;
  searchInput.disabled = true;
  jumpSelect.disabled = true;

  try {
    const shows = await getShows();
    populateShowSelect(shows, showSelect);
    renderShows(shows)

    showSelect.addEventListener("change", handleShowChange);
    searchInput.addEventListener("input", handleSearch);
    jumpSelect.addEventListener("change", handleJump);

    showSelect.disabled = false;
    episodeCountElement.textContent = "Pick a show to see its episodes.";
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
  const showCards = showList.map(createShowCard);
  showElem.replaceChildren(...showCards);
  showCountElement.textContent = `Displaying ${showList.length} shows`;
}

async function loadEpisodes(showId) {
  currentShowId = showId;
  searchInput.value = "";
  searchInput.disabled = true;
  jumpSelect.disabled = true;
  allEpisodes = [];
  renderEpisodes(allEpisodes);
  populateEpisodeSelect(allEpisodes, jumpSelect);
  episodeCountElement.textContent = "Loading episodes...";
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

setup();
