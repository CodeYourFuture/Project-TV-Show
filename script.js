//You can edit ALL of the code here

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectShow = document.getElementById("select-show");
const selectEpisode = document.getElementById("select-episode");
const message = document.getElementById("message");

const state = {
  allShows: [],
  allEpisodes: [],
  searchTerm: "",
  episodeSource: "",
};

function setup() {
  message.textContent = "Loading shows, Please wait...";

  fetchShows()
    .then(function (shows) {
      function compare(a, b) {
        if (a.name.toUpperCase() < b.name.toUpperCase()) {
          return -1;
        }
        if (a.name.toUpperCase() > b.name.toUpperCase()) {
          return 1;
        }
        return 0;
      }
      shows.sort(compare);

      state.allShows = shows;

      message.textContent = "";

      selectShow.innerHTML = "<option value='shows'>Select a show</option>";

      shows.forEach((show) => {
        selectShow.innerHTML += `<option value='${show.name}'>${show.name}</option>`;
      });
    })
    .catch(function () {
      message.textContent =
        "Sorry, we couldn't load the shows. Please try again later.";
    });

  showSelectListening();
}

const showSource = "https://api.tvmaze.com/shows";

function fetchShows() {
  return fetch(showSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch shows");
    }
    return response.json();
  });
}

function fetchEpisodes() {
  return fetch(state.episodeSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch episodes");
    }
    return response.json();
  });
}

function createEpisodeCode(episode) {
  return `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;
}

function createEpisodeCard(episode) {
  const card = template.content.cloneNode(true);
  const episodeCode = createEpisodeCode(episode);

  card.querySelector("section").id = episodeCode;

  card.querySelector("h3").textContent = `${episode.name} – ${episodeCode}`;
  card.querySelector("p").innerHTML = episode.summary;

  const img = card.querySelector("img");
  img.src = episode.image.medium;
  img.alt = episode.name;

  const link = card.querySelector("a");
  link.href = episode.url;
  link.textContent = "View on TVMaze";
  link.target = "_blank";

  return card;
}

function makePageForEpisodes(state) {
  rootElem.innerHTML = "";
  selectEpisode.innerHTML =
    "<option value='all-episodes'>All Episodes</option>";

  const term = state.searchTerm.toLowerCase();
  const filteredEpisodes = state.allEpisodes.filter(
    (episode) =>
      episode.name.toLowerCase().includes(term) ||
      episode.summary.toLowerCase().includes(term),
  );

  document.getElementById("displayed-eps-num").textContent =
    filteredEpisodes.length;

  filteredEpisodes.forEach((episode) => {
    rootElem.appendChild(createEpisodeCard(episode));
    selectEpisode.innerHTML += `<option value="${createEpisodeCode(episode)}">${createEpisodeCode(episode)} - ${episode.name}</option>`;
  });
}

function eventListening(state) {
  searchBox.value = "";
  searchBox.addEventListener("input", handleSearchInput);
  selectEpisode.addEventListener("change", handleSelect);

  function handleSearchInput(event) {
    state.searchTerm = event.target.value;
    makePageForEpisodes(state);
  }

  function handleSelect(event) {
    const target = document.getElementById(event.target.value);
    if (target) {
      target.scrollIntoView();
    }
  }
}

function showSelectListening() {
  selectShow.addEventListener("change", handleShowSelect);
}

function handleShowSelect(event) {
  message.textContent = "Loading shows, Please wait...";

  const showName = event.target.value;

  if (showName in localStorage) {
    state.allEpisodes = JSON.parse(localStorage.getItem(showName));
    handleEpisodes();
    return;
  }

  let showId = "";

  state.allShows.forEach((show) => {
    if (show.name === showName) {
      showId = show.id;
    }
  });

  if (showId) {
    state.episodeSource = `https://api.tvmaze.com/shows/${showId}/episodes`;

    fetchEpisodes()
      .then(function (episodes) {
        state.allEpisodes = episodes;
        handleEpisodes(state);
        localStorage[showName] = JSON.stringify(state.allEpisodes);
      })
      .catch(function () {
        message.textContent =
          "Sorry, we couldn't load the episodes. Please try again later.";
      });
  } else {
    message.textContent = "";
    document.getElementById("eps-num").textContent = "";
    state.allEpisodes = [];
    makePageForEpisodes(state);
    document.getElementById("displayed-eps-num").textContent = "";
  }
}

function handleEpisodes() {
  document.getElementById("eps-num").textContent = state.allEpisodes.length;
  message.textContent = "";
  makePageForEpisodes(state);
  eventListening(state);
}

window.onload = setup;
