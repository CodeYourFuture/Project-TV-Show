import { makePageForEpisodes } from "./createFilmCard.js";

export function searchEpisode(episodeList) {
  const inputSearchBar = document.getElementById("search-input");

  inputSearchBar.value = "";
  inputSearchBar.placeholder = "Search episodes";

  inputSearchBar.oninput = () => {
    const inputValue = inputSearchBar.value.toLowerCase();

    const filteredEpisodes = episodeList.filter((film) => {
      const name = film.name.toLowerCase();
      const summary = (film.summary ?? "").toLowerCase();

      return name.includes(inputValue) || summary.includes(inputValue);
    });

    makePageForEpisodes(filteredEpisodes, episodeList.length);
  };
}
