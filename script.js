//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.textContent = `Got ${episodeList.length} episode(s)`;
  for (const episode of episodeList) {
    const season = String(episode.season);
    const number = String(episode.number);
    const episodeCode = `S${season.padStart(2, "0")}E${number.padStart(2, "0")}`;

    const filmCard = document.createElement("div");
    rootElem.appendChild(filmCard);
    const filmTitle = document.createElement("h3");
    filmTitle.textContent = episode.name;
    filmCard.appendChild(filmTitle);
    const filmSeason = document.createElement("p");
    filmSeason.textContent = episodeCode;
    filmCard.appendChild(filmSeason);
    const filmRuntime = document.createElement("p");
    filmRuntime.textContent = episode.runtime;
    filmCard.appendChild(filmRuntime);
    const filmImage = document.createElement("img");
    filmImage.src = episode.image.medium;
    filmCard.appendChild(filmImage);
    const filmSummary = document.createElement("p");
    filmSummary.innerHTML = episode.summary;
    filmCard.appendChild(filmSummary);
  }
}

window.onload = setup;

// const filmTitle = document.createElement("h3");
// filmTitle.textContent = episode.name;
// console.log(filmTitle);

// document.body.appendChild(filmCard);
