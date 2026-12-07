//You can edit ALL of the code here

const state = {
  allEpisodes: [],
  searchTerm: "",
};
const rootElem = document.getElementById("root");
const episodeCard = document.getElementById("episodes-template");
const searchInput = document.getElementById("search-item");
const episodesCount = document.getElementById("episode-count");
function makePageForEpisodes(episodeList) {
  const filmCard = episodeCard.content.cloneNode(true);
  const season = String(episodeList.season).padStart(2, 0);
  const episode = String(episodeList.number).padStart(2, 0);

  filmCard.querySelector("h3").textContent =
    `${episodeList.name}-S${season}E${episode}`;
  const imgMedium = filmCard.querySelector(".episode-image");

  imgMedium.src = episodeList.image.medium;
  imgMedium.alt = episodeList.name;

  filmCard.querySelector(".episode-summary").innerHTML = episodeList.summary;

  return filmCard;
}
function setup() {
  state.allEpisodes = getAllEpisodes();
  render();
}

function render() {
  const filterEpisodes = state.allEpisodes.filter(function (episode) {
    return (
      String(episode.name)
        .toLowerCase()
        .includes(String(state.searchTerm).toLowerCase()) ||
      String(episode.summary)
        .toLowerCase()
        .includes(String(state.searchTerm).toLowerCase())
    );
  });
  episodesCount.textContent = `Displaying ${filterEpisodes.length}/${state.allEpisodes.length} episodes`;
  const filmCards = filterEpisodes.map(makePageForEpisodes);
  rootElem.append(...filmCards);
}

searchInput.addEventListener("keyup", function () {
  state.searchTerm = searchInput.value;
  rootElem.innerHTML = "";
  render();
});

window.onload = setup;
