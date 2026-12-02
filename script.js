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
    const filmSeason = document.createElement("p");
    filmSeason.textContent = episode.season;
    filmCard.appendChild(filmSeason);
    const filmNumber = document.createElement("p");
    filmNumber.textContent = episode.number;
    filmCard.appendChild(filmNumber);
    const filmRuntime = document.createElement("p");
    filmRuntime.textContent = episode.runtime;
    filmCard.appendChild(filmRuntime);
    const filmImage = document.createElement("img");
    filmImage.src = episode.image.medium;
    filmCard.appendChild(filmImage);
  }
}

window.onload = setup;

// const filmTitle = document.createElement("h3");
// filmTitle.textContent = episode.name;
// console.log(filmTitle);

// document.body.appendChild(filmCard);
