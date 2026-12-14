const episodesContainer = document.getElementById("episodes-container");

function renderEpisodes(episodes) {
  episodesContainer.textContent = `Got ${episodes.length} episode(s)`;
  for (const episode of episodes) {
    episodesContainer.appendChild(createEpisodeCard(episode));
  }
}

function formatEpisodeCode(seasonNumber, episodeNumber) {
  const formattedSeasonNumber = String(seasonNumber).padStart(2, "0");
  const formattedEpisodeNumber = String(episodeNumber).padStart(2, "0");
  return `S${formattedSeasonNumber}E${formattedEpisodeNumber}`;
}

function createEpisodeCard(episode) {
  const template = document.querySelector("#episode-card");
  const episodeCard = template.content.cloneNode(true);

  const nameElement = episodeCard.querySelector(".name");
  nameElement.textContent = episode.name;

  const episodeCodeElement = episodeCard.querySelector(".episode-code");
  const episodeCode = formatEpisodeCode(episode.season, episode.number);
  episodeCodeElement.textContent = episodeCode;

  const episodeImage = episodeCard.querySelector(".image");
  episodeImage.src = episode.image.medium;

  const summaryElement = episodeCard.querySelector(".summary");
  summaryElement.innerHTML = episode.summary;

  return episodeCard;
}

function setup() {
  const episodes = getAllEpisodes();
  renderEpisodes(episodes);
}

window.onload = setup;
