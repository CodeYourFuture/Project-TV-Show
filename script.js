//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
}

window.onload = setup;
// set up film card in the uI
// set up title
// title for the film card
/// film card to the dom

const filmCard = document.createElement("section");
const title = document.createElement("h1");
filmCard.textContent = film.title;
filmCard.AppendChild(title);

document.body.appendChild(filmCard);
