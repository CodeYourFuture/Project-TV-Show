import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";
import { populateSelect, populateShowSelect } from "./select.js";
import { getAllEpisodes, getShows } from "./episodes.js";

const searchInput = document.getElementById("search-input");
const jumpSelect = document.getElementById("jump-select");
const showSelect = document.getElementById("show-select");
let allEpisodes = [];
let shows = [];
let currentShowId = null;

async function setup() {
  const episodeCountElement = document.getElementById("episode-count");

  episodeCountElement.textContent = "Loading shows...";
  showSelect.disabled = true;
  searchInput.disabled = true;
  jumpSelect.disabled = true;

  try {
    shows = await getShows();
    populateShowSelect(shows, showSelect);

    showSelect.addEventListener("change", handleShowChange);
    searchInput.addEventListener("input", handleSearch);
    jumpSelect.addEventListener("change", handleJump);

    showSelect.disabled = false;
    episodeCountElement.textContent = "Pick a show to see its episodes.";
  } catch (error) {
    episodeCountElement.textContent =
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
  searchInput.value = "";
  renderEpisodes(allEpisodes);
  jumpSelect.value = chosenId;

  const target = document.getElementById(`episode-${chosenId}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderEpisodes(episodeList) {
  const numOfEpisodesElem = document.getElementById("episode-count");
  const cardElem = document.getElementById("cards");
  const episodeCards = episodeList.map(createEpisodeCard);
  cardElem.replaceChildren(...episodeCards);
  numOfEpisodesElem.textContent = `Got ${episodeList.length} episode(s)`;
}

async function handleShowChange() {
  const showId = showSelect.value;
  currentShowId = showId;
  const episodeCountElement = document.getElementById("episode-count");

  searchInput.value = "";
  searchInput.disabled = true;
  jumpSelect.disabled = true;
  allEpisodes = [];
  renderEpisodes(allEpisodes);
  populateSelect(allEpisodes, jumpSelect);
  episodeCountElement.textContent = "Loading episodes...";

  try {
    const episodes = await getAllEpisodes(showId);
    if (showId !== currentShowId) return;

    allEpisodes = episodes;
    renderEpisodes(allEpisodes);
    populateSelect(allEpisodes, jumpSelect);

    searchInput.disabled = false;
    jumpSelect.disabled = false;
  } catch (error) {
    if (showId !== currentShowId) return;
    episodeCountElement.textContent =
      "Unable to load episodes. Please refresh the page to try again.";

    console.error(error);
  }
}

window.onload = setup;
