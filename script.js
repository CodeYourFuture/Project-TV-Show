import { createEpisodeCard } from "./episodeCard.js"
const episodesContainer = document.getElementById("episodes-container");

function renderEpisodes(episodes) {
  episodesContainer.textContent = `Got ${episodes.length} episode(s)`;
  for (const episode of episodes) {
    episodesContainer.appendChild(createEpisodeCard(episode));
  }
}

function setup() {
  const episodes = getAllEpisodes();
  renderEpisodes(episodes);
}

window.onload = setup;
