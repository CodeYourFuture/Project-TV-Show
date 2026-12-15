import { createCard } from "./card.mjs";
import { handleSearch } from "./search.mjs";
import { createOption, handleSelect } from "./select.mjs";
import { fetchShows, fetchEpisodes } from "./api.mjs";
// State and Render

const state = { allEpisodes: [], currentEpisodes: [] };

function updateEpisodeState(newEpisodes) {
  state.currentEpisodes = newEpisodes;
}

const getCardContainer = () => document.getElementById("card-container");
const getCountContainer = () => document.getElementById("count-container");
const getSelect = () => document.getElementById("episode-select");

// a generalised render function
// based on https://programming.codeyourfuture.io/data-flows/sprints/2/prep/#refactoring-to-state%2brender

const render = (data, container, template, creator) => {
  container.textContent = ""; // remember we clear up first
  const fragment = data.map((item) => creator(template, item));
  container.append(...fragment);
};
// helps to loand and show episodes on page load, and also to handle errors
async function loadEpisodes(showId) {
  const search = document.getElementById("episode-search");

  search.value = "";
  search.disabled = true;
  getSelect().disabled = true;

  getCardContainer().textContent = "Loading episodes...";
  getCountContainer().textContent = "";
  getSelect().replaceChildren();

  try {
    const episodes = await fetchEpisodes(showId);

    state.allEpisodes = episodes;
    state.currentEpisodes = episodes;

    render(
      state.currentEpisodes,
      getCardContainer(),
      "episode-card",
      createCard,
    );

    render(
      [{ name: "Choose one episode" }].concat(episodes),
      getSelect(),
      "option-template",
      createOption,
    );

    getCountContainer().textContent = `Displaying ${episodes.length} episodes`;

    search.disabled = false;
    getSelect().disabled = false;
  } catch (error) {
    getCardContainer().textContent = "Unable to load episodes.";
  }
}

const init = async () => {
  const showSelect = document.getElementById("show-select");
  const search = document.getElementById("episode-search");

  try {
    const shows = await fetchShows();

    // Sort shows alphabetically
    shows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      }),
    );

    // Populate show dropdown
    shows.forEach((show) => {
      const option = new Option(show.name, show.id);
      showSelect.appendChild(option);
    });

    // Default TV show
    showSelect.value = "82";

    // Event listeners
    search.addEventListener("input", handleSearch);
    getSelect().addEventListener("change", handleSelect);

    showSelect.addEventListener("change", async () => {
      showSelect.disabled = true;
      await loadEpisodes(showSelect.value);
      showSelect.disabled = false;
    });

    // Reset episode filters
    document.querySelector("form").addEventListener("reset", (event) => {
      event.preventDefault();

      if (!search.disabled) {
        search.value = "";
        search.dispatchEvent(new Event("input"));
      }
    });

    showSelect.disabled = true;
    await loadEpisodes(showSelect.value);
    showSelect.disabled = false;
  } catch (error) {
    getCardContainer().textContent = `Something went wrong: ${error.message}`;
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
