const state = {
  allShows: [],
  allEpisodes: [],
  searchTerm: "",
  showSearchTerm: "",
};

const cache = {};

const episodeSelect = document.getElementById("select-item");
const rootElem = document.getElementById("root");
const searchInput = document.getElementById("search-item");
const episodeTemplate = document.getElementById("episode-template");
const filteredOutput = document.getElementById("filtered-output");
const showSelect = document.getElementById("select-show");
const statusEl = document.getElementById("status");
const backToShows = document.getElementById("back-to-shows");
const searchShowInput = document.getElementById("search-show");
const showFilteredOutput = document.getElementById("show-filtered-output");
const episodeSearchContainer = document.getElementById(
  "episode-search-container",
);

// Fetch data and save it in cache
function fetchWithCache(url) {
  if (!cache[url]) {
    cache[url] = (async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            `Request to ${url} failed with status ${response.status}`,
          );
        }

        const result = await response.json();

        return result;
      } catch (error) {
        delete cache[url];
        throw error;
      }
    })();
  }

  return cache[url];
}

// Get all Shows
async function getAllShows() {
  const url = "https://api.tvmaze.com/shows";
  return await fetchWithCache(url);
}

// Get episodes for a selected Show
async function getEpisodes(showId) {
  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;
  return await fetchWithCache(url);
}

// Format episode code
function formatEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");

  return `S${season}E${number}`;
}

// Empty episode search
function emptySearch() {
  searchInput.value = "";
  state.searchTerm = "";
}

// Display cards
function displayCards(cards) {
  rootElem.append(...cards);
}

// Create an episode card
function makePageForEpisodes(episodeList) {
  const cloneTemplate = episodeTemplate.content.cloneNode(true);

  cloneTemplate.querySelector("h2").textContent =
    `${formatEpisodeCode(episodeList)} - ${episodeList.name}`;

  const episodeImage = cloneTemplate.querySelector("img");

  if (episodeList.image && episodeList.image.medium) {
    episodeImage.src = episodeList.image.medium;
  } else {
    episodeImage.src = "https://placehold.co/300x200?text=No+Image";
  }

  episodeImage.alt = episodeList.name;

  cloneTemplate.querySelector("p").innerHTML =
    episodeList.summary || "No summary available.";

  const section = cloneTemplate.querySelector("section");
  section.id = episodeList.id;

  return cloneTemplate;
}

// Create a card for each show
function createShowCard(show) {
  const card = document.createElement("article");
  card.className = "show-card";

  const details = document.createElement("div");
  details.className = "show-details";

  const title = document.createElement("h2");
  title.textContent = show.name;
  card.appendChild(title);

  const image = document.createElement("img");
  image.src = show.image.medium;
  image.alt = `${show.name} poster`;
  card.appendChild(image);

  const summary = document.createElement("p");
  summary.innerHTML = show.summary || "No summary available";
  card.appendChild(summary);

  const genres = document.createElement("p");
  genres.textContent = (show.genres || []).join(", ");

  const status = document.createElement("span");
  status.textContent = show.status || "No status available";

  const rating = document.createElement("p");
  rating.textContent = show.rating?.average ?? "N/A";

  const runTime = document.createElement("p");
  runTime.textContent = show?.runtime ?? "N/A";

  details.append(genres, status, rating, runTime);
  card.appendChild(details);

  title.addEventListener("click", () => {
    const showId = show.id;
    showSelect.value = showId;
    fetchEpisodes();
  });

  return card;
}

// Populate show dropdown
function populateShowSelect() {
  showSelect.replaceChildren();

  state.allShows.sort((a, b) => a.name.localeCompare(b.name));

  state.allShows.forEach((show) => {
    const option = document.createElement("option");

    option.value = show.id;
    option.textContent = show.name;

    showSelect.appendChild(option);
  });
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

// Render episodes
function render() {
  rootElem.replaceChildren();

  episodeSearchContainer.style.display = "block";
  episodeSelect.style.display = "block";
  searchShowInput.style.display = "none";

  filteredOutput.style.display = "inline";
  showFilteredOutput.style.display = "none";

  const filteredFilms = state.allEpisodes.filter((episode) => {
    const name = (episode.name || "").toLowerCase();
    const summary = (episode.summary || "").toLowerCase();

    return (
      name.includes(state.searchTerm) || summary.includes(state.searchTerm)
    );
  });

  filteredOutput.textContent = `Displaying ${filteredFilms.length} of ${state.allEpisodes.length}`;

  const filmCards = filteredFilms.map(makePageForEpisodes);

  displayCards(filmCards);
}

// Render shows
function renderShow() {
  rootElem.replaceChildren();

  episodeSearchContainer.style.display = "none";
  episodeSelect.style.display = "none";

  searchShowInput.style.display = "block";

  showFilteredOutput.style.display = "inline";
  filteredOutput.style.display = "none";

  episodeSelect.replaceChildren();

  emptySearch();

  const filteredShow = state.allShows.filter((show) => {
    const title = (show.name || "").toLowerCase();
    const genres = (show.genres || []).join(" ").toLowerCase();
    const summary = (show.summary || "").toLowerCase();

    return (
      title.includes(state.showSearchTerm) ||
      genres.includes(state.showSearchTerm) ||
      summary.includes(state.showSearchTerm)
    );
  });

  showFilteredOutput.textContent = `Displaying ${filteredShow.length} of ${state.allShows.length}`;

  const showCards = filteredShow.map(createShowCard);

  displayCards(showCards);
}

// Display episodes
function displayEpisodes() {
  populateEpisodeSelect();
  render();
  backToShows.style.display = "block";
}

// Fetch episodes
async function fetchEpisodes() {
  emptySearch();

  const showId = showSelect.value;
  if (!showId) return;

  try {
    statusEl.style.display = "block";
    statusEl.textContent = "Loading episodes...";

    state.allEpisodes = await getEpisodes(showId);

    displayEpisodes();

    statusEl.style.display = "none";
  } catch (error) {
    statusEl.style.display = "block";
    statusEl.textContent = "Unable to load episodes. Please try again.";
    console.error("Episode loading error:", error);
  }
}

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
function searchEpisodes() {
  state.searchTerm = searchInput.value.toLowerCase().trim();
  render();
}

// Search shows
function searchShows() {
  state.showSearchTerm = searchShowInput.value.toLowerCase().trim();
  renderShow();
}

// Back to shows
function goBackToShows(event) {
  event.preventDefault();

  searchShowInput.value = "";
  state.showSearchTerm = "";

  renderShow();

  backToShows.style.display = "none";
}

// Setup the application
async function setup() {
  try {
    statusEl.textContent = "Loading movies...";

    state.allShows = await getAllShows();
    renderShow();

    populateShowSelect();

    statusEl.style.display = "none";
  } catch (error) {
    statusEl.style.display = "block";
    statusEl.textContent =
      "Oops! Something went wrong. Please try again later.";

    console.error("Setup error:", error);
  }
}

// Event listeners
showSelect.addEventListener("change", fetchEpisodes);
episodeSelect.addEventListener("change", selectedFilm);
searchInput.addEventListener("input", searchEpisodes);
searchShowInput.addEventListener("input", searchShows);
backToShows.addEventListener("click", goBackToShows);

// Start application
window.onload = setup;
