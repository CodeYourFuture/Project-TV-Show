//You can edit ALL of the code here
function setup() {
  const oneEpisodes = getOneEpisode();
  makePageForEpisodes(oneEpisodes);
}

function makePageForEpisodes(episodeList) {
  const oneElement = document.getElementById("root");
  const card = document.createElement("section");
  const title = document.createElement("h2");
  const photo = document.createElement("img");
  const description = document.createElement("p");
  const link = document.createElement("a");

  title.textContent = `${episodeList.name} S${episodeList.season.toString().padStart(2, "0")}E${episodeList.number.toString().padStart(2, "0")}`;
  photo.src = episodeList.image.medium;
  description.textContent = episodeList.summary
    .replace("<p>", "")
    .replace("</p>", "");
  link.textContent = "TVMaze.com";
  link.href = episodeList.url;
  oneElement.appendChild(card);
  card.appendChild(title);
  card.appendChild(photo);
  card.appendChild(description);
  card.appendChild(link);
}

window.onload = setup;
