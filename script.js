//You can edit ALL of the code here

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectElem = document.getElementById("select");

function fetchEpisodes() {
  return fetch("https://api.tvmaze.com/shows/82/episodes").then(
    function (data) {
      return data.json();
    },
  );
}

function setup() {
  const state = {
    allEpisodes: getAllEpisodes(),
    searchTerm: "",
  };

  document.getElementById("eps-num").textContent = state.allEpisodes.length;

  makePageForEpisodes(state);
  eventListening(state);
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
  selectElem.innerHTML = "<option value='all-episodes'>All Episodes</option>";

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
    selectElem.innerHTML += `<option value="${createEpisodeCode(episode)}">${createEpisodeCode(episode)} - ${episode.name}</option>`;
  });
}

function eventListening(state) {
  searchBox.addEventListener("input", handleSearchInput);
  selectElem.addEventListener("change", handleSelect);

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
