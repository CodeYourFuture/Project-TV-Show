import { makePageForEpisodes } from "./script.js";
import { getEpisodeCode } from "./episodeCode.js";

export function selectEpisode(episodeList) {
  const selectBar = document.getElementById("select-episode");
  selectBar.innerHTML = `<option value="all">All episodes</option>`;

  episodeList.forEach((film) => {
    const option = document.createElement("option");
    const episodeCode = getEpisodeCode(film);

    option.textContent = `${episodeCode} - ${film.name}`;
    option.value = film.id;
    selectBar.appendChild(option);
  });

  selectBar.onchange = () => {
    const selectedValue = selectBar.value;

    if (selectedValue === "all") {
      makePageForEpisodes(episodeList);
    } else {
      const filteredEpisode = episodeList.filter((film) => {
        return String(film.id) === selectedValue;
      });
      makePageForEpisodes(filteredEpisode, episodeList.length);
    }
  };
}
