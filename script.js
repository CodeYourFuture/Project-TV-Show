//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
  for (const episode of episodeList) {
    const filmCard = document.createElement("div");
    rootElem.appendChild(filmCard);
    const filmTitle = document.createElement("h3");
    filmTitle.textContent = episode.name;
    filmCard.appendChild(filmTitle);
    const filmSeason = document.createElement("h3");
    filmSeason.textContent = episode.season;
    filmCard.appendChild(filmSeason);
  }
}

window.onload = setup;

// const filmTitle = document.createElement("h3");
// filmTitle.textContent = episode.name;
// console.log(filmTitle);

// document.body.appendChild(filmCard);
