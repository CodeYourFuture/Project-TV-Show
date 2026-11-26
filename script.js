//You can edit ALL of the code here
//function setup() {
// const allEpisodes = getOneEpisode();
//makePageForEpisodes(allEpisodes);
//}
const rootElem = document.getElementById("root");
const episodeCard = document.getElementById("episodes-template");

function makePageForEpisodes(episodeList) {
  const filmCard = episodeCard.content.cloneNode(true);
  const season = String(episodeList.season).padStart(2, 0);
  const episode = String(episodeList.number).padStart(2, 0);

  filmCard.querySelector("h3").textContent =
    `${episodeList.name}-S${season}E${episode}`;
  const imgMedium = filmCard.querySelector(".episode-image");

  imgMedium.src = episodeList.image.medium;

  filmCard.querySelector(".episode-summary").textContent = episodeList.summary;

  return filmCard;
}
function setup() {
  const allEpisodes = getAllEpisodes();

  const filmCards = allEpisodes.map(makePageForEpisodes);
  rootElem.append(...filmCards);
}
window.onload = setup;
