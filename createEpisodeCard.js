export function formatEpisodeCode(episode) {
  const formattedEpisodeNumber = episode.number.toString().padStart(2, "0");
  const formattedSeasonNumber = episode.season.toString().padStart(2, "0");
  return `S${formattedSeasonNumber}E${formattedEpisodeNumber}`;
}

export function createEpisodeCard(episode) {
  const episodeCard = document
    .getElementById("episode-card-template")
    .content.cloneNode(true);

  episodeCard.querySelector("section").id = `episode-${episode.id}`;

  episodeCard.querySelector("h3").textContent = episode.name;
  episodeCard.querySelector("[data-episode-code]").textContent =
    formatEpisodeCode(episode);

  const image = episodeCard.querySelector("img");
  if (episode.image?.medium) {
    image.src = episode.image.medium;
  } else {
    image.hidden = true;
  }
  image.alt = episode.name;

  const summary = episodeCard.querySelector("[data-summary]");
  summary.innerHTML = episode.summary || "No summary available";

  return episodeCard;
}
