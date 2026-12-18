import { makePageForEpisodes } from "./script.js";

export function searchEpisode(episodeList) {
  const searchBar = document.getElementById("search-episode");
  searchBar.value = "";
  searchBar.placeholder = "Search episodes";

  searchBar.oninput = () => {
    const inputValue = searchBar.value.toLowerCase();
    const filteredEpisodes = episodeList.filter((film) => {
      return (
        film.name.toLowerCase().includes(inputValue) ||
        (film.summary ?? "").toLowerCase().includes(inputValue)
      );
    });
    makePageForEpisodes(filteredEpisodes, episodeList.length);
  };
}
