//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  for (const episode of allEpisodes) {
    makePageForEpisodes(episode);
  }
}

function makePageForEpisodes(episode) {
  const rootElement = document.getElementById("root");
  const card = document.createElement("section");
  card.classList.add("episode-card");
  const title = document.createElement("h2");
  title.classList.add("episode-title");

  const episodeSummary = document.createElement("p");
  const link = document.createElement("a");
  title.textContent = `${episode.name} S${episode.season.toString().padStart(2, "0")}E${episode.number.toString().padStart(2, "0")}`;
  episodeSummary.innerHTML = episode.summary;
  card.appendChild(title);

  if (episode.image && episode.image.medium) {
    const episodeImage = document.createElement("img");
    episodeImage.classList.add("episode-image");
    episodeImage.src = episode.image.medium;
    card.appendChild(episodeImage);
  }

  link.textContent = "TVMaze.com";
  link.href = episode.url;
  rootElement.appendChild(card);

  card.appendChild(episodeSummary);
  card.appendChild(link);
}

window.onload = setup;
