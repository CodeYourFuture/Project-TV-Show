//You can edit ALL of the code here
export function createEpisodeCard(episode) {
  const episodeCard = document
    .getElementById("episode-card-template")
    .content.cloneNode(true);

  episodeCard.querySelector("section").id = `episode-${episode.id}`;

  episodeCard.querySelector("h3").textContent = episode.name;
  episodeCard.querySelector("[data-episode-code]").textContent =
    `S${episode.season.toString().padStart(2, "0")}E${episode.number.toString().padStart(2, "0")}`;

  const image = episodeCard.querySelector("img");
  image.src = episode.image.medium;
  image.alt = episode.name;
  episodeCard.querySelector("[data-summary]").innerHTML = episode.summary;

  return episodeCard;
}
