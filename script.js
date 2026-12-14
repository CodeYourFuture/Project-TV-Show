//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");

  rootElem.innerHTML = "";

  for (const episode of episodeList) {
    const episodeCode = `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;

    const episodeContainer = document.createElement("div");

    episodeContainer.innerHTML = `
    <h2>${episode.name}</h2>
    <h3>${episodeCode}</h3>
    <img src="${episode.image.medium}" alt="${episode.name}" />
    <p>${episode.summary}</p>
    <a href="${episode.url}" target="_blank">View on TVMaze</a>
  `;

    rootElem.appendChild(episodeContainer);
  }
}

window.onload = setup;
