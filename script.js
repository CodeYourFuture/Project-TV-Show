//You can edit ALL of the code here

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectShow = document.getElementById("select-show");
const selectEpisode = document.getElementById("select-episode");

const state = {
  allEpisodes: [],
  searchTerm: "",
};

function setup() {
  const message = document.getElementById("message");

  message.textContent = "Loading episodes, Please wait...";

  fetchEpisodes()
    .then(function (episodes) {
      state.allEpisodes = episodes;

      document.getElementById("eps-num").textContent = state.allEpisodes.length;

      message.textContent = "";

      makePageForEpisodes(state);
      eventListening(state);
    })
    .catch(function () {
      message.textContent =
        "Sorry, we couldn't load the episodes. Please try again later.";
    });
}

const episodesSource = "https://api.tvmaze.com/shows/82/episodes";

function fetchEpisodes() {
  return fetch(episodesSource).then(function (response) {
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
  selectEpisode.innerHTML = "<option value='all-episodes'>All Episodes</option>";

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

window.onload = setup;
