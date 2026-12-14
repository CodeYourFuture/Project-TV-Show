import { loadEpisodes } from "./loadEpisodes.js";
import { makePageForShows } from "./createShowCard.js";
import { searchShow } from "./searchShow.js";

export function selectShow(showList) {
  const selectShow = document.getElementById("select-show");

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
    }
  });
}
