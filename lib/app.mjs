import { render } from "./render.mjs";
import { state } from "./state.mjs";
import { sortAlphabetically } from "./helpers.mjs";
import { createCard } from "./card.mjs";

import {
  createOption,
  handleShowSelect,
  handleEpisodeSelect,
} from "./select.mjs";

import { fetchFromTVMaze } from "./api.mjs";

// Get HTML elements
const getCardContainer = () => document.getElementById("card-container");

const getSelectEpisode = () => document.getElementById("episode-select");

const getSelectShow = () => document.getElementById("show-select");

const getEpisodeSearch = () => document.getElementById("episode-search");

// Create show cards
function createShowCard(template, show) {
  const card = document.getElementById(template).content.cloneNode(true);

  const name = card.querySelector('[data-show="name"]');
  name.textContent = show.name;

  const image = card.querySelector('[data-show="image"]');

  if (show.image?.medium) {
    image.src = show.image.medium;
    image.alt = show.name;
  } else {
    image.remove();
  }

  const summary = new DOMParser().parseFromString(
    show.summary || "",
    "text/html",
  );

  card.querySelector('[data-show="summary"]').textContent =
    summary.body.textContent;

  card.querySelector('[data-show="genres"]').textContent =
    show.genres.join(", ");

  card.querySelector('[data-show="status"]').textContent = show.status;

  card.querySelector('[data-show="rating"]').textContent =
    show.rating?.average ?? "Not rated";

  card.querySelector('[data-show="runtime"]').textContent = show.runtime
    ? `${show.runtime} minutes`
    : "Unknown";

  // Open episodes when a show name is clicked
  name.addEventListener("click", (event) => {
    event.preventDefault();

    const select = getSelectShow();

    select.selectedIndex =
      state.allShows.findIndex((item) => item.id === show.id) + 1;

    select.dispatchEvent(new Event("change"));
  });

  return card;
}

// Display the shows listing
const resetView = () => {
  state.updateState("currentShow", []);
  state.updateState("currentEpisodes", []);
  state.updateState("nowShowing", state.allShows);

  document.getElementById("show-controls").hidden = false;
  document.getElementById("episode-controls").hidden = true;
  document.getElementById("back-to-shows").hidden = true;
  document.getElementById("show-search").value = "";
  document.getElementById("episode-search").value = "";

  getSelectEpisode().replaceChildren();

  render(state.nowShowing, getCardContainer(), "show-template", createShowCard);

  render(
    [{ name: "Choose show" }, ...state.allShows],
    getSelectShow(),
    "option-template",
    createOption,
  );
};

// Search shows
function handleShowSearch(event) {
  const term = event.target.value.toLowerCase();

  const matches = state.allShows.filter(
    (show) =>
      show.name.toLowerCase().includes(term) ||
      show.genres.join(" ").toLowerCase().includes(term) ||
      (show.summary || "").toLowerCase().includes(term),
  );

  state.updateState("nowShowing", matches);

  render(matches, getCardContainer(), "show-template", createShowCard);
}

// Search episodes
function handleEpisodeSearch(event) {
  const term = event.target.value.toLowerCase();

  const matches = state.currentEpisodes.filter(
    (episode) =>
      episode.name.toLowerCase().includes(term) ||
      (episode.summary || "").toLowerCase().includes(term),
  );

  state.updateState("nowShowing", matches);

  render(matches, getCardContainer(), "card-template", createCard);

  render(
    [{ name: "Choose episode" }, ...matches],
    getSelectEpisode(),
    "option-template",
    createOption,
  );
}

// Disable or enable the episode controls while a show's episodes load
function setEpisodeControlsDisabled(disabled) {
  getEpisodeSearch().disabled = disabled;
  getSelectEpisode().disabled = disabled;
}

// Show the episodes view for the chosen show, or go back to the shows listing
async function handleShowChange(event) {
  if (event.target.selectedIndex === 0) {
    resetView();
    return;
  }

  document.getElementById("show-controls").hidden = true;
  document.getElementById("episode-controls").hidden = false;
  document.getElementById("back-to-shows").hidden = false;

  getEpisodeSearch().value = "";
  setEpisodeControlsDisabled(true);

  try {
    await handleShowSelect(event);
  } finally {
    setEpisodeControlsDisabled(false);
  }
}

// Initialise the application
const init = async () => {
  try {
    const shows = await fetchFromTVMaze("shows");

    state.updateState("allShows", sortAlphabetically(shows));

    const reset = document.getElementById("reset-state");

    // Episode search
    getEpisodeSearch().addEventListener("input", handleEpisodeSearch);

    // Episode selection
    getSelectEpisode().addEventListener("change", handleEpisodeSelect);

    // Show selection
    getSelectShow().addEventListener("change", handleShowChange);

    // Show search
    document
      .getElementById("show-search")
      .addEventListener("input", handleShowSearch);

    // Return to shows listing
    document
      .getElementById("back-to-shows")
      .addEventListener("click", (event) => {
        event.preventDefault();
        resetView();
      });

    // Reset button
    reset.addEventListener("click", (event) => {
      event.preventDefault();
      resetView();
    });

    // Display all shows initially
    resetView();
  } catch (error) {
    getCardContainer().textContent = `Something went wrong: ${error.message}`;
  }
};

window.onload = init;

export { getCardContainer, getSelectEpisode, getSelectShow };
