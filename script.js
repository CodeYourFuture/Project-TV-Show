//You can edit ALL of the code here
const template = document.getElementById("episode-card");
const container = document.getElementById("episodes");
const searchBox = document.getElementById("search");
const searchCount = document.getElementById("search-count");
const episodeSelect = document.getElementById("episode-select");
const showSelect = document.getElementById("show-select");

const state = { episodes: [], searchTerm: "" };
const episodeCache = {};

function setup() {
  const fetchData = async (url) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      document.getElementById("failure-msg").innerText = "Failed to load data.";
      return [];
    } finally {
      document.getElementById("loading-msg").setAttribute("hidden", "hidden");
    }
  };

  const showUrl = "https://api.tvmaze.com/shows";

  fetchData(showUrl).then((shows) => {
    shows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
    populateShowsSelect(shows);
    showSelect.value = "82";
  });

  const loadEpisodes = (showId) => {
    if (episodeCache[showId]) {
      showEpisodes(episodeCache[showId]);
      return;
    }

    document.getElementById("loading-msg").removeAttribute("hidden");

    fetchData(`https://api.tvmaze.com/shows/${showId}/episodes`).then(
      (episodes) => {
        if (episodes.length > 0) {
          episodeCache[showId] = episodes;
        }
        showEpisodes(episodes);
      },
    );
  };

  loadEpisodes("82");

  showSelect.addEventListener("change", function () {
    loadEpisodes(showSelect.value);
  });
}

function showEpisodes(episodes) {
  state.episodes = episodes;
  state.searchTerm = "";
  searchBox.value = "";
  searchCount.textContent = "";
  populateSelect(state.episodes);
  makePageForEpisodes(state.episodes);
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

  const image = card.querySelector(".episode-image");
  if (episode.image) {
    image.src = episode.image.medium;
    image.alt = `${episode.name} - ${episodeCode}`;
  } else {
    image.remove();
  }

  card.querySelector(".season-number").textContent = `Season ${episode.season}`;
  card.querySelector(".episode-number").textContent =
    `Episode ${episode.number}`;
  card.querySelector(".episode-summary").innerHTML =
    `Summary: ${episode.summary ?? "No summary available."}`;
  return card;
}

function makePageForEpisodes(episodeList) {
  const episodeCards = episodeList.map(createEpisodeCard);
  container.replaceChildren(...episodeCards);
}

function render() {
  const term = state.searchTerm.toLowerCase();

  const filteredEpisodes = state.episodes.filter(function (episode) {
    const name = (episode.name ?? "").toLowerCase();
    const summary = (episode.summary ?? "").toLowerCase();
    return name.includes(term) || summary.includes(term);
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
  const selectedId = episodeSelect.value;

  state.searchTerm = "";
  searchBox.value = "";
  render();
  episodeSelect.value = selectedId;

  if (selectedId === "all") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const target = document.getElementById(`episode-${selectedId}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
});

function populateShowsSelect(shows) {
  shows.forEach(function (show) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelect.append(option);
  });
}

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
