import { loadEpisodes } from "./loadEpisodes.js";

export function createShowCard(show) {
  const card = document.getElementById("show-template").content.cloneNode(true);

  card.querySelector(".show-name").textContent = show.name;
  const image = card.querySelector("img");
  image.classList.add("show-image");
  image.loading = "lazy";

  if (show.image) {
    image.src = show.image.medium;
  } else {
    image.hidden = true;
  }
  image.alt = show.name;

  card.querySelector(".genres").textContent = show.genres.join(", ");

  card.querySelector(".rating").textContent =
    `Rating ${show.rating.average ?? "N/A"}`;

  card.querySelector(".status").textContent = `Status: ${show.status}`;

  card.querySelector(".runtime").textContent =
    `Runtime: ${show.runtime ?? show.averageRuntime ?? "N/A"} min`;

  card.querySelector(".summary").innerHTML =
    show.summary ?? "No summary available.";

  function openShow() {
    document.getElementById("show-selector").value = show.id;

    loadEpisodes(show.id);
  }

  card.querySelector(".show-name").addEventListener("click", openShow);

  image.addEventListener("click", openShow);
  return card;
}

export function makePageForShows(showList) {
  const rootElm = document.getElementById("root");

  rootElm.innerHTML = "";

  showList.forEach((show) => {
    const card = createShowCard(show);

    rootElm.appendChild(card);
  });
}
