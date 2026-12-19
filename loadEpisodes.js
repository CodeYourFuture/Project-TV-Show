import { makePageForEpisodes } from "./createFilmCard.js";
import { searchEpisode } from "./episodeSearchFeature.js";
import { selectEpisode } from "./episodeSelectFeature.js";

const episodeCache = {};

async function fetchEpisodes(showId) {
  if (!episodeCache[showId]) {
    const response = await fetch(
      `https://api.tvmaze.com/shows/${showId}/episodes`,
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const episodes = await response.json();

    episodeCache[showId] = episodes;
  }

  return episodeCache[showId];
}

export async function loadEpisodes(showId) {
  const rootElem = document.getElementById("root");

  document.getElementById("back-to-shows").hidden = false;
  document.getElementById("episode-controls").hidden = true;

  document.getElementById("search-input").oninput = null;
  document.getElementById("search-input").value = "";

  document.getElementById("episode-selector").onchange = null;
  document.getElementById("episode-count").textContent = "";

  rootElem.textContent = "Loading episodes...";

  try {
    const allEpisodes = await fetchEpisodes(showId);

    const selectedShow = document.getElementById("show-selector").value;

    if (selectedShow !== String(showId)) {
      return;
    }

    makePageForEpisodes(allEpisodes);
    searchEpisode(allEpisodes);
    selectEpisode(allEpisodes);
  } catch (error) {
    const selectedShow = document.getElementById("show-selector").value;

    if (selectedShow === String(showId)) {
      rootElem.textContent = "Unable to load episodes.";
    }

    console.error(error);
  }
}
