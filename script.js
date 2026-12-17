import { createEpisodeCard } from "./episodeCard.js";
import { populateEpisodeSelector } from "./select.js";
import { filterEpisodes } from "./search.js";
import { getCountText } from "./count.js";
import { getEpisodes } from "./api.js";

const episodesContainer = document.getElementById("episodes-container");
const episodeCountLine = document.getElementById("episode-count");
const episodeSelector = document.querySelector("#episode-select");
const searchInput = document.querySelector("#episode-search");

let allEpisodes = []; //the episodes of the show that's open

function renderEpisodes(episodes) {
  episodesContainer.replaceChildren(...episodes.map(createEpisodeCard));
}

function setCount(text) {
  episodeCountLine.textContent = text;
}

function setControlsDisabled(disabled) {
  searchInput.disabled = disabled;
  episodeSelector.disabled = disabled;
}

function updatePage(matches) {
  const pickedId = episodeSelector.value; // "" means "All episodes"

  const visible =
    pickedId === ""
      ? matches
      : matches.filter((episode) => String(episode.id) === pickedId);

  renderEpisodes(visible);
  setCount(
    getCountText(
      allEpisodes.length,
      matches.length,
      searchInput.value,
      pickedId === "" ? undefined : visible.length,
    ),
  );
}

searchInput.addEventListener("input", () => {
  // rebuilding the options also puts the select back on "All episodes"
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  populateEpisodeSelector(matches, episodeSelector);
  updatePage(matches);
});

episodeSelector.addEventListener("change", () => {
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  updatePage(matches);
});

async function setup() {
  setCount("Loading episodes...");

  try {
    setControlsDisabled(true);
    allEpisodes = await getEpisodes(82);
    populateEpisodeSelector(allEpisodes, episodeSelector);
    updatePage(allEpisodes);
    setControlsDisabled(false);
  } catch (error) {
    setCount("Couldn't load episodes. Please try again.");
    console.error(error);
  }
}

window.onload = setup;
