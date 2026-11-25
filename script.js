//You can edit ALL of the code here
function setup() {
  const allEpisodes = getOneEpisode();
  makePageForEpisodes(allEpisodes);
}
const rootElem = document.getElementById("root");
const episodeCard = document.getElementById("episodes-template");

function makePageForEpisodes(episodeList) {
  const template = episodeCard.content.cloneNode(true);
  const season = String(episodeList.season).padStart(2, 0);
  const episode = String(episodeList.number).padStart(2, 0);

  template.querySelector("h3").textContent =
    `${episodeList.name}-S${season}E${episode}`;
  const imgMedium = template.querySelector(".episode-image");
  console.log(imgMedium);
  imgMedium.src = episodeList.image.medium;

  template.querySelector("p").textContent = episodeList.summary;
  rootElem.appendChild(template);
}

window.onload = setup;
