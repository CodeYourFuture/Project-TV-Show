import { createEpisodeCard } from "./episodeCard.js";
import { populateEpisodeSelector } from "./select.js";
import { filterEpisodes } from "./search.js";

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

  const episodeSelector = document.querySelector("#episode-select");
  populateEpisodeSelector(episodes);

  const searchInput = document.querySelector("#episode-search");

  searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value;

    const filteredEpisodes = filterEpisodes(episodes, searchTerm);
    renderEpisodes(filteredEpisodes);
    populateEpisodeSelector(filteredEpisodes);
  });

  episodeSelector.addEventListener("change", () => {
    const selectedEpisodes = episodes.filter((episode) => {
      return episode.id === Number(episodeSelector.value);
    });
    renderEpisodes(selectedEpisodes);
  });

  const resetSelectionButton = document.querySelector("#reset-button");
  resetSelectionButton.addEventListener("click", () => {
    searchInput.value = "";
    renderEpisodes(episodes);
    populateEpisodeSelector(episodes);
  });
}

window.onload = setup;
