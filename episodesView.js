import { state } from "./state.js";
import { message } from "./dom.js";
import { createEpisodeCode } from "./utils.js";

const episodeTemplate = document.getElementById("episode-card");
const episodesContainer = document.getElementById("episodes");
const episodeSearchBox = document.getElementById("search");
const episodeSelect = document.getElementById("select-episode");

function createEpisodeCard(episode) {
  const card = episodeTemplate.content.cloneNode(true);
  const episodeCode = createEpisodeCode(episode);

  card.querySelector("section").id = episodeCode;

  card.querySelector("h2").textContent = `${episode.name} – ${episodeCode}`;
  card.querySelector("p").innerHTML =
    episode.summary ?? "No summary available.";

  const img = card.querySelector("img");
  if (episode.image) {
    img.src = episode.image.medium;
    img.alt = episode.name;
  } else {
    img.remove();
  }

  card.querySelector(".episode-aired").textContent =
    `Aired: ${episode.airdate || "unknown"}`;

  card.querySelector(".episode-runtime").textContent = episode.runtime
    ? `Runtime: ${episode.runtime} min`
    : "Runtime: unknown";

  card.querySelector(".episode-rating").textContent =
    `Rating: ${episode.rating.average ?? "not rated"}`;

  const link = card.querySelector("a");
  link.href = episode.url;
  link.textContent = "View on TVmaze";
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  return card;
}

export function renderEpisodes(state) {
  episodesContainer.innerHTML = "";
  episodeSelect.innerHTML =
    "<option value='all-episodes'>All Episodes</option>";

  const term = state.searchTerm.toLowerCase();
  const filteredEpisodes = state.allEpisodes.filter(
    (episode) =>
      episode.name.toLowerCase().includes(term) ||
      (episode.summary ?? "").toLowerCase().includes(term),
  );

  document.getElementById("displayed-episode-count").textContent =
    filteredEpisodes.length;

  filteredEpisodes.forEach((episode) => {
    episodesContainer.appendChild(createEpisodeCard(episode));
    episodeSelect.innerHTML += `<option value="${createEpisodeCode(episode)}">${createEpisodeCode(episode)} - ${episode.name}</option>`;
  });
}

export function addEpisodeListeners(state) {
  episodeSearchBox.addEventListener("input", handleSearchInput);
  episodeSelect.addEventListener("change", handleSelect);
  function handleSearchInput(event) {
    state.searchTerm = event.target.value;
    renderEpisodes(state);
  }

  function handleSelect(event) {
    const target = document.getElementById(event.target.value);
    if (target) {
      target.scrollIntoView();
    }
  }
}

export function displayLoadedEpisodes() {
  document.getElementById("total-episode-count").textContent =
    state.allEpisodes.length;

  message.textContent = "";
  state.searchTerm = "";
  episodeSearchBox.value = "";

  renderEpisodes(state);
}
