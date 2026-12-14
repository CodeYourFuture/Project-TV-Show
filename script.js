const episodesContainer = document.getElementById("episodes-container");

function renderEpisodes(episodes) {
  episodesContainer.textContent = `Got ${episodes.length} episode(s)`;
}

function createEpisodeCard(episode) {
  const template = document.querySelector("#episode-card");
  const episodeCard = template.content.cloneNode(true);

  const nameElement = episodeCard.querySelector(".name");
  nameElement.textContent = episode.name;

  const episodeCodeElement = episodeCard.querySelector(".episode-code");
  const seasonNumber = String(episode.season).padStart(2, "0");
  const episodeNumber = String(episode.number).padStart(2, "0");
  const episodeCode = `S${seasonNumber}E${episodeNumber}`;
  episodeCodeElement.textContent = episodeCode;

  const episodeImage = episodeCard.querySelector(".image");
  episodeImage.src = episode.image.medium;

  const summaryElement = episodeCard.querySelector(".summary");
  summaryElement.innerHTML = episode.summary;

  episodesContainer.appendChild(episodeCard);
}

function setup() {
  const episodes = getAllEpisodes();
  renderEpisodes(episodes);
  episodes.forEach(createEpisodeCard);
}

window.onload = setup;
