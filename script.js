const showsEndpoint = "https://api.tvmaze.com/shows";

const state = {
  allShows: [],
  episodesByShowId: new Map(),
  selectedShowId: "",
  allEpisodes: [],
  searchTerm: "",
  selectedEpisodeId: "all",
};

function setup() {
  const searchElement = document.getElementById("search-input");
  const selectEpisodeElement = document.getElementById("episode-select");
  const selectShowElement = document.getElementById("show-select");

  if (searchElement) {
    searchElement.addEventListener("input", handleSearchInput);
    searchElement.disabled = true;
  }

  if (selectEpisodeElement) {
    selectEpisodeElement.addEventListener("change", episodeSelect);
    selectEpisodeElement.disabled = true;
  }

  if (selectShowElement) {
    selectShowElement.addEventListener("change", handleShowSelect);
    selectShowElement.disabled = true;
  }

  initShows();
}

async function initShows() {
  showStatus("Loading shows...");

  try {
    if (state.allShows.length === 0) {
      const response = await fetch(showsEndpoint);

      if (!response.ok) {
        throw new Error(`Unable to load shows (HTTP ${response.status})`);
      }

      const shows = await response.json();

      if (!Array.isArray(shows)) {
        throw new Error("The shows API returned invalid data");
      }

      state.allShows = [...shows].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      );
    }

    const selectShowElement = document.getElementById("show-select");
    if (selectShowElement && state.allShows.length > 0) {
      populateShowSelect(selectShowElement, state.allShows);
      selectShowElement.disabled = false;

      const defaultShowId = String(state.allShows[0].id);
      selectShowElement.value = defaultShowId;
      await fetchEpisodesForShow(defaultShowId);
    } else {
      showStatus("");
    }
  } catch (error) {
    showStatus("Unable to load shows. Please try again later.");
    updateSearchCount(0, 0);
  }
}

async function handleShowSelect(event) {
  const showId = event.target.value;
  if (!showId) return;

  await fetchEpisodesForShow(showId);
}

async function fetchEpisodesForShow(showId) {
  const searchElement = document.getElementById("search-input");
  const selectEpisodeElement = document.getElementById("episode-select");

  state.selectedShowId = String(showId);
  state.searchTerm = "";
  state.selectedEpisodeId = "all";

  if (searchElement) {
    searchElement.value = "";
    searchElement.disabled = true;
  }

  if (selectEpisodeElement) {
    selectEpisodeElement.value = "all";
    selectEpisodeElement.disabled = true;
  }

  try {
    let episodes;

    if (state.episodesByShowId.has(state.selectedShowId)) {
      episodes = state.episodesByShowId.get(state.selectedShowId);
    } else {
      showStatus("Loading episodes...");
      const endpoint = `https://api.tvmaze.com/shows/${state.selectedShowId}/episodes`;
      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(`Unable to load episodes (HTTP ${response.status})`);
      }

      episodes = await response.json();

      if (!Array.isArray(episodes)) {
        throw new Error("The episodes API returned invalid data");
      }

      state.episodesByShowId.set(state.selectedShowId, episodes);
    }

    state.allEpisodes = episodes;

    if (searchElement) {
      searchElement.disabled = false;
    }

    if (selectEpisodeElement) {
      populateEpisodeSelect(selectEpisodeElement, state.allEpisodes);
      selectEpisodeElement.value = "all";
      selectEpisodeElement.disabled = false;
    }

    showStatus("");
    makePageForEpisodes(state.allEpisodes);
    updateSearchCount(state.allEpisodes.length, state.allEpisodes.length);
  } catch (error) {
    showStatus("Unable to load episodes. Please try again later.");
    updateSearchCount(0, 0);
  }
}

function populateShowSelect(selectElement, shows) {
  selectElement.replaceChildren();

  for (const show of shows) {
    const option = document.createElement("option");
    option.value = String(show.id);
    option.textContent = show.name;
    selectElement.append(option);
  }
}

function showStatus(message) {
  const statusElement = document.getElementById("status-message");
  if (!statusElement) return;

  statusElement.textContent = message;
  statusElement.hidden = message === "";
}

function formatEpisodeCode(season, number) {
  return (
    `S${String(season).padStart(2, "0")}` +
    `E${String(number).padStart(2, "0")}`
  );
}

function populateEpisodeSelect(selectElement, episodes) {
  selectElement.replaceChildren(new Option("Show all episodes", "all"));

  for (const episode of episodes) {
    const episodeCode = formatEpisodeCode(episode.season, episode.number);

    const option = document.createElement("option");
    option.value = String(episode.id);
    option.textContent = `${episodeCode} - ${episode.name}`;
    selectElement.append(option);
  }
}

function handleSearchInput(event) {
  state.searchTerm = event.target.value;
  const filteredEpisodes = getFilteredEpisodes();
  makePageForEpisodes(filteredEpisodes);
  updateSearchCount(filteredEpisodes.length, state.allEpisodes.length);
}

function updateSearchCount(shownCount, totalCount) {
  const countElement = document.getElementById("search-count");
  if (!countElement) return;

  countElement.textContent = `Showing ${shownCount} / ${totalCount} episodes`;
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.replaceChildren();

  const episodeContainer = document.createElement("main");
  episodeContainer.className = "episodes";

  for (const episode of episodeList) {
    const episodeCode = formatEpisodeCode(episode.season, episode.number);

    const card = document.createElement("article");
    card.className = "episode-card";

    const title = document.createElement("h2");
    title.className = "episode-title";
    title.textContent = `${episode.name} - ${episodeCode}`;

    const image = document.createElement("img");
    image.className = "episode-image";
    image.src = episode.image?.medium || "";
    image.alt = `${episode.name} episode image`;

    const summary = document.createElement("div");
    summary.className = "episode-summary";
    summary.innerHTML = episode.summary || "";

    const episodeLink = document.createElement("a");
    episodeLink.className = "episode-link";
    episodeLink.href = episode.url;
    episodeLink.textContent = "View episode on TVMaze";
    episodeLink.target = "_blank";
    episodeLink.rel = "noopener noreferrer";

    card.append(title, image, summary, episodeLink);
    episodeContainer.append(card);
  }

  const attribution = document.createElement("footer");
  attribution.className = "attribution";
  attribution.innerHTML =
    'Data originally from <a href="https://www.tvmaze.com/" target="_blank" rel="noopener noreferrer">TVMaze.com</a>';

  rootElem.append(episodeContainer, attribution);
}

function getFilteredEpisodes() {
  const term = state.searchTerm.toLowerCase().trim();

  if (term === "") {
    return state.allEpisodes;
  }

  return state.allEpisodes.filter((episode) => {
    const nameMatch = episode.name.toLowerCase().includes(term);
    const summaryMatch = (episode.summary ?? "").toLowerCase().includes(term);

    return nameMatch || summaryMatch;
  });
}

function episodeSelect(event) {
  state.selectedEpisodeId = event.target.value;

  const episodesToShow =
    state.selectedEpisodeId === "all"
      ? state.allEpisodes
      : state.allEpisodes.filter(
          (episode) => String(episode.id) === state.selectedEpisodeId,
        );

  makePageForEpisodes(episodesToShow);
  updateSearchCount(episodesToShow.length, state.allEpisodes.length);
}

window.onload = setup;