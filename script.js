import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";

const searchInput = document.getElementById("search-input");
const jumpSelect = document.getElementById("jump-select");
let allEpisodes = [];

function setup() {
  allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
  searchInput.addEventListener("input", handleSearch);
  populateSelect(allEpisodes);
  searchInput.addEventListener("input", handleSearch);
  jumpSelect.addEventListener("change", handleJump);
}

function handleSearch() {
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  makePageForEpisodes(matches);
  jumpSelect.value = "";
}

function handleJump() {
  if (jumpSelect.value === "") return;

  const chosenId = jumpSelect.value; // save it first
  searchInput.value = "";
  makePageForEpisodes(allEpisodes);
  jumpSelect.value = chosenId; // keep the selection visible

  const target = document.getElementById(`episode-${chosenId}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  const cardElem = document.getElementById("cards");
  cardElem.innerHTML = "";
  const episodeCards = episodeList.map(createEpisodeCard);
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
  cardElem.append(...episodeCards);
}

function populateSelect(episodeList) {
  jumpSelect.innerHTML = "";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Jump to...";
  jumpSelect.appendChild(placeholder);

  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")} - ${episode.name}`;
    jumpSelect.appendChild(option);
  }
}

window.onload = setup;
