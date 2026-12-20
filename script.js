// You can edit ALL of the code here
//Add a `select` element to your page so the user can choose a show.

const state = {
  allShows: [],
  allEpisodes: [],
  searchTerm: "",
  episodeCache: {},
};

let requestSequence = 0;
let popupTimer = null;

// Fetch show
async function fetchShow() {
  if (state.allShows.length === 0) {
    const url = "https://api.tvmaze.com/shows";
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch shows");
    }
    state.allShows = await response.json();
  }
}

async function setup() {
  try {
    showMessage("Please wait while we load...", "loading");
    await fetchShow();

    if (state.allShows.length === 0) {
      showMessage("No shows available. Please try again.", "error");
    } else {
      populateShowSelect();
      render();
      const sortedShows = getShowsSorted(state.allShows);
      if (sortedShows.length > 0) {
        const firstShowId = String(sortedShows[0].id);
        showSelect.value = firstShowId;
        await loadEpisode(firstShowId);
      }
      showMessage("Show successfully loaded", "success");
    }
  } catch (error) {
    state.allShows = [];
    if (showsContainer) showsContainer.replaceChildren();
    showMessage("An error occurred while loading.Please try again", "error");
    console.error(error);
  }
}

const homePage = document.getElementById("home-page");
const showSearch = document.getElementById("search-show");
const showsContainer = document.getElementById("shows-container");
const showsTemplate = document.getElementById("shows-template");
const rootElem = document.getElementById("root");
const episodeCard = document.getElementById("episodes-template");
const episodeSearch = document.getElementById("search-item");
const episodesCount = document.getElementById("episode-count");
const showsCount = document.getElementById("show-count");
const episodeSelect = document.getElementById("episode-select");
const showSelect = document.getElementById("show-select");
const header = document.querySelector("header");
const backToShows = document.getElementById("back-to-shows");
const showFilterSelect = document.getElementById("show-filter-select");

// creat an Episode card
function makePageForEpisodes(episodeList) {
  const filmCard = episodeCard.content.cloneNode(true);
  filmCard.querySelector(".episode-title").textContent =
    `${episodeList.name} - ${formatEpisodeCode(episodeList)}`;
  const imgMedium = filmCard.querySelector(".episode-image");
  if (episodeList.image && episodeList.image.medium) {
    imgMedium.src = episodeList.image.medium;
    imgMedium.alt = episodeList.name;
    imgMedium.style.display = "";
  } else {
    imgMedium.removeAttribute("src");
    imgMedium.alt = `${episodeList.name} (no image available)`;
    imgMedium.style.display = "none";
  }
  filmCard.querySelector(".episode-summary").innerHTML =
    episodeList.summary ?? "";
  filmCard.querySelector(".episode-card").id = episodeList.id;

  return filmCard;
}
// render Show page and episode page
function render() {
  if (homePage && homePage.style.display !== "none") {
    showRender();
  } else {
    episodeRender();
  }
}

// render show page
function showRender() {
  const sortedShows = getShowsSorted(state.allShows);
  const filterShows = sortedShows.filter(function (show) {
    return (
      String(show.name).toLowerCase().includes(state.searchTerm) ||
      show.genres.some(function (genre) {
        return genre.toLowerCase().includes(state.searchTerm);
      }) ||
      String(show.summary).toLowerCase().includes(state.searchTerm)
    );
  });
  if (filterShows.length === 0 && state.searchTerm) {
    showMessage(" No shows found. Please try again.", "error");
  }
  showsCount.textContent = `Found ${state.searchTerm ? filterShows.length : state.allShows.length} shows`;
  populateHomeShowSelect(filterShows);
  const showCards = filterShows.map(makePageForShows);
  showsContainer.replaceChildren(...showCards);
}

//render episode page
function episodeRender() {
  const filterEpisodes = state.allEpisodes.filter(function (episode) {
    return (
      String(episode.name).toLowerCase().includes(state.searchTerm) ||
      String(episode.summary).toLowerCase().includes(state.searchTerm)
    );
  });
  if (filterEpisodes.length === 0 && state.searchTerm) {
    showMessage(" No shows found. Please try again.", "error");
  }
  episodesCount.textContent = `Displaying ${filterEpisodes.length}/${state.allEpisodes.length} episodes`;

  const filmCards = filterEpisodes.map(makePageForEpisodes);
  rootElem.replaceChildren(...filmCards);
}

// eventListner for episode search
episodeSearch.addEventListener("input", function () {
  state.searchTerm = episodeSearch.value.toLowerCase().trim();
  render();
  window.scrollTo({
    top: 0,
    behavior: "instant",
  });
});

//eventListner for show select
showSelect.addEventListener("change", async function () {
  clearSearch();
  episodeSelect.replaceChildren();
  await loadEpisode(showSelect.value);
  render();
  window.scrollTo({
    top: 0,
    behavior: "instant",
  });
});

