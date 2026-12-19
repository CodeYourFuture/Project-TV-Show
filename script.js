import { createEpisodeCard } from "./episodeCard.js";
import {
  populateEpisodeSelector,
  populateShowSelector,
} from "./populateSelectors.js";
import { filterEpisodes, filterShows } from "./search.js";
import { getEpisodeCountText, getShowCountText } from "./countText.js";
import { getEpisodes, getShows } from "./api.js";
import { sortShows } from "./sortShows.js";
import { createShowCard } from "./showCard.js";

const episodesContainer = document.getElementById("episodes-container");
const episodeCountLine = document.getElementById("episode-count");
const episodeSelector = document.querySelector("#episode-select");
const showSelector = document.querySelector("#show-select");
const episodesSearchInput = document.querySelector("#episode-search");
const statusLine = document.getElementById("status");
const showsView = document.querySelector("#shows-view");
const episodesView = document.querySelector("#episodes-view");
const backButton = document.querySelector("#back-button");
const showsContainer = document.getElementById("shows-container");
const showSearchInput = document.querySelector("#show-search-input");
const showCountLine = document.querySelector("#show-count");

let allEpisodes = [];
let currentShowId = null;
let allShows = [];

function stripTags(html) {
  return html.replace(/<[^>]+>/g, "");
}
function showShowsView() {
  episodesView.hidden = true;
  showsView.hidden = false;
}

function showEpisodesView() {
  showsView.hidden = true;
  episodesView.hidden = false;
}

function renderEpisodes(episodes) {
  episodesContainer.replaceChildren(...episodes.map(createEpisodeCard));
}

function renderShows(shows) {
  const showCards = shows.map((show) =>
    createShowCard(show, () => openShow(String(show.id))),
  );

  showsContainer.replaceChildren(...showCards);
}

function setCount(text) {
  episodeCountLine.textContent = text;
}

function setStatus(text) {
  statusLine.textContent = text;
  statusLine.classList.remove("loading", "error");

  if (text.startsWith("Loading")) {
    statusLine.classList.add("loading");
  } else if (text) {
    statusLine.classList.add("error");
  }
}

function setControlsDisabled(disabled) {
  episodesSearchInput.disabled = disabled;
  episodeSelector.disabled = disabled;
}

function updatePage(matches) {
  const pickedId = episodeSelector.value;

  const visible =
    pickedId === ""
      ? matches
      : matches.filter((episode) => String(episode.id) === pickedId);

  renderEpisodes(visible);
  setCount(
    getEpisodeCountText(
      allEpisodes.length,
      matches.length,
      episodesSearchInput.value,
      pickedId === "" ? undefined : visible.length,
    ),
  );
}

async function loadEpisodes(showId) {
  currentShowId = showId;
  setControlsDisabled(true);
  renderEpisodes([]);
  allEpisodes = [];
  populateEpisodeSelector(allEpisodes, episodeSelector);
  setCount("");
  setStatus("Loading episodes...");
  episodesSearchInput.value = "";

  let episodes;
  try {
    episodes = await getEpisodes(showId);
  } catch (error) {
    if (showId !== currentShowId) return;
    setStatus("Episodes couldn't be loaded. Try selecting the show again.");
    console.error(error);
    return;
  }

  if (showId !== currentShowId) return;

  allEpisodes = episodes;
  setStatus("");
  populateEpisodeSelector(allEpisodes, episodeSelector);
  updatePage(allEpisodes);
  setControlsDisabled(false);
}

async function openShow(showId) {
  showSelector.value = "";
  showEpisodesView();
  await loadEpisodes(showId);
}

function handleBack() {
  currentShowId = null;
  setStatus("");
  showShowsView();
}

function handleSearchInput() {
  const matches = filterEpisodes(allEpisodes, episodesSearchInput.value);
  populateEpisodeSelector(matches, episodeSelector);
  updatePage(matches);
}

function handleEpisodeChange() {
  const matches = filterEpisodes(allEpisodes, episodesSearchInput.value);
  updatePage(matches);
}

function handleShowSearch() {
  const matches = filterShows(allShows, showSearchInput.value);
  renderShows(matches);

  showCountLine.textContent = getShowCountText(
    allShows.length,
    matches.length,
    showSearchInput.value,
  );
}

async function setup() {
  setStatus("Loading the show catalogue...");

  try {
    allShows = sortShows(await getShows());

    populateShowSelector(allShows, showSelector);
    renderShows(allShows);

    showSearchInput.disabled = false;

    showCountLine.textContent = getShowCountText(
      allShows.length,
      allShows.length,
      "",
    );
  } catch (error) {
    setStatus("Couldn't load shows. Please refresh the page and try again.");
    console.error(error);
    return;
  }

  setStatus("");
  showSelector.disabled = false;
}

episodesSearchInput.addEventListener("input", handleSearchInput);
episodeSelector.addEventListener("change", handleEpisodeChange);
showSelector.addEventListener("change", () => openShow(showSelector.value));
backButton.addEventListener("click", handleBack);
showSearchInput.addEventListener("input", handleShowSearch);

window.onload = setup;
