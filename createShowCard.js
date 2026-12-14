import { loadEpisodes } from "./loadEpisodes.js";

export function createShowCard(show) {
  const showCard = document.createElement("div");

  showCard.classList.add("show-card");

  const showTitle = document.createElement("h3");
  showTitle.textContent = show.name;
  showCard.appendChild(showTitle);

  const showImage = document.createElement("img");
  if (show.image) {
    showImage.src = show.image.medium;
    showImage.alt = show.name;
    showCard.appendChild(showImage);
  }

  const showGenres = document.createElement("p");
  showGenres.textContent = `Genres: ${show.genres.join(", ")}`;
  showCard.appendChild(showGenres);

  const showRating = document.createElement("p");
  showRating.textContent = `Rating: ${show.rating?.average ?? "Not rated"}`;
  showCard.appendChild(showRating);

  const showStatus = document.createElement("p");
  showStatus.textContent = `Status: ${show.status}`;
  showCard.appendChild(showStatus);

  const showRuntime = document.createElement("p");
  showRuntime.textContent = `Runtime: ${show.runtime ? `${show.runtime} min` : "Unknown"}`;
  showCard.appendChild(showRuntime);

  const showSummary = document.createElement("div");
  showSummary.innerHTML = show.summary ?? "No summary available.";
  showCard.appendChild(showSummary);

  const showButton = document.createElement("button");
  showButton.textContent = "Display episodes";
  showButton.addEventListener("click", () => {
    const selectShow = document.getElementById("select-show");
    selectShow.value = show.id;
    loadEpisodes(show.id);
  });
  showCard.appendChild(showButton);

  showImage.addEventListener("click", () => {
    const selectShow = document.getElementById("select-show");
    selectShow.value = show.id;
    loadEpisodes(show.id);
  });

  showTitle.addEventListener("click", () => {
    const selectShow = document.getElementById("select-show");
    selectShow.value = show.id;
    loadEpisodes(show.id);
  });

  return showCard;
}

export function makePageForShows(showList) {
  const rootElem = document.getElementById("root");

  rootElem.replaceChildren();
  document.getElementById("episode-count").textContent =
    `Got ${showList.length} show(s)`;

  for (const show of showList) {
    const card = createShowCard(show);

    rootElem.appendChild(card);
  }
}
