import { createEpisodeCard } from "./episodeCard.js";
import { populateEpisodeSelector, populateShowSelector } from "./select.js";
import { filterEpisodes } from "./search.js";
import { getCountText } from "./count.js";
import { getEpisodes, getShows } from "./api.js";
import { sortShows } from "./sortShows.js";

const episodesContainer = document.getElementById("episodes-container");
const episodeCountLine = document.getElementById("episode-count");
const episodeSelector = document.querySelector("#episode-select");
const showSelector = document.querySelector("#show-select");
const searchInput = document.querySelector("#episode-search");
const statusLine = document.getElementById("status");

let allEpisodes = []; //All episodes of the currently selected show

function renderEpisodes(episodes) {
  episodesContainer.replaceChildren(...episodes.map(createEpisodeCard));
}

function setCount(text) {
  episodeCountLine.textContent = text;
}

function setStatus(text) {
  statusLine.textContent = text;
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

async function loadEpisodes(showId) {
  setControlsDisabled(true);
  renderEpisodes([]);
  allEpisodes = [];
  populateEpisodeSelector(allEpisodes, episodeSelector);
  setCount("");
  setStatus("Loading episodes...");
  searchInput.value = "";

  allEpisodes = await getEpisodes(showId);
  setStatus("");
  populateEpisodeSelector(allEpisodes, episodeSelector);
  updatePage(allEpisodes);

  setControlsDisabled(false);
}

function handleSearchInput() {
  // rebuilding the options also puts the select back on "All episodes"
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  populateEpisodeSelector(matches, episodeSelector);
  updatePage(matches);
}

function handleEpisodeChange() {
  const matches = filterEpisodes(allEpisodes, searchInput.value);
  updatePage(matches);
}

async function handleShowChange() {
  try {
    const showId = showSelector.value;
    if (showId === "") {
      return;
    }
    showSelector.disabled = true;

    await loadEpisodes(showId);
  } catch (error) {
    setStatus("Couldn't load data. Please try again.");
    console.error(error);
  } finally {
    showSelector.disabled = false;
  }
}

async function setup() {
  setStatus("Loading shows...");

  try {
    setControlsDisabled(true);

    const shows = await getShows();
    const sortedShows = sortShows(shows);
    populateShowSelector(sortedShows, showSelector);
    showSelector.value = "82";
    try {
      await loadEpisodes(showSelector.value);
    } finally {
      showSelector.disabled = false;
    }
  } catch (error) {
    setStatus("Couldn't load data. Please try again.");
    console.error(error);
  }
}

searchInput.addEventListener("input", handleSearchInput);
episodeSelector.addEventListener("change", handleEpisodeChange);
showSelector.addEventListener("change", handleShowChange);

window.onload = setup;
