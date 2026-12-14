import { makePageForEpisodes } from "./createFilmCard.js";
import { searchEpisode } from "./searchEpisodeFeature.js";
import { selectEpisode } from "./selectEpisodeFeature.js";

const episodeCache = {};

async function fetchEpisodes(showId) {
  const response = await fetch(
    `https://api.tvmaze.com/shows/${showId}/episodes`,
  );

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  return response.json();
}

export async function loadEpisodes(showId) {
  const rootElem = document.getElementById("root");

  document.getElementById("back-to-shows").hidden = false;
  document.getElementById("episode-controls").hidden = true;

  document.getElementById("q").oninput = null;
  document.getElementById("q").value = "";

  document.getElementById("episode-selector").onchange = null;
  document.getElementById("episode-count").textContent = "";

  rootElem.textContent = "Loading episodes...";

  try {
    if (!episodeCache[showId]) {
      episodeCache[showId] = fetchEpisodes(showId);
    }

    const allEpisodes = await episodeCache[showId];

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
