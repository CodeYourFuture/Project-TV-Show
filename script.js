const showsEndpoint = "https://api.tvmaze.com/shows";

const state = {
  allShows: [],
  episodesByShowId: new Map(),
  selectedShowId: "all",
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

  initShows();
}

async function fetchJsonArray(url, errorLabel) {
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

function clearSearchInput() {
  const searchElement = document.getElementById("search-input");
  state.searchTerm = "";
  if (searchElement) {
    searchElement.value = "";
  }
}

function resetEpisodeControls({ disabled }) {
  state.selectedEpisodeId = "all";

  const selectEpisodeElement = document.getElementById("episode-select");
  if (selectEpisodeElement) {
    selectEpisodeElement.replaceChildren(new Option("Show all episodes", "all"));
    selectEpisodeElement.value = "all";
    selectEpisodeElement.disabled = disabled;
  }
}

async function initShows() {
  showStatus("Loading shows...");

  try {
    if (state.allShows.length === 0) {
      const shows = await fetchJsonArray(showsEndpoint, "shows");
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
  } catch (error) {
    showStatus("Unable to load shows. Please try again later.");
    updateCountLabel("shows", 0, 0);
  }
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
    state.selectedShowId = "all";
    state.allEpisodes = [];
    resetEpisodeControls({ disabled: true });

    showStatus("");
    renderShowView(getFilteredShows());
    return;
  }

  await openShow(showId);
}

async function openShow(showId) {
  clearSearchInput();
  const selectShowElement = document.getElementById("show-select");
  if (selectShowElement) {
    selectShowElement.value = String(showId);
  }
  await fetchEpisodesForShow(showId);
}

async function fetchEpisodesForShow(showId) {
  state.selectedShowId = String(showId);
  state.allEpisodes = [];
  resetEpisodeControls({ disabled: true });

  try {
    let episodes;

    if (state.episodesByShowId.has(state.selectedShowId)) {
      episodes = state.episodesByShowId.get(state.selectedShowId);
    } else {
      showStatus("Loading episodes...");
      const endpoint = `https://api.tvmaze.com/shows/${state.selectedShowId}/episodes`;
      episodes = await fetchJsonArray(endpoint, "episodes");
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
  } catch (error) {
    showStatus("Unable to load episodes. Please try again later.");
    updateCountLabel("episodes", 0, 0);
  }
}

function createMediaCard({
  cardClass,
  titleClass,
  titleText,
  imageClass,
  imageUrl,
  imageAlt,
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
  const cards = showList.map((show) => {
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
  makePageForShows(showList);
  updateCountLabel("shows", showList.length, state.allShows.length);
}

function makePageForEpisodes(episodeList) {
  const cards = episodeList.map((episode) => {
    const episodeCode = formatEpisodeCode(episode.season, episode.number);

    return createMediaCard({
      cardClass: "episode-card",
      titleClass: "episode-title",
      titleText: `${episode.name} - ${episodeCode}`,
      imageClass: "episode-image",
      imageUrl: episode.image?.medium || "",
      imageAlt: `${episode.name} episode image`,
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
    const genresMatch = (show.genres ?? []).join(" ").toLowerCase().includes(term);

    return nameMatch || summaryMatch || genresMatch;
  });
}

function handleSearchInput(event) {
  state.searchTerm = event.target.value;

  const selectShowElement = document.getElementById("show-select");
  if (state.selectedShowId !== "all") {
    state.selectedShowId = "all";
    state.allEpisodes = [];
    resetEpisodeControls({ disabled: true });
    if (selectShowElement) {
      selectShowElement.value = "all";
    }
  }

  showStatus("");
  renderShowView(getFilteredShows());
}

function updateCountLabel(unit, shownCount, totalCount) {
  const countElement = document.getElementById("search-count");
  if (!countElement) return;

  countElement.textContent = `Showing ${shownCount} / ${totalCount} ${unit}`;
}

function episodeSelect(event) {
  state.selectedEpisodeId = event.target.value;

  const episodesToShow =
    state.selectedEpisodeId === "all"
      ? state.allEpisodes
      : state.allEpisodes.filter(
          (episode) => String(episode.id) === state.selectedEpisodeId,
        );

  renderEpisodeView(episodesToShow);
}

window.onload = setup;