//You can edit ALL of the code here
function setup() {
  fetch("https://api.tvmaze.com/shows/82/episodes")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load episodes");
      }
      return response.json();
    })
    .then((episodes) => {
      makePageForEpisodes(episodes);
    })
    .catch((error) => {
      alert("Sorry, we couldn't load the episodes.");
    });
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";
  document.getElementById("episode-count").textContent =
    `Got ${episodeList.length}/73 episode(s)`;

  for (const film of episodeList) {
    const filmCard = createFilmCard(film);
    rootElem.appendChild(filmCard);
  }
}

function SelectEpisode(episodeList) {
  const selector = document.getElementById("episode-selector");
  episodeList.forEach((film) => {
    const option = document.createElement("option");
    const season = String(film.season).padStart(2, "0");
    const episode = String(film.number).padStart(2, "0");

    option.textContent = `S${season}E${episode} - ${film.name}`;
    option.value = film.id;
    selector.appendChild(option);
  });
  selector.addEventListener("change", () => {
    const selectedValue = selector.value;
    if (selectedValue === "all") {
      makePageForEpisodes(episodeList);
    } else {
      const filteredEpisodes = episodeList.filter((film) => {
        return String(film.id) === selectedValue;
      });
      makePageForEpisodes(filteredEpisodes);
    }
  });
}

function searchEpisode(episodeList) {
  const inputSearch = document.getElementById("q");
  inputSearch.addEventListener("input", () => {
    const inputValue = inputSearch.value.toLowerCase();
    const filteredEpisodes = episodeList.filter((film) => {
      return film.name.toLowerCase().includes(inputValue);
    });
    makePageForEpisodes(filteredEpisodes);
  });
}

function createFilmCard(film) {
  const filmCard = document
    .getElementById("film-template")
    .content.cloneNode(true);
  const season = String(film.season).padStart(2, "0");
  const episode = String(film.number).padStart(2, "0");

  filmCard.querySelector("h3").textContent =
    `${film.name} - S${season}E${episode}`;
  filmCard.querySelector("p").textContent = `Runtime: ${film.runtime} min`;
  filmCard.querySelector("img").src = film.image.medium;
  filmCard.querySelector("img").alt = film.name;

  filmCard.querySelector(".summary").innerHTML = film.summary;
  return filmCard;
}
//   for (const episode of episodeList) {
//     const season = String(episode.season);
//     const number = String(episode.number);
//     const episodeCode = `S${season.padStart(2, "0")}E${number.padStart(2, "0")}`;

//     const filmCard = document.createElement("div");
//     //class added for easier styling in the future
//     filmCard.classList.add("film-card");
//     rootElem.appendChild(filmCard);
//     const filmTitle = document.createElement("h3");
//     filmTitle.textContent = episode.name;
//     filmCard.appendChild(filmTitle);
//     const filmSeason = document.createElement("p");
//     filmSeason.textContent = episodeCode;
//     filmCard.appendChild(filmSeason);
//     const filmRuntime = document.createElement("p");
//     filmRuntime.textContent = `Runtime: ${episode.runtime} min`;
//     filmCard.appendChild(filmRuntime);
//     const filmImage = document.createElement("img");
//     filmImage.src = episode.image.medium;
//     // Alt added
//     filmImage.alt = episode.name;
//     filmCard.appendChild(filmImage);
//     // Added belows (You forgot about summary Hugh)
//     const filmSummary = document.createElement("p");
//     filmSummary.innerHTML = episode.summary;
//     filmCard.appendChild(filmSummary);
//   }
// }

window.onload = setup;

// const filmTitle = document.createElement("h3");
// filmTitle.textContent = episode.name;
// console.log(filmTitle);

// document.body.appendChild(filmCard);
