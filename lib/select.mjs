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

  try {
    if (!show.episodes) {
      show.episodes = await fetchFromTVMaze(`shows/${show.id}/episodes`);
    }

    if (state.currentShow !== show) return;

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
  } catch (error) {
    if (state.currentShow === show) {
      getCardContainer().textContent = "Unable to load episodes.";
    }
  }
}

export { createOption, handleEpisodeSelect, handleShowSelect };
