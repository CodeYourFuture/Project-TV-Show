import { makePageForShows } from "./createShowCard.js";

export function searchShow(showList) {
  const searchBar = document.getElementById("search-episode");
  searchBar.value = "";
  searchBar.placeholder = "Search shows";

  searchBar.oninput = () => {
    const searchInput = searchBar.value.toLowerCase();

    const filteredShows = showList.filter((show) => {
      return (
        show.name.toLowerCase().includes(searchInput) ||
        show.genres.join(" ").toLowerCase().includes(searchInput) ||
        (show.summary ?? "").toLowerCase().includes(searchInput)
      );
    });

    makePageForShows(filteredShows);
  };
}
