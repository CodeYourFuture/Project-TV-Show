import { setupShowSelector } from "./showSelectFeature.js";
import { makePageForShows } from "./createShowCards.js";
import { searchShow } from "./showSearchFeature.js";

export async function setup() {
  const rootElm = document.getElementById("root");
  rootElm.textContent = "Loading TV shows...";

  try {
    const showResponse = await fetch("https://api.tvmaze.com/shows");

    if (!showResponse.ok) {
      throw new Error(`HTTP error ${showResponse.status}`);
    }

    const allShows = await showResponse.json();

    setupShowSelector(allShows);
    makePageForShows(allShows);
    searchShow(allShows);
  } catch (error) {
    rootElm.textContent = "Unable to load TV shows.";
    console.error(error);
  }
}

window.onload = setup;
