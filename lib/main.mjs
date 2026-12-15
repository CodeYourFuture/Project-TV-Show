import { createCard } from "./card.mjs";
import { handleSearch } from "./search.mjs";
import { createOption, handleSelect } from "./select.mjs";

// State and Render

const state = { allEpisodes: [], currentEpisodes: [] };

function updateEpisodeState(newEpisodes) {
  state.currentEpisodes = newEpisodes;
}

const getCardContainer = () => document.getElementById("card-container");
const getCountContainer = () => document.getElementById("count-container");
const getSelect = () => document.getElementById("episode-select");
const EPISODES_URL = "https://api.tvmaze.com/shows/82/episodes";

/** Shows a message to the user; errors are announced more urgently */
const showStatus = (message, isError = false) => {
  const status = document.getElementById("status");
  status.textContent = message;
  status.setAttribute("role", isError ? "alert" : "status");
};

// a generalised render function
// based on https://programming.codeyourfuture.io/data-flows/sprints/2/prep/#refactoring-to-state%2brender

const render = (data, container, template, creator) => {
  container.textContent = ""; // remember we clear up first
  const fragment = data.map((item) => creator(template, item));
  container.append(...fragment);
};

const init = async () => {
  showStatus("Loading episodes, please wait...");

  try {
    // fetch the data once per visit
    const response = await fetch(EPISODES_URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const episodes = await response.json();

    // here's our state
    state.allEpisodes = episodes;
    state.currentEpisodes = episodes;

    // events, added once the data is ready
    const search = document.getElementById("episode-search");
    search.addEventListener("keyup", handleSearch);
    getSelect().addEventListener("change", handleSelect);

    showStatus("");

    // render the UI
    render(
      state.currentEpisodes,
      getCardContainer(),
      "episode-card",
      createCard,
    );
    render(
      [{ name: "Choose one episode" }].concat(state.currentEpisodes),
      getSelect(),
      "option-template",
      createOption,
    );
  } catch (error) {
    // the user can't see the console, so show the error on the page
    showStatus(
      "Sorry, the episodes could not be loaded. Please try again later.",
      true,
    );
  }
};

window.onload = init;

export {
  state,
  render,
  updateEpisodeState,
  getCardContainer,
  getCountContainer,
  getSelect,
};
