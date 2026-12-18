import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";
import { populateSelect } from "./select.js";
import { getAllEpisodes } from "./episodes.js";

const searchInput = document.getElementById("search-input");
const jumpSelect = document.getElementById("jump-select");
let allEpisodes = [];

async function setup() {
  const episodeCountElement = document.getElementById("episode-count");

  episodeCountElement.textContent = "Loading episodes...";
  searchInput.disabled = true;
  jumpSelect.disabled = true;

  try {
    allEpisodes = await getAllEpisodes(82);

    renderEpisodes(allEpisodes);
    populateSelect(allEpisodes, jumpSelect);

    searchInput.addEventListener("input", handleSearch);
    jumpSelect.addEventListener("change", handleJump);

    searchInput.disabled = false;
    jumpSelect.disabled = false;
  } catch (error) {
    episodeCountElement.textContent =
      "Unable to load episodes. Please refresh the page to try again.";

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

  const chosenId = jumpSelect.value; // save it first
  searchInput.value = "";
  renderEpisodes(allEpisodes);
  jumpSelect.value = chosenId; // keep the selection visible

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

window.onload = setup;
