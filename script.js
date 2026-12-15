// You can edit ALL of the code here
//Add a `select` element to your page so the user can choose a show.

const state = {
  allShows: [],
  allEpisodes: [],
  searchTerm: "",
  episodeCache: {},
};

async function setup() {
  const url = "https://api.tvmaze.com/shows";
  const fetchShows = async () => {
    try {
      showMessage("Please wait while we load...", "loading");
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("failed to fetch data");
      }
      const shows = await response.json();
      state.allShows = shows;
      render();
      populateShowSelector();
      if (state.allShows.length > 0) {
        showSelector.value = state.allShows[0].id;

        // Load episodes of the selected show
        await loadEpisode(showSelector.value);
      }

      showMessage("Show successfully loaded", "success");
    } catch (error) {
      showMessage("An error occurred while loading.Please try again", "error");
      console.error(error);
    } finally {
    }
  };
  fetchShows();
}

const rootElem = document.getElementById("root");
const episodeCard = document.getElementById("episodes-template");
const searchInput = document.getElementById("search-item");
const episodesCount = document.getElementById("episode-count");
const showsCount = document.getElementById("show-count");
const episodeSelector = document.getElementById("episode-selector");
const showSelector = document.getElementById("show-selector");

function makePageForEpisodes(episodeList) {
  const filmCard = episodeCard.content.cloneNode(true);

  filmCard.querySelector(".episode-title").textContent =
    `${episodeList.name} - ${formatEpisodeCode(episodeList)}`;

  const imgMedium = filmCard.querySelector(".episode-image");
  imgMedium.src = episodeList.image.medium;
  imgMedium.alt = episodeList.name;

  filmCard.querySelector(".episode-summary").innerHTML = episodeList.summary;

  filmCard.querySelector(".episode-card").id = episodeList.id;

  return filmCard;
}

function render() {
  if (homePage.style.display !== "none") {
    console.log(state.allShows.map((show) => show.name));
    const filterShows = state.allShows.filter(function (show) {
      return (
        String(show.name).toLowerCase().includes(state.searchTerm) ||
        show.genres.some(function (genre) {
          return genre.toLowerCase().includes(state.searchTerm);
        }) ||
        String(show.summary).toLowerCase().includes(state.searchTerm)
      );
    });

    showsCount.textContent = `Found ${filterShows.length} shows`;
    populateHomeShowSelector(filterShows);
    const showCards = filterShows.map(makePageForShows);
    showsContainer.replaceChildren(...showCards);
  } else {
    const filterEpisodes = state.allEpisodes.filter(function (episode) {
      return (
        String(episode.name)
          .toLowerCase()
          .includes(state.searchTerm.toLowerCase()) ||
        String(episode.summary)
          .toLowerCase()
          .includes(state.searchTerm.toLowerCase())
      );
    });

    episodesCount.textContent = `Displaying ${filterEpisodes.length}/${state.allEpisodes.length} episodes`;

    const filmCards = filterEpisodes.map(makePageForEpisodes);
    rootElem.replaceChildren(...filmCards);
  }
}

searchInput.addEventListener("input", function () {
  state.searchTerm = searchInput.value;
  render();
});

showSelector.addEventListener("change", async function () {
  searchInput.value = "";
  state.searchTerm = "";
  episodeSelector.replaceChildren();
  await loadEpisode(showSelector.value);
  render();
  window.scrollTo({
    top: 0,
    behavior: "instant",
  });
});

