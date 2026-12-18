import { loadEpisodes } from "./loadEpisodes.js";
import { makePageForShows } from "./createShowCards.js";
import { searchShow } from "./showSearchFeature.js";

export function setupShowSelector(showList) {
  const selectShow = document.getElementById("show-selector");
  const backToShows = document.getElementById("back-to-shows");

  showList.sort((a, b) => {
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  showList.forEach((show) => {
    const option = document.createElement("option");

    option.textContent = show.name;
    option.value = show.id;

    selectShow.appendChild(option);
  });

  selectShow.addEventListener("change", () => {
    const selectedValue = selectShow.value;

    if (selectedValue) {
      loadEpisodes(selectedValue);
    } else {
      makePageForShows(showList);
      searchShow(showList);

      const episodeSelect = document.getElementById("episode-selector");

      episodeSelect.innerHTML = '<option value="all">All episodes</option>';
      episodeSelect.onchange = null;

      document.getElementById("episode-count").textContent = "";

      backToShows.hidden = true;
      document.getElementById("episode-controls").hidden = true;
    }
  });

  backToShows.addEventListener("click", (event) => {
    event.preventDefault();

    selectShow.value = "";
    selectShow.dispatchEvent(new Event("change"));
  });
}
