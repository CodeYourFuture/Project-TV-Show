import { showTemplate, container } from "./dom.js";

function createShowCard(show) {
  const card = showTemplate.content.cloneNode(true);

  console.log(show);

  card.querySelector("section").id = `show-${show.id}`;
  card.querySelector("h3").textContent = show.name;

  const image = card.querySelector(".show-image");
  console.log(image.src)
  if (show.image) {
    //console.log(image.src);
    image.src = show.image.medium;
    image.alt = show.name;
  } else {
    image.remove();
  }

  card.querySelector(".show-summary").innerHTML =
    `Summary: ${show.summary ?? "No summary available."}`;
    card.querySelector(".show-genres").innerText =
      `Genres: ${show.genres ?? "No genres available."}`;
    card.querySelector(".show-status").innerText =
      `Status: ${show.status ?? "No status available."}`;
    card.querySelector(".show-rating").innerText =
      `Rating: ${show.rating ?? "No rating available."}`;
    card.querySelector(".show-runtime").innerText =
      `Runtime: ${show.runtime ?? "No runtime available."}`;
  return card;
}

export function makePageForShows(showList) {
  const showCards = showList.map(createShowCard);
  container.replaceChildren(...showCards);
}
