const state = {
  allMovies: [],
  allEpisodes: [],
  searchTerm: "",
};

const cache = {};
const episodeCache = {};
const selectEpisode = document.getElementById("select-item");
const rootElem = document.getElementById("root");
const episodePage = document.getElementById("episode-page");
const searchInput = document.getElementById("search-item");
const episodeTemplate = document.getElementById("episode-template");
const filteredOutput = document.getElementById("filtered-output");

// Fetch data and save it in cache
function fetchWithCache(url) {
  if (!cache[url]) {
    cache[url] = fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Request to ${url} failed with status ${response.status}`,
          );
        }
        return response.json();
      })
      .catch((error) => {
        delete cache[url];
        throw error;
      });
  }

  return cache[url];
}

// Get all episodes
async function getAllMovies() {
  const url = "https://api.tvmaze.com/shows";
  return await fetchWithCache(url);
}

// Setup the application
async function setup() {
  const status = document.getElementById("status");
  try {
    state.allMovies = await getAllMovies();
    status.style.display = "none"; //hide the message
    poplateMovieSelect();
    fetchEpisodes();
    render();
  } catch (error) {
    status.textContent = "Oops! Something went wrong. Please try again later.";
    console.error("Failed to load episodes:", error);
  }
}

const selectMovie = document.getElementById("select-movie");
// populate Movie in first select
function poplateMovieSelect() {
  state.allMovies
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((movie) => {
      const option = document.createElement("option");
      option.value = movie.id;
      option.textContent = `${movie.name}`;
      selectMovie.appendChild(option);
      populateEpisodeSelect();
      render();
    });
}
selectMovie.addEventListener("change", fetchEpisodes);

function fetchEpisodes() {
  emptySearch();
  const movieId = selectMovie.value;
  const url = `https://api.tvmaze.com/shows/${movieId}/episodes`;
  if (episodeCache[url]) {
    console.log("data saved in catch:", url);
    state.allEpisodes = episodeCache[url];
    console.log(episodeCache[url]);
    populateEpisodeSelect();
    render();
    return;
  }
  try {
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("there has been error fetching");
        }

        return response.json();
      })
      .then((episode) => {
        episodeCache[url] = episode;
        state.allEpisodes = episode;
        console.log("this is the epsode coming after Fetch", state.allEpisodes);
        populateEpisodeSelect();
        render();
      });
  } catch (error) {
    console.error(error);
  }
}

function populateEpisodeSelect() {
  selectEpisode.replaceChildren();
  console.log("this is what is comin here to the function", state.allEpisodes);
  state.allEpisodes.forEach((episode) => {
    const option = document.createElement("option");
    console.log("episode id", episode.id);
    option.value = episode.id;

    option.textContent = `${formatEpisodeCode(episode)}${episode.name}`;

    selectEpisode.appendChild(option);
  });
}

// Create an episode card
function makePageForEpisodes(episodeList) {
  const cloneTemplate = episodeTemplate.content.cloneNode(true);

  cloneTemplate.querySelector("h2").textContent =
    `${formatEpisodeCode(episodeList)} - ${episodeList.name}`;

  cloneTemplate.querySelector("img").src = episodeList.image.medium;
  console.log(episodeList.image.medium);

  cloneTemplate.querySelector("p").innerHTML = episodeList.summary;

  const section = cloneTemplate.querySelector("section");
  section.id = episodeList.id;

  return cloneTemplate;
}

selectEpisode.addEventListener("change", selectedFilm);

// Select an episode from dropdown
function selectedFilm() {
  emptySearch();
  render();
  const selectedId = selectEpisode.value;
  const filmCard = document.getElementById(selectedId);

  filmCard?.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}
searchInput.addEventListener("keyup", function () {
  state.searchTerm = searchInput.value.toLowerCase().trim();
  render();
});

// Render episodes
function render() {
  rootElem.innerHTML = "";

  const filteredFilms = state.allEpisodes.filter(function (episode) {
    return (
      episode.name.toLowerCase().includes(state.searchTerm) ||
      episode.summary.toLowerCase().includes(state.searchTerm)
    );
  });

  filteredOutput.textContent = `Displaying ${filteredFilms.length} of ${state.allEpisodes.length}`;

  const filmCards = filteredFilms.map(function (episode) {
    return makePageForEpisodes(episode);
  });

  rootElem.append(...filmCards);
}
// empty search
function emptySearch() {
  searchInput.value = "";
  state.searchTerm = "";
}

// Format episode code
function formatEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");

  return `S${season}E${number}`;
}

window.onload = setup;
