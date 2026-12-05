import { searchEpisode } from "./searchEpisode.js";
import { selectEpisode } from "./selectEpisode.js";
function setup() {
  fetch("https://api.tvmaze.com/shows/82/episodes")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load episodes");
      }
      return response.json();
    })
    .then((episodes) => {
      makePageForEpisodes(episodes);
      searchEpisode(episodes);
      selectEpisode(episodes);
    })
    .catch((error) => {
      alert("Sorry, we couldn't load the episodes.");
    });
}

export function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.replaceChildren();
  document.getElementById("episode-count").textContent =
    `Got ${episodeList.length} episode(s)`;

  for (const episode of episodeList) {
    const season = String(episode.season);
    const number = String(episode.number);
    const episodeCode = `S${season.padStart(2, "0")}E${number.padStart(2, "0")}`;

    const filmCard = document.createElement("div");
    //class added for easier styling in the future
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
    filmImage.src = episode.image.medium;
    // Alt added
    filmImage.alt = episode.name;
    filmCard.appendChild(filmImage);
    // Added belows (You forgot about summary Hugh)
    const filmSummary = document.createElement("p");
    filmSummary.innerHTML = episode.summary;
    filmCard.appendChild(filmSummary);
  }
}

window.onload = setup;

// const filmTitle = document.createElement("h3");
// filmTitle.textContent = episode.name;
// console.log(filmTitle);

// document.body.appendChild(filmCard);
