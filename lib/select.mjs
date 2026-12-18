import { state } from "./state.mjs";
import { render } from "./render.mjs";
import { getCardContainer, getSelectEpisode, getSelectShow } from "./app.mjs";
import { pad, makeEpisodeTitle, sortAlphabetically } from "./helpers.mjs";
import { createCard } from "./card.mjs";
import { fetchFromTVMaze } from "./api.mjs";

function createOption(template, { name, season, number }) {
  const option = document.getElementById(template).content.cloneNode(true);
  option.querySelector("option").textContent = makeEpisodeTitle(
    name,
    season,
    number,
  );
  return option;
}

function handleEpisodeSelect(event) {
  //filter the list
  const filteredEpisodes = state.currentEpisodes.filter(
    (episode) =>
      event.target.value ===
      `${makeEpisodeTitle(episode.name, episode.season, episode.number)}`,
  );

  if (filteredEpisodes.length) {
    state.updateState("nowShowing", filteredEpisodes);
  }
  // render the UI
  render(state.nowShowing, getCardContainer(), "card-template", createCard);
}

async function handleShowSelect(event) {
  const show = state.allShows.find((show) => event.target.value === show.name);

  if (!show) return;

  state.updateState("currentShow", show);
  state.updateState("currentEpisodes", []);

  getSelectEpisode().replaceChildren();
  getCardContainer().textContent = "Loading episodes...";

  // only the code that can throw is inside the try block
  try {
    if (!show.episodes) {
      show.episodes = await fetchFromTVMaze(`shows/${show.id}/episodes`);
    }
  } catch (error) {
    // ignore the failure if the user has already chosen another show
    if (state.currentShow?.id === show.id) {
      getCardContainer().textContent = "Unable to load episodes.";
    }
    return;
  }

  // the user chose another show while this one was loading
  if (state.currentShow?.id !== show.id) return;

  state.updateState("currentEpisodes", show.episodes);
  state.updateState("nowShowing", show.episodes);

  render(
    [{ name: "Choose episode" }, ...state.currentEpisodes],
    getSelectEpisode(),
    "option-template",
    createOption,
  );

  render(
    state.currentEpisodes,
    getCardContainer(),
    "card-template",
    createCard,
  );
}

export { createOption, handleEpisodeSelect, handleShowSelect };
