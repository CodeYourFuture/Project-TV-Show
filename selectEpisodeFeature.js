import { makePageForEpisodes } from "./createFilmCard.js";

export function selectEpisode(episodeList) {
  const select = document.getElementById("episode-selector");
  document.getElementById("episode-controls").hidden = false;

  select.innerHTML = '<option value="all">All episodes</option>';

  episodeList.forEach((film) => {
    const option = document.createElement("option");
    const season = String(film.season).padStart(2, "0");
    const episode = String(film.number).padStart(2, "0");

    option.textContent = `S${season}E${episode} - ${film.name}`;
    option.value = film.id;

    select.appendChild(option);
  });

  select.onchange = () => {
    const selectedValue = select.value;

    if (selectedValue === "all") {
      makePageForEpisodes(episodeList);
    } else {
      const filteredEpisodes = episodeList.filter((film) => {
        return String(film.id) === selectedValue;
      });

      makePageForEpisodes(filteredEpisodes, episodeList.length);
    }
  };
}