episodeSelector.addEventListener("change", function () {
  searchInput.value = "";
  state.searchTerm = "";
  render();

  const selectedEpisode = document.getElementById(episodeSelector.value);

  if (selectedEpisode) {
    selectedEpisode.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
});

const showSearch = document.getElementById("search-show");
showSearch.addEventListener("input", function () {
  state.searchTerm = showSearch.value.toLowerCase().trim();
  render();
});

async function loadEpisode(showId) {
  console.log("idd of", showId);
  console.log("statelength", state.allEpisodes.length);
  try {
    if (!state.episodeCache[showId]) {
      const response = await fetch(
        `https://api.tvmaze.com/shows/${showId}/episodes`,
      );

      if (!response.ok) {
        throw new Error("failed to fetch episodes");
      }

      const episodes = await response.json();
      console.log(episodes);

      state.episodeCache[showId] = episodes;
    }
    state.allEpisodes = state.episodeCache[showId];
    populateEpisodeSelector();
  } catch (error) {
    showMessage(
      "An error occurred while loading episodes. Please refresh the page.",
      "error",
    );
    console.error(error);
  }
}

function populateShowSelector() {
  const sortedShows = [...state.allShows].sort(function (a, b) {
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
  const options = sortedShows.map(function (show) {
    const option = document.createElement("option");
    console.log(option.value);
    option.value = show.id;
    option.textContent = `${show.name}`;
    return option;
  });

  showSelector.append(...options);
}

function populateEpisodeSelector() {
  episodeSelector.replaceChildren(); //Clear old episode options
  const options = state.allEpisodes.map(function (episode) {
    const option = document.createElement("option");
    console.log(option.value, "option value in populate eisode");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;

    return option;
  });

  episodeSelector.append(...options);
}

function formatEpisodeCode({ season, number }) {
  const paddedSeason = String(season).padStart(2, "0");
  const paddedNumber = String(number).padStart(2, "0");

  return `S${paddedSeason}E${paddedNumber}`;
}

function showMessage(message, type) {
  let popupTimer;
  const popUp = document.getElementById("status-popup");
  if (!popUp) {
    clearTimeout(popupTimer);
  }

  popUp.className = type;
  popUp.textContent = message;
  popUp.style = "block";
  if (type === "success") {
    popupTimer = setTimeout(() => {
      popUp.style.display = "none";
    }, 1000);
  }
}

const showsContainer = document.getElementById("shows-container");
console.log(showsContainer);
const showsTemplate = document.getElementById("shows-template");
console.log(showsTemplate);

function makePageForShows(movieList) {
  console.log(showsTemplate);
  const showCard = showsTemplate.content.cloneNode(true);
  const imgMedium = showCard.querySelector(".show-image");
  imgMedium.src = movieList.image.medium;
  imgMedium.alt = movieList.name;
  showCard.querySelector(".show-name").textContent = movieList.name;
  showCard.querySelector(".show-name").dataset.showId = movieList.id;
  showCard.querySelector(".show-summary").innerHTML = movieList.summary;
  showCard.querySelector(".show-genres").textContent =
    `Genres: ${movieList.genres?.join(", ")}`;
  showCard.querySelector(".show-status").textContent =
    `Status: ${movieList.status}`;
  showCard.querySelector(".show-rating").textContent =
    `Rating: ${movieList.rating.average}`;
  showCard.querySelector(".show-runtime").textContent =
    `Runtime: ${movieList.runtime}`;
  return showCard;
}
const header = document.querySelector("header");
showsContainer.addEventListener("click", async function (event) {
  const showName = event.target.closest(".show-name");
  if (!showName) return;
  state.searchTerm = "";
  const showId = showName.dataset.showId;
  document.getElementById("home-page").style.display = "none";
  rootElem.style.display = "grid";
  header.style.display = "block";
  showSelector.value = showId;
  await loadEpisode(showId);
  console.log("option in dropdown", episodeSelector.options.length);
  render();
});

const homeShowSelector = document.getElementById("home-show-selector");
function populateHomeShowSelector(filterShows) {
  homeShowSelector.replaceChildren();
  filterShows.forEach((show) => {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    homeShowSelector.appendChild(option);
  });
}

const backToShows = document.getElementById("back-to-shows");
const homePage = document.getElementById("home-page");
backToShows.addEventListener("click", function (event) {
  rootElem.style.display = "none";
  header.style.display = "none";
  homePage.style.display = "block";
  state.searchTerm = "";
  showSearch.value = "";
  render();
});

window.onload = setup;
