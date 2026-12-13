const { createEpisodeCard } = require("./createEpisodeCard");

function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  const cardElem = document.getElementById("cards");
  const episodeCards = episodeList.map(createEpisodeCard);
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
  cardElem.append(...episodeCards);
}

window.onload = setup;
