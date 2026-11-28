//You can edit ALL of the code here
function setup() {
  const state = {
    allEpisodes: getAllEpisodes(),
    searchTerm: "",
  };

  document.getElementById("eps-num").innerText = `${getAllEpisodes().length}`;

  makePageForEpisodes(state);
  eventListening(state);
}

function createTvCard(episode) {
  const template = document.getElementById("tv-show-card");
  const card = template.content.cloneNode(true);
  const episodeCode = createEpisodeCode(episode);

  card.querySelector("section").id = episodeCode;

  card.querySelector("h3").textContent =
    `${episode.name} – ${episodeCode}`;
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

function createEpisodeCode(episode) {
  return `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`
}

function makePageForEpisodes(state) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";
  const selectElem = document.getElementById("select");
  selectElem.innerHTML = "<option value='all-episodes'>All Episodes</option>"

  const filteredEpisodes = state.allEpisodes.filter((episode) =>
    (episode.name.toLowerCase().includes(state.searchTerm.toLowerCase())) ||
    (episode.summary.toLowerCase().includes(state.searchTerm.toLowerCase())),
  );

  document.getElementById("displayed-eps-num").innerText = filteredEpisodes.length;

  filteredEpisodes.forEach((episode) => {
    rootElem.appendChild(createTvCard(episode));
    selectElem.innerHTML +=
      `<option value="${createEpisodeCode(episode)}">${createEpisodeCode(episode)} - ${episode.name}</option>`;
  });
}

function eventListening(state) {
  const searchBox = document.getElementById("search");
  const selectElem = document.getElementById("select");

  searchBox.addEventListener("input", handleSearchInput);
  selectElem.addEventListener("change", handleSelect);

  function handleSearchInput(event) {
    state.searchTerm = event.target.value;
    makePageForEpisodes(state);
  }
  function handleSelect(event) {
    document.getElementById(event.target.value).scrollIntoView();
  }
}

window.onload = setup;

