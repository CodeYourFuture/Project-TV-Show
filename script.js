import { createEpisodeCard } from "./episodeCard.js";
import { populateEpisodeSelector } from "./select.js";
import { filterEpisodes } from "./search.js";
import { getCountText } from "./count.js";
import { fetchOnce } from "./api.js";

const episodesContainer = document.getElementById("episodes-container");
const countLine = document.getElementById("episode-count");

function renderEpisodes(episodes) {
  episodesContainer.replaceChildren(...episodes.map(createEpisodeCard));
}

function setCount(text) {
  countLine.textContent = text;
}

function searchCountText(term, matches, total) {
  return term.trim() === ""
    ? `All episodes (${total})`
    : `Matching episodes (${matches.length})`;
}

async function setup() {
  setCount("Loading episodes...");

  let episodes;
  try {
    episodes = await fetchOnce("https://api.tvmaze.com/shows/82/episodes");
  } catch (error) {
    setCount("Couldn't load episodes. Please try again.");
    return;
  }

  const total = episodes.length;

  renderEpisodes(episodes);
  setCount(getCountText(total, total, ""));
  populateEpisodeSelector(episodes);

  const episodeSelector = document.querySelector("#episode-select");
  const searchInput = document.querySelector("#episode-search");

  searchInput.addEventListener("input", () => {
    const matches = filterEpisodes(episodes, searchInput.value);
    renderEpisodes(matches);
    populateEpisodeSelector(matches);
    setCount(getCountText(total, matches.length, searchInput.value));
  });

  episodeSelector.addEventListener("change", () => {
    const matches = filterEpisodes(episodes, searchInput.value);

    if (episodeSelector.value === "") {
      renderEpisodes(matches);
      setCount(getCountText(total, matches.length, searchInput.value));
      return;
    }

    const selected = matches.filter((episode) => {
      return episode.id === Number(episodeSelector.value);
    });
    renderEpisodes(selected);
    setCount(
      getCountText(total, matches.length, searchInput.value, selected.length),
    );
  });
}

window.onload = setup;
