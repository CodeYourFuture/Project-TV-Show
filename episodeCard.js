export function formatEpisodeCode(seasonNumber, episodeNumber) {
  const formattedSeasonNumber = String(seasonNumber).padStart(2, "0");
  const formattedEpisodeNumber = String(episodeNumber).padStart(2, "0");
  return `S${formattedSeasonNumber}E${formattedEpisodeNumber}`;
}

export function createEpisodeCard(episode) {
  const template = document.querySelector("#episode-card");
  const episodeCard = template.content.cloneNode(true);

  const nameElement = episodeCard.querySelector(".name");
  nameElement.textContent = episode.name;

  const episodeCodeElement = episodeCard.querySelector(".episode-code");
  const episodeCode = formatEpisodeCode(episode.season, episode.number);
  episodeCodeElement.textContent = episodeCode;

  const episodeImage = episodeCard.querySelector(".image");
  if (episode.image?.medium) {
    episodeImage.src = episode.image.medium;
  } else {
    episodeImage.hidden = true;
  }
  episodeImage.alt = episode.name;

  const summaryElement = episodeCard.querySelector(".summary");
  summaryElement.innerHTML =
    episode.summary || "Episode description unavailable.";

  return episodeCard;
}
