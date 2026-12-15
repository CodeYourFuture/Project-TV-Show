//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");

  rootElem.textContent = "";

  episodeList.forEach(function (episode) {
    const card = document.createElement("article");

    const heading = document.createElement("h2");
    heading.textContent = `${episode.name} - ${getEpisodeCode(episode)}`;
    // Add the episode image
    const image = document.createElement("img");
    image.src = episode.image.medium;
    image.alt = `Scene from ${episode.name}`;

    //summary
    const summary = document.createElement("p");

    const parsedSummary = new DOMParser().parseFromString(
      episode.summary || "",
      "text/html",
    );

    summary.textContent = parsedSummary.body.textContent;

    card.appendChild(heading);
    card.appendChild(image);
    card.appendChild(summary);
    rootElem.appendChild(card);
  });
}
function getEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");

  return `S${season}E${number}`;
}

window.onload = setup;
