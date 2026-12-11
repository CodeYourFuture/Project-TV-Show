import { episodeTemplate, container } from "./dom.js";

export function getEpisodeCode(episode) {
  return (
    "S" +
    (episode.season > 9 ? "" : "0") +
    episode.season +
    "E" +
    (episode.number > 9 ? "" : "0") +
    episode.number
  );
}

function createEpisodeCard(episode) {
  const card = episodeTemplate.content.cloneNode(true);
  const episodeCode = getEpisodeCode(episode);

  card.querySelector("section").id = `episode-${episode.id}`;
  card.querySelector("h3").textContent = episode.name + " - " + episodeCode;

  const image = card.querySelector(".episode-image");
  if (episode.image) {
    console.log(image.src);
    image.src = episode.image.medium;
    image.alt = `${episode.name} - ${episodeCode}`;
  } else {
    image.remove();
  }

  card.querySelector(".season-number").textContent = `Season ${episode.season}`;
  card.querySelector(".episode-number").textContent =
    `Episode ${episode.number}`;
  card.querySelector(".episode-summary").innerHTML =
    `Summary: ${episode.summary ?? "No summary available."}`;
  return card;
}

export function makePageForEpisodes(episodeList) {
  const episodeCards = episodeList.map(createEpisodeCard);
  container.replaceChildren(...episodeCards);
}
