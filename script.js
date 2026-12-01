//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  for (const episode of allEpisodes) {
    makePageForEpisodes(episode);
  }
}

function makePageForEpisodes(episodeList) {
  const oneElement = document.getElementById("root");
  const card = document.createElement("section");
  card.classList.add("episode-card");
  const title = document.createElement("h2");
  title.classList.add("episode-title");

  const photo = document.createElement("img");
  photo.classList.add("episode-image");
  const description = document.createElement("p");
  const link = document.createElement("a");

  title.textContent = `${episodeList.name} S${episodeList.season.toString().padStart(2, "0")}E${episodeList.number.toString().padStart(2, "0")}`;
  photo.src = episodeList.image.medium;
  description.innerHTML = episodeList.summary;
  link.textContent = "TVMaze.com";
  link.href = episodeList.url;
  oneElement.appendChild(card);
  card.appendChild(title);
  card.appendChild(photo);
  card.appendChild(description);
  card.appendChild(link);
}

window.onload = setup;
