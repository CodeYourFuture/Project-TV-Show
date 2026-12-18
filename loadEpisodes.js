import { fetchData } from "./api.js";
import { makePageForEpisodes } from "./script.js";
import { searchEpisode } from "./searchEpisode.js";
import { selectEpisode } from "./selectEpisode.js";

export function loadEpisodes(showId) {
  const root = document.getElementById("root");
  root.textContent =
    "We are finding your shows now, time to get the popcorn ready! 🍿";
  fetchData(`https://api.tvmaze.com/shows/${showId}/episodes`)
    .then((episodes) => {
      if (document.getElementById("select-show").value !== String(showId)) {
        return;
      }
      makePageForEpisodes(episodes);
      document.getElementById("back-to-shows").hidden = false;
      document.getElementById("episode-selector-container").hidden = false;
      searchEpisode(episodes);
      selectEpisode(episodes);
    })
    .catch((error) => {
      console.error(error);
      root.textContent = "Sorry, we couldn't load the episodes.";
    });
}