//eventListner for episode select
episodeSelect.addEventListener("change", function () {
  clearSearch();
  render();
  if (!episodeSelect.value) return;
  const selectedEpisode = document.getElementById(episodeSelect.value);
  if (selectedEpisode) {
    selectedEpisode.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
});

// eventListner for search input
showSearch.addEventListener("input", function () {
  state.searchTerm = showSearch.value.toLowerCase().trim();
  render();
});

//Fetch episode
async function getEpisode(showId) {
  const stringShowId = String(showId);
  if (state.episodeCache[stringShowId]) {
    return state.episodeCache[stringShowId];
  }
  const response = await fetch(
    `https://api.tvmaze.com/shows/${stringShowId}/episodes`,
  );
  if (!response.ok) {
    throw new Error("Failed to fetch episodes ");
  }
  const episodes = await response.json();
  state.episodeCache[stringShowId] = episodes;
  return episodes;
}

// use the episodes fetched
async function loadEpisode(showId) {
  const currentSeq = ++requestSequence;
  clearEpisodeDisplay();
  showMessage("Please wait while we load...", "loading");

  try {
    const episodes = await getEpisode(showId);
    if (currentSeq !== requestSequence) {
      return;
    }
    state.allEpisodes = episodes;

    if (state.allEpisodes.length === 0) {
      clearEpisodeDisplay();
      showMessage("No episodes are available", "error");
    } else {
      populateEpisodeSelect();
      render();
      showMessage("Episodes Loaded succesfully", "success");
    }
  } catch (error) {
    if (currentSeq !== requestSequence) return;
    clearEpisodeDisplay();
    showSelect.replaceChildren();
    showMessage(
      "An error occurred while loading episodes. Please try again.",
      "error",
    );
    console.error(error);
  }
}

// clears episode page
function clearEpisodeDisplay() {
  state.allEpisodes = [];
  episodeSelect.replaceChildren();
  rootElem.replaceChildren();
  episodesCount.textContent = "Displaying 0/0 episodes";
}

//sort show in alphabetical order
function getShowsSorted(shows) {
  return [...shows].sort(function (a, b) {
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
}

// clear search values
function clearSearch() {
  episodeSearch.value = "";
  showSearch.value = "";
  state.searchTerm = "";
}

// populates show in the select on episode page
function populateShowSelect() {
  const sortedShows = getShowsSorted(state.allShows);
  const options = sortedShows.map(function (show) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = `${show.name}`;
    return option;
  });
  showSelect.append(...options);
}

// populates episodes in the select on episode page
function populateEpisodeSelect() {
  episodeSelect.replaceChildren();
  const options = state.allEpisodes.map(function (episode) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;
    return option;
  });

  episodeSelect.append(...options);
}
// formats the seasons and episodes number
function formatEpisodeCode({ season, number }) {
  const paddedSeason = String(season).padStart(2, "0");
  const paddedNumber = String(number).padStart(2, "0");
  return `S${paddedSeason}E${paddedNumber}`;
}
// shows message of error, success, and loading
function showMessage(message, type) {
  const popUp = document.getElementById("status-popup");
  if (popUp) {
    clearTimeout(popupTimer);
    popUp.className = type;
    popUp.textContent = message;
    popUp.style.display = "block";
    if (type === "success" || type === "error") {
      clearTimeout(popupTimer);
      popupTimer = setTimeout(() => {
        popUp.style.display = "none";
      }, 2000);
    }
  }
}

// makes card for show page
function makePageForShows(movieList) {
  const showCard = showsTemplate.content.cloneNode(true);
  const imgMedium = showCard.querySelector(".show-image");
  if (movieList.image && movieList.image.medium) {
    imgMedium.src = movieList.image.medium;
    imgMedium.alt = movieList.name;
    imgMedium.style.display = "";
  } else {
    imgMedium.removeAttribute("src");
    imgMedium.alt = `${movieList.name} (no image available)`;
    imgMedium.style.display = "none";
  }
  showCard.querySelector(".show-name").textContent = movieList.name;
  showCard.querySelector(".show-name").dataset.showId = movieList.id;
  showCard.querySelector(".show-summary").innerHTML = movieList.summary ?? "";
  showCard.querySelector(".show-genres").textContent =
    `Genres: ${(movieList.genres || []).join(", ")}`;
  showCard.querySelector(".show-status").textContent =
    `Status: ${movieList.status ?? "unknown"}`;
  showCard.querySelector(".show-rating").textContent =
    `Rating: ${movieList.rating?.average ?? "N?A"}`;
  showCard.querySelector(".show-runtime").textContent =
    `Runtime: ${movieList.runtime ?? "N/A"}`;
  return showCard;
}
// eventListner for choosing a show from a show card
showsContainer.addEventListener("click", async function (event) {
  const showName = event.target.closest(".show-name");
  if (!showName) return;
  clearSearch();
  const showId = showName.dataset.showId;
  homePage.style.display = "none";
  rootElem.style.display = "grid";
  header.style.display = "block";
  showSelect.value = showId;
  await loadEpisode(showId);
  render();
  window.scrollTo({
    top: 0,
    behavior: "instant",
  });
});

//populate select with shows in the show page
function populateHomeShowSelect(filterShows) {
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select show";
  placeholder.disabled = true;
  placeholder.selected = true;
  showFilterSelect.replaceChildren();
  const options = filterShows.map((show) => {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    return option;
  });

  showFilterSelect.replaceChildren(placeholder, ...options);
}

//eventListner for choosing a show from select in a show page
showFilterSelect.addEventListener("change", async function () {
  clearSearch();
  const showId = showFilterSelect.value;
  showSelect.value = showId;
  homePage.style.display = "none";
  rootElem.style.display = "grid";
  header.style.display = "block";
  window.scrollTo({
    top: 0,
    behavior: "instant",
  });
  await loadEpisode(showId);
  render();
});

// eventListner for swiching back to show page from episode page
backToShows.addEventListener("click", function () {
  rootElem.style.display = "none";
  header.style.display = "none";
  homePage.style.display = "block";
  clearSearch();
  render();
});

window.onload = setup;
