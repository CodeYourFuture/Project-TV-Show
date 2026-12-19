const showsEndpoint = "https://api.tvmaze.com/shows";
const requestsByUrl = new Map();

const state = {
  allShows: [],
  episodesByShowId: new Map(),
  selectedShowId: "all",
  allEpisodes: [],
  searchTerm: "",
  episodeSearchTerm: "",
  selectedEpisodeId: "all",
  currentView: "shows",
};

function setup() {
  const searchElement = document.getElementById("search-input");
  const selectEpisodeElement = document.getElementById("episode-select");
  const selectShowElement = document.getElementById("show-select");
  const showsHomeButton = document.getElementById("shows-home-button");

  if (searchElement) {
    searchElement.addEventListener("input", handleSearchInput);
    searchElement.placeholder = "Search shows or episodes...";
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

  if (showsHomeButton) {
    showsHomeButton.addEventListener("click", returnToShows);
  }

  initShows();
}

function fetchJsonArray(url, errorLabel) {
  if (!requestsByUrl.has(url)) {
    const request = Promise.resolve().then(() =>
      loadJsonArray(url, errorLabel),
    );
    requestsByUrl.set(url, request);
  }

  return requestsByUrl.get(url);
}

function fetchShows() {
  return fetchJsonArray(showsEndpoint, "shows");
}

function fetchEpisodes(showId) {
  const endpoint = `https://api.tvmaze.com/shows/${showId}/episodes`;
  return fetchJsonArray(endpoint, "episodes");
}

async function loadJsonArray(url, errorLabel) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Unable to load ${errorLabel} (HTTP ${response.status})`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(`The ${errorLabel} API returned invalid data`);
  }

  return data;
}

function setShowSearchEnabled(enabled) {
  const searchElement = document.getElementById("search-input");
  if (!searchElement) return;

  searchElement.disabled = !enabled;
}

function resetEpisodeControls({ disabled }) {
  state.selectedEpisodeId = "all";

  const selectEpisodeElement = document.getElementById("episode-select");
  if (selectEpisodeElement) {
    selectEpisodeElement.replaceChildren(
      new Option("Show all episodes", "all"),
    );
    selectEpisodeElement.value = "all";
    selectEpisodeElement.disabled = disabled;
  }
}

async function initShows() {
  showStatus("Loading shows...");

  if (state.allShows.length === 0) {
    let shows;
    try {
      shows = await fetchShows();
    } catch (error) {
      console.error("Unable to fetch shows:", error);
      showStatus("Unable to load shows. Please try again later.");
      updateCountLabel("shows", 0, 0);
      return;
    }

    state.allShows = [...shows].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
  }

  const selectShowElement = document.getElementById("show-select");
  if (selectShowElement) {
    populateShowSelect(selectShowElement, state.allShows);
    selectShowElement.value = "all";
    selectShowElement.disabled = false;
  }

  state.selectedShowId = "all";
  state.searchTerm = "";
  setShowSearchEnabled(true);
  resetEpisodeControls({ disabled: true });

  showStatus("");
  renderShowView(state.allShows);
}

function populateShowSelect(selectElement, shows) {
  selectElement.replaceChildren(new Option("Show all shows", "all"));

  for (const show of shows) {
    const option = document.createElement("option");
    option.value = String(show.id);
    option.textContent = show.name;
    selectElement.append(option);
  }
}

async function handleShowSelect(event) {
  const showId = event.target.value;

  if (!showId || showId === "all") {
    returnToShows();
    return;
  }

  await openShow(showId);
}

async function openShow(showId) {
  state.episodeSearchTerm = "";
  const selectShowElement = document.getElementById("show-select");
  if (selectShowElement) {
    selectShowElement.value = String(showId);
  }
  setCurrentView("episodes");
  const rootElement = document.getElementById("root");
  if (rootElement) {
    rootElement.hidden = true;
  }
  await fetchEpisodesForShow(showId);
}

function returnToShows() {
  state.selectedShowId = "all";
  state.allEpisodes = [];
  state.episodeSearchTerm = "";
  resetEpisodeControls({ disabled: true });

  const selectShowElement = document.getElementById("show-select");
  if (selectShowElement) {
    selectShowElement.value = "all";
  }

  showStatus("");
  renderShowView(getFilteredShows());
}

function setCurrentView(view) {
  state.currentView = view;

  const showsHomeButton = document.getElementById("shows-home-button");
  if (showsHomeButton) {
    showsHomeButton.hidden = view === "shows";
  }

  const searchElement = document.getElementById("search-input");
  if (searchElement) {
    searchElement.placeholder =
      view === "shows"
        ? "Search shows by name, genre, or summary..."
        : "Search episodes...";
    searchElement.value =
      view === "shows" ? state.searchTerm : state.episodeSearchTerm;
  }
}

async function fetchEpisodesForShow(showId) {
  state.selectedShowId = String(showId);
  state.allEpisodes = [];
  resetEpisodeControls({ disabled: true });

  let episodes;
  if (state.episodesByShowId.has(state.selectedShowId)) {
    episodes = state.episodesByShowId.get(state.selectedShowId);
  } else {
    showStatus("Loading episodes...");
    try {
      episodes = await fetchEpisodes(state.selectedShowId);
    } catch (error) {
      console.error("Unable to fetch episodes:", error);
      showStatus("Unable to load episodes. Please try again later.");
      updateCountLabel("episodes", 0, 0);
      return;
    }

    state.episodesByShowId.set(state.selectedShowId, episodes);
  }

  state.allEpisodes = episodes;

  const selectEpisodeElement = document.getElementById("episode-select");
  if (selectEpisodeElement) {
    populateEpisodeSelect(selectEpisodeElement, state.allEpisodes);
    selectEpisodeElement.value = "all";
    selectEpisodeElement.disabled = false;
  }

  showStatus("");
  renderEpisodeView(state.allEpisodes);
}

function createMediaCard({
  cardClass,
  titleClass,
  titleText,
  imageClass,
  imageUrl,
  imageAlt,
  imageWidth,
  imageHeight,
  imageLoading,
  imageFetchPriority,
  summaryClass,
  summaryHtml,
  linkClass,
  linkHref,
  linkText,
  titleAction,
  extraElements = [],
}) {
  const card = document.createElement("article");
  card.className = cardClass;

  const title = document.createElement("h2");
  title.className = titleClass;
  if (titleAction) {
    const titleButton = document.createElement("button");
    titleButton.type = "button";
    titleButton.textContent = titleText;
    titleButton.addEventListener("click", titleAction);
    title.append(titleButton);
  } else {
    title.textContent = titleText;
  }
  card.append(title);

  if (imageUrl) {
    const image = document.createElement("img");
    image.className = imageClass;
    image.src = imageUrl;
    image.alt = imageAlt;
    image.width = imageWidth;
    image.height = imageHeight;
    image.loading = imageLoading;
    image.decoding = "async";
    image.fetchPriority = imageFetchPriority;
    card.append(image);
  }

  const summary = document.createElement("div");
  summary.className = summaryClass;
  summary.innerHTML = summaryHtml || "";

  const link = document.createElement("a");
  link.className = linkClass;
  link.href = linkHref;
  link.textContent = linkText;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  card.append(summary, ...extraElements, link);
  return card;
}

function renderRootCards(containerClass, cards) {
  const rootElem = document.getElementById("root");
  rootElem.hidden = false;
  rootElem.replaceChildren();

  const container = document.createElement("main");
  container.className = containerClass;
  const fragment = document.createDocumentFragment();

  for (const card of cards) {
    fragment.append(card);
  }

  container.append(fragment);

  const attribution = document.createElement("footer");
  attribution.className = "attribution";
  attribution.innerHTML =
    'Data originally from <a href="https://www.tvmaze.com/" target="_blank" rel="noopener noreferrer">TVMaze.com</a>';

  rootElem.append(container, attribution);
}

function makePageForShows(showList) {
  const cards = showList.map((show, index) => {
    const meta = document.createElement("p");
    meta.className = "show-meta";
    const genres = show.genres?.length ? show.genres.join(", ") : "N/A";
    const rating = show.rating?.average ?? "N/A";
    const runtime = show.runtime == null ? "N/A" : `${show.runtime} minutes`;
    meta.textContent = `Genres: ${genres} | Rating: ${rating} | Status: ${show.status || "N/A"} | Runtime: ${runtime}`;

    return createMediaCard({
      cardClass: "show-card",
      titleClass: "show-title",
      titleText: show.name,
      titleAction: () => openShow(show.id),
      imageClass: "show-image",
      imageUrl: show.image?.medium || "",
      imageAlt: `${show.name} show image`,
      imageWidth: 210,
      imageHeight: 295,
      imageLoading: index === 0 ? "eager" : "lazy",
      imageFetchPriority: index === 0 ? "high" : "auto",
      summaryClass: "show-summary",
      summaryHtml: show.summary || "",
      linkClass: "show-link",
      linkHref: show.url,
      linkText: "View show on TVMaze",
      extraElements: [meta],
    });
  });

  renderRootCards("shows", cards);
}

function renderShowView(showList) {
  setCurrentView("shows");
  makePageForShows(showList);
  updateCountLabel("shows", showList.length, state.allShows.length);
}

function makePageForEpisodes(episodeList) {
  const cards = episodeList.map((episode, index) => {
    const episodeCode = formatEpisodeCode(episode.season, episode.number);

    return createMediaCard({
      cardClass: "episode-card",
      titleClass: "episode-title",
      titleText: `${episode.name} - ${episodeCode}`,
      imageClass: "episode-image",
      imageUrl: episode.image?.medium || "",
      imageAlt: `${episode.name} episode image`,
      imageWidth: 250,
      imageHeight: 140,
      imageLoading: index === 0 ? "eager" : "lazy",
      imageFetchPriority: index === 0 ? "high" : "auto",
      summaryClass: "episode-summary",
      summaryHtml: episode.summary || "",
      linkClass: "episode-link",
      linkHref: episode.url,
      linkText: "View episode on TVMaze",
    });
  });

  renderRootCards("episodes", cards);
}

function renderEpisodeView(episodeList) {
  setCurrentView("episodes");
  makePageForEpisodes(episodeList);
  updateCountLabel("episodes", episodeList.length, state.allEpisodes.length);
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

function getFilteredShows() {
  const term = state.searchTerm.toLowerCase().trim();

  if (term === "") {
    return state.allShows;
  }

  return state.allShows.filter((show) => {
    const nameMatch = show.name.toLowerCase().includes(term);
    const summaryMatch = (show.summary ?? "").toLowerCase().includes(term);
    const genresMatch = (show.genres ?? [])
      .join(" ")
      .toLowerCase()
      .includes(term);

    return nameMatch || summaryMatch || genresMatch;
  });
}

function handleSearchInput(event) {
  if (state.currentView === "episodes") {
    state.episodeSearchTerm = event.target.value;
    renderEpisodeView(getFilteredEpisodes());
    return;
  }

  state.searchTerm = event.target.value;
  showStatus("");
  renderShowView(getFilteredShows());
}

function getFilteredEpisodes() {
  const term = state.episodeSearchTerm.toLowerCase().trim();

  return state.allEpisodes.filter((episode) => {
    const selected =
      state.selectedEpisodeId === "all" ||
      String(episode.id) === state.selectedEpisodeId;
    const searchableText =
      `${episode.name} ${formatEpisodeCode(episode.season, episode.number)} ${episode.summary ?? ""}`.toLowerCase();

    return selected && searchableText.includes(term);
  });
}

function updateCountLabel(unit, shownCount, totalCount) {
  const countElement = document.getElementById("search-count");
  if (!countElement) return;

  countElement.textContent = `Showing ${shownCount} / ${totalCount} ${unit}`;
}

function episodeSelect(event) {
  state.selectedEpisodeId = event.target.value;
  renderEpisodeView(getFilteredEpisodes());
}

window.onload = setup;
