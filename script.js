const state = {
  allMovies: [],
  allEpisodes: [],
  searchTerm: "",
};

const cache = {};
const episodeCache = {};

const episodeSelect = document.getElementById("select-item");
const rootElem = document.getElementById("root");
const episodePage = document.getElementById("episode-page");
const searchInput = document.getElementById("search-item");
const episodeTemplate = document.getElementById("episode-template");
const filteredOutput = document.getElementById("filtered-output");
const movieSelect = document.getElementById("select-movie");
const status = document.getElementById("status");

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

// Get all movies
async function getAllMovies() {
  const url = "https://api.tvmaze.com/shows";
  return await fetchWithCache(url);
}

// Setup the application
async function setup() {
  try {
    status.textContent = "Loading movies...";

    state.allMovies = await getAllMovies();

    // Populate movie dropdown
    populateMovieSelect();

    // Automatically select the first movie
    if (state.allMovies.length > 0) {
      movieSelect.value = state.allMovies[0].id;

      // Fetch episodes of the selected movie
      await fetchEpisodes();
    }

    status.style.display = "none";
  } catch (error) {
    status.style.display = "block";
    status.textContent = "Oops! Something went wrong. Please try again later.";

    console.error("Setup error:", error);
  }
}

// Populate movie dropdown
function populateMovieSelect() {
  movieSelect.replaceChildren();

  state.allMovies.sort((a, b) => a.name.localeCompare(b.name));

  state.allMovies.forEach((movie) => {
    const option = document.createElement("option");

    option.value = movie.id;
    option.textContent = movie.name;

    movieSelect.appendChild(option);
  });
}

// Listen for movie selection
movieSelect.addEventListener("change", fetchEpisodes);

// Fetch episodes
async function fetchEpisodes() {
  emptySearch();

  const movieId = movieSelect.value;

  if (!movieId) return;

  const url = `https://api.tvmaze.com/shows/${movieId}/episodes`;

  try {
    status.style.display = "block";
    status.textContent = "Loading episodes...";

    if (episodeCache[url]) {
      state.allEpisodes = episodeCache[url];
    } else {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Error fetching episodes");
      }

      const episodes = await response.json();

      episodeCache[url] = episodes;
      state.allEpisodes = episodes;
    }

    populateEpisodeSelect();
    render();

    status.style.display = "none";
  } catch (error) {
    status.textContent = "Unable to load episodes. Please try again.";

    console.error("Episode loading error:", error);
  }
}

// Populate episode dropdown
function populateEpisodeSelect() {
  episodeSelect.replaceChildren();

  state.allEpisodes.forEach((episode) => {
    const option = document.createElement("option");

    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;

    episodeSelect.appendChild(option);
  });
}

// Create an episode card
function makePageForEpisodes(episodeList) {
  const cloneTemplate = episodeTemplate.content.cloneNode(true);

  cloneTemplate.querySelector("h2").textContent =
    `${formatEpisodeCode(episodeList)} - ${episodeList.name}`;

  // Handle missing images
  const episodeImage = cloneTemplate.querySelector("img");

  if (episodeList.image && episodeList.image.medium) {
    episodeImage.src = episodeList.image.medium;
  } else {
    episodeImage.src = "https://placehold.co/300x200?text=No+Image";
  }

  episodeImage.alt = episodeList.name;

  // Handle missing summaries
  cloneTemplate.querySelector("p").innerHTML =
    episodeList.summary || "No summary available.";

  const section = cloneTemplate.querySelector("section");

  section.id = episodeList.id;

  return cloneTemplate;
}

// Listen for episode selection
episodeSelect.addEventListener("change", selectedFilm);

// Select an episode from dropdown
function selectedFilm() {
  emptySearch();

  render();

  const selectedId = episodeSelect.value;
  const filmCard = document.getElementById(selectedId);

  filmCard?.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

// Search episodes
searchInput.addEventListener("input", function () {
  state.searchTerm = searchInput.value.toLowerCase().trim();

  render();
});

// Render episodes
function render() {
  rootElem.replaceChildren();

  const filteredFilms = state.allEpisodes.filter((episode) => {
    const name = (episode.name || "").toLowerCase();
    const summary = (episode.summary || "").toLowerCase();

    return (
      name.includes(state.searchTerm) || summary.includes(state.searchTerm)
    );
  });

  filteredOutput.textContent = `Displaying ${filteredFilms.length} of ${state.allEpisodes.length}`;

  const filmCards = filteredFilms.map(makePageForEpisodes);

  rootElem.append(...filmCards);
}

// Empty search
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

// Start application
window.onload = setup;
