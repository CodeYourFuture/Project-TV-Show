import { makePageForShows } from "./createShowCards.js";

export function searchShow(showList) {
  const inputSearchBar = document.getElementById("search-input");

  inputSearchBar.value = "";
  inputSearchBar.placeholder = "Search TV shows";

  inputSearchBar.oninput = () => {
    const inputValue = inputSearchBar.value.toLowerCase().trim();

    const filteredShows = showList.filter((show) => {
      const name = show.name.toLowerCase();
      const genres = show.genres.join(", ").toLowerCase();
      const summary = (show.summary ?? "").toLowerCase();

      return (
        name.includes(inputValue) ||
        genres.includes(inputValue) ||
        summary.includes(inputValue)
      );
    });

    makePageForShows(filteredShows);
  };
}
