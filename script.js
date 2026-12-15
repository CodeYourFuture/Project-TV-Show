import { createEpisodeCard } from "./createEpisodeCard.js";
import { filterEpisodes } from "./filterEpisodes.js";

const searchInput = document.getElementById("search-input");
let allEpisodes = [];

function setup() {
  allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
  searchInput.addEventListener("input", handleSearch);
}

function handleSearch() {
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  makePageForEpisodes(matches);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  const cardElem = document.getElementById("cards");
  cardElem.innerHTML = "";
  const episodeCards = episodeList.map(createEpisodeCard);
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
  cardElem.append(...episodeCards);
}

window.onload = setup;
