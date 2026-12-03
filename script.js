//You can edit ALL of the code here
const template = document.getElementById("episode-card");
const container = document.getElementById("episodes");
const searchBox = document.getElementById("search");
const searchCount = document.getElementById("search-count");
const episodeSelect = document.getElementById("episode-select");
const showSelect = document.getElementById("show-select");

const state = { episodes: [], searchTerm: "" };

function setup() {
  const episodeUrl = "https://api.tvmaze.com/shows/82/episodes";
  const showsUrl = "https://api.tvmaze.com/shows";
  const fetchEpisodes = async (episodeUrl) => {
    try {
      const response = await fetch();
      return await response.json();
    } catch (error) {
      document.getElementById("failure-msg").innerText = "Failed to load data.";
      document.getElementById("loading-msg").setAttribute("hidden", "hidden");
    }
  };

  fetchEpisodes().then((episodes) => {
    state.episodes = episodes;
    populateSelect(state.episodes);
    makePageForEpisodes(state.episodes);
    document.getElementById("loading-msg").setAttribute("hidden", "hidden");
  });
}

function getEpisodeCode(episode) {
  return (
    "S" +
    (episode.season > 9 ? "" : "0") +
    episode.season +
    "E" +
    (episode.number > 9 ? "" : "0") +
    episode.number
  );
}

function createEpisodeCard(episode) {
  const card = template.content.cloneNode(true);

  const episodeCode = getEpisodeCode(episode);

  card.querySelector("section").id = `episode-${episode.id}`;
  card.querySelector("h3").textContent = episode.name + " - " + episodeCode;
  card.querySelector(".episode-image").src = episode.image.medium;
  card.querySelector(".season-number").textContent = `Season ${episode.season}`;
  card.querySelector(".episode-number").textContent =
    `Episode ${episode.number}`;
  card.querySelector(".episode-summary").innerHTML =
    `Summary: ${episode.summary}`;
  return card;
}

function makePageForEpisodes(episodeList) {
  const episodeCards = episodeList.map(createEpisodeCard);
  container.replaceChildren(...episodeCards);
}

function render() {
  const filteredEpisodes = state.episodes.filter(function (episode) {
    return (
      episode.name.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
      episode.summary.toLowerCase().includes(state.searchTerm.toLowerCase())
    );
  });

  if (state.searchTerm.trim() === "") {
    searchCount.textContent = "";
  } else {
    searchCount.textContent = `Episodes found: ${filteredEpisodes.length}`;
  }

  makePageForEpisodes(filteredEpisodes);
  populateSelect(filteredEpisodes);
}

searchBox.addEventListener("input", function () {
  state.searchTerm = searchBox.value;
  render();
});

episodeSelect.addEventListener("change", function () {
  state.searchTerm = "";
  searchBox.value = "";

  const target = document.getElementById(`episode-${episodeSelect.value}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
});

function populateSelect(episodeList) {
  episodeSelect.innerHTML = "<option value='all'>All episodes</option>";

  episodeList.forEach(function (episode) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${getEpisodeCode(episode)} - ${episode.name}`;
    episodeSelect.append(option);
  });
}

window.onload = setup;
