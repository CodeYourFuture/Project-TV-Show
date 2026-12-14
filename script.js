import { selectShow } from "./selectShowFeature.js";
import { makePageForShows } from "./createShowCards.js";
import { searchShow } from "./searchShowFeature.js";

export async function setup() {
  const rootElm = document.getElementById("root");
  rootElm.textContent = "Loading TV shows...";

  try {
    const showResponse = await fetch("https://api.tvmaze.com/shows");

    if (!showResponse.ok) {
      throw new Error(`HTTP error ${showResponse.status}`);
    }

    const allShows = await showResponse.json();

    selectShow(allShows);
    makePageForShows(allShows);
    searchShow(allShows);
  } catch (error) {
    rootElm.textContent = "Unable to load TV shows.";
    console.error(error);
  }
}

window.onload = setup;
