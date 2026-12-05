import { makePageForEpisodes } from "./script.js";

export function selectEpisode(episodeList) {
  const selectBar = document.getElementById("select-episode");

  episodeList.forEach((film) => {
    const option = document.createElement("option");
    const season = String(film.season).padStart(2, "0");
    const episode = String(film.number).padStart(2, "0");

    option.textContent = `S${season}E${episode} - ${film.name}`;
    option.value = film.id;
    selectBar.appendChild(option);
  });

  selectBar.addEventListener("change", () => {
    const selectedValue = selectBar.value;

    if (selectedValue === "all") {
      makePageForEpisodes(episodeList);
    } else {
      const filteredEpisode = episodeList.filter((film) => {
        return String(film.id) === selectedValue;
      });
      makePageForEpisodes(filteredEpisode);
    }
  });
}
