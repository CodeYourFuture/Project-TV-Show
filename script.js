import { fetchData } from "./api.js";
import { selectShow } from "./selectShow.js";
import { makePageForShows } from "./createShowCard.js";
import { searchShow } from "./searchShow.js";
import { getEpisodeCode } from "./episodeCode.js";
function setup() {
  const root = document.getElementById("root");
  const backToShows = document.getElementById("back-to-shows");

  backToShows.hidden = true;
  document.getElementById("episode-selector-container").hidden = true;

  root.textContent =
    "We are getting the shows ready. Hope the popcorn is ready! 🍿";
  fetchData("https://api.tvmaze.com/shows")
    .then((shows) => {
      root.replaceChildren();
      selectShow(shows);
      makePageForShows(shows);
      searchShow(shows);

      backToShows.addEventListener("click", () => {
        makePageForShows(shows);
        searchShow(shows);
        const showDropdown = document.getElementById("select-show");
        showDropdown.value = "";
        const episodeDropdown = document.getElementById("select-episode");
        episodeDropdown.value = "all";

        backToShows.hidden = true;
        document.getElementById("episode-selector-container").hidden = true;
      });
    })
    .catch((error) => {
      console.error(error);
      const root = document.getElementById("root");
      root.textContent = "Sorry, we couldn't load the shows.";
    });
}

export function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.replaceChildren();
  document.getElementById("episode-count").textContent =
    `Got ${episodeList.length} episode(s)`;

  for (const episode of episodeList) {
    const episodeCode = getEpisodeCode(episode);
    const filmCard = document.createElement("div");
    filmCard.classList.add("film-card");
    rootElem.appendChild(filmCard);
    const filmTitle = document.createElement("h3");
    filmTitle.textContent = episode.name;
    filmCard.appendChild(filmTitle);
    const filmSeason = document.createElement("p");
    filmSeason.textContent = episodeCode;
    filmCard.appendChild(filmSeason);
    const filmRuntime = document.createElement("p");
    filmRuntime.textContent = `Runtime: ${episode.runtime} min`;
    filmCard.appendChild(filmRuntime);
    const filmImage = document.createElement("img");
    if (episode.image) {
      filmImage.src = episode.image.medium;
      filmImage.alt = episode.name;
      filmCard.appendChild(filmImage);
    }
    const filmSummary = document.createElement("p");
    filmSummary.innerHTML = episode.summary;
    filmCard.appendChild(filmSummary);
  }
}

window.onload = setup;
