import { makePageForEpisodes } from "./script.js";
export function searchEpisode(episodeList) {
  const searchBar = document.getElementById("search-episode");
  searchBar.addEventListener("input", () => {
    const inputValue = searchBar.value.toLowerCase();
    const filteredEpisodes = episodeList.filter((film) => {
      return film.name.toLowerCase().includes(inputValue);
    });
    makePageForEpisodes(filteredEpisodes);
  });
}
