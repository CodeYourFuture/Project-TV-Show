import { showTemplate, container } from "./dom.js";

function createShowCard(show) {
  const card = showTemplate.content.cloneNode(true);

  card.querySelector("section").id = show.id;
  card.querySelector("h3").textContent = show.name;

  card.class = "card";

  const image = card.querySelector(".show-image");
  if (show.image) {
    image.src = show.image.medium;
    image.alt = show.name;
  } else {
    image.remove();
  }

  card.querySelector(".show-summary").innerHTML =
    `Summary: ${show.summary ?? "No summary available."}`;
    card.querySelector(".show-genres").innerText =
      `Genres: ${show.genres.join(", ") ?? "No genres available."}`;
    card.querySelector(".show-status").innerText =
      `Status: ${show.status ?? "No status available."}`;
    card.querySelector(".show-rating").innerText =
      `Rating: ${show.rating.average ?? "No rating available."}`;
    card.querySelector(".show-runtime").innerText =
      `Runtime: ${show.runtime + " min" ?? "No runtime available."}`;

  card.addEventListener("click", () => {console.log("hi")});
  return card;
}

export function makePageForShows(showList) {
  const showCards = showList.map(createShowCard);
  container.replaceChildren(...showCards);
}
