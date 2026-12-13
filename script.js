const episodeEndpoint = (showId) =>
  `https://api.tvmaze.com/shows/${showId}/episodes`;
const showEndpoint = "https://api.tvmaze.com/shows";
const responseCache = new Map();
const responseCachePrefix = "tvmaze-response:";

function fetchJsonOnce(url) {
  if (responseCache.has(url)) {
    return responseCache.get(url);
  }

  const cacheKey = `${responseCachePrefix}${url}`;
  let request = readCachedResponse(cacheKey, url);

  if (!request) {
    request = Promise.resolve()
      .then(() => fetch(url))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        return response.json();
      })
      .then(
        (data) => {
          storeCachedResponse(cacheKey, { data }, url);
          return data;
        },
        (error) => {
          const message = error instanceof Error ? error.message : String(error);
          storeCachedResponse(cacheKey, { error: message }, url);
          throw error;
        },
      );
  }

  responseCache.set(url, request);
  return request;
}

function readCachedResponse(cacheKey, url) {
  try {
    const storedResponse = sessionStorage.getItem(cacheKey);
    if (storedResponse === null) {
      return null;
    }

    const cached = JSON.parse(storedResponse);
    if (typeof cached.error === "string") {
      return Promise.reject(new Error(cached.error));
    }

    return Promise.resolve(cached.data);
  } catch (error) {
    console.warn(`Unable to read the cached response for ${url}:`, error);
    return null;
  }
}

function storeCachedResponse(cacheKey, response, url) {
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(response));
  } catch (error) {
    console.warn(`Unable to cache the response for ${url}:`, error);
  }
}

function stripHtml(html) {
  const container = document.createElement("div");
  container.innerHTML = html || "";
  return container.textContent || "";
}

async function setup() {
  const showsListElement = document.getElementById("shows-list");
  const episodeListElement = document.getElementById("episodes-list");
  const episodeCountElement = document.getElementById("episode-count");
  const showSelector = document.getElementById("show-selector");
  const searchInput = document.getElementById("episode-search");
  const episodeSelector = document.getElementById("episode-selector");
  const episodeFilterGroup = document.getElementById("episode-filter-group");
  const backToShowsButton = document.getElementById("back-to-shows");
  const pageHeading = document.querySelector("h1");

  let allShows = [];
  let currentView = "shows"; // "shows" | "episodes"
  let activeShowId = null;
  let allEpisodes = [];
  let episodeRequestId = 0;

  function showShowsListing() {
    currentView = "shows";
    activeShowId = null;
    allEpisodes = [];
    episodeRequestId++;

    pageHeading.textContent = "TV Shows";
    showSelector.value = "all";
    backToShowsButton.hidden = true;
    episodeFilterGroup.hidden = true;
    episodeSelector.value = "";
    populateEpisodeSelector([]);

    showsListElement.hidden = false;
    episodeListElement.hidden = true;
    episodeListElement.replaceChildren();

    renderShows(filterShows(allShows, searchInput.value), allShows);
  }

  async function openShowEpisodes(showId, showName) {
    const resolvedId = String(showId);
    const requestId = ++episodeRequestId;

    currentView = "episodes";
    activeShowId = resolvedId;
    allEpisodes = [];

    const matchedShow = allShows.find((show) => String(show.id) === resolvedId);
    const displayName = showName || matchedShow?.name || `Show ${resolvedId}`;

    pageHeading.textContent = `${displayName} episodes`;
    showSelector.value = resolvedId;
    backToShowsButton.hidden = false;
    episodeFilterGroup.hidden = false;

    showsListElement.hidden = true;
    episodeListElement.hidden = false;
    episodeListElement.textContent = "Loading episodes, please wait...";
    episodeCountElement.textContent = "";
    searchInput.value = "";
    episodeSelector.value = "";
    populateEpisodeSelector([]);

    try {
      const episodes = await fetchJsonOnce(episodeEndpoint(resolvedId));
      if (!Array.isArray(episodes)) {
        throw new Error("The episodes API returned invalid data");
      }

      if (requestId !== episodeRequestId || currentView !== "episodes") {
        return;
      }

      allEpisodes = episodes;
      populateEpisodeSelector(allEpisodes);
      renderEpisodes(allEpisodes, allEpisodes);
    } catch (error) {
      if (requestId !== episodeRequestId || currentView !== "episodes") {
        return;
      }

      console.error(`Failed to load episodes for show ${resolvedId}:`, error);
      episodeListElement.textContent =
        "Sorry, we couldn't load the episodes right now. Please try again later.";
    }
  }

  async function initShowsListing() {
    currentView = "shows";
    backToShowsButton.hidden = true;
    episodeFilterGroup.hidden = true;
    showsListElement.hidden = false;
    episodeListElement.hidden = true;
    showsListElement.textContent = "Loading shows, please wait...";
    episodeCountElement.textContent = "";

    try {
      const shows = await fetchJsonOnce(showEndpoint);
      if (!Array.isArray(shows)) {
        throw new Error("The shows API returned invalid data");
      }

      allShows = [...shows].sort((firstShow, secondShow) =>
        firstShow.name.localeCompare(secondShow.name, undefined, {
          sensitivity: "base",
        }),
      );

      populateShowSelector(allShows);
      showSelector.value = "all";
      renderShows(filterShows(allShows, searchInput.value), allShows);
    } catch (error) {
      console.error("Failed to load TVMaze shows:", error);
      const errorOption = document.createElement("option");
      errorOption.value = "";
      errorOption.textContent = "Unable to load shows";
      errorOption.disabled = true;
      showSelector.replaceChildren(errorOption);
      showsListElement.textContent =
        "Sorry, we couldn't load the shows right now. Please try again later.";
    }
  }

  backToShowsButton.addEventListener("click", () => {
    showShowsListing();
  });

  showSelector.addEventListener("change", () => {
    if (!showSelector.value || showSelector.value === "all") {
      showShowsListing();
      return;
    }

    const selectedShow = showSelector.selectedOptions[0];
    void openShowEpisodes(showSelector.value, selectedShow?.textContent);
  });

  searchInput.addEventListener("input", () => {
    if (currentView === "shows") {
      renderShows(filterShows(allShows, searchInput.value), allShows);
      return;
    }

    episodeSelector.value = "";
    const matchingEpisodes = filterEpisodes(allEpisodes, searchInput.value);
    renderEpisodes(matchingEpisodes, allEpisodes);
  });

  episodeSelector.addEventListener("change", () => {
    searchInput.value = "";

    if (!episodeSelector.value) {
      renderEpisodes(allEpisodes, allEpisodes);
      return;
    }

    const selectedEpisode = allEpisodes.filter(
      (episode) => String(episode.id) === episodeSelector.value,
    );
    renderEpisodes(selectedEpisode, allEpisodes);
  });

  function renderShows(showList, totalShows) {
    episodeCountElement.textContent = `Showing ${showList.length} of ${totalShows.length} shows`;
    showsListElement.replaceChildren(
      ...showList.map((show) =>
        createShowCard(show, (selectedShow) => {
          void openShowEpisodes(selectedShow.id, selectedShow.name);
        }),
      ),
    );
  }

  void initShowsListing();
}

function populateShowSelector(shows) {
  const showSelector = document.getElementById("show-selector");
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All shows";

  const options = shows.map((show) => {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    return option;
  });

  showSelector.replaceChildren(allOption, ...options);
}

function filterShows(showList, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return showList;
  }

  return showList.filter((show) => {
    const nameMatches = show.name.toLowerCase().includes(normalizedSearchTerm);
    const genresMatches = (show.genres || [])
      .join(" ")
      .toLowerCase()
      .includes(normalizedSearchTerm);
    const summaryMatches = stripHtml(show.summary)
      .toLowerCase()
      .includes(normalizedSearchTerm);

    return nameMatches || genresMatches || summaryMatches;
  });
}

function createShowCard(show, onSelectShow) {
  const card = document.createElement("article");
  card.className = "show-card";
  card.id = `show-${show.id}`;

  const titleHeading = document.createElement("h2");
  titleHeading.className = "show-title";

  const titleButton = document.createElement("button");
  titleButton.type = "button";
  titleButton.className = "show-title-button";
  titleButton.textContent = show.name;
  titleButton.addEventListener("click", () => onSelectShow(show));
  titleHeading.append(titleButton);

  card.append(titleHeading);

  if (show.image && show.image.medium) {
    const image = document.createElement("img");
    image.className = "preview";
    image.src = show.image.medium;
    image.alt = `${show.name} show`;
    card.append(image);
  }

  const summary = document.createElement("div");
  summary.className = "summary";
  summary.innerHTML = show.summary || "";

  const genresText =
    Array.isArray(show.genres) && show.genres.length > 0
      ? show.genres.join(", ")
      : "N/A";
  const ratingText =
    show.rating?.average !== null && show.rating?.average !== undefined
      ? show.rating.average
      : "N/A";
  const runtimeText =
    show.runtime !== null && show.runtime !== undefined
      ? `${show.runtime} mins`
      : "N/A";
  const statusText = show.status || "N/A";

  const genresEl = document.createElement("p");
  genresEl.className = "show-genres";
  genresEl.textContent = `Genres: ${genresText}`;

  const statusEl = document.createElement("p");
  statusEl.className = "show-status";
  statusEl.textContent = `Status: ${statusText}`;

  const ratingEl = document.createElement("p");
  ratingEl.className = "show-rating";
  ratingEl.textContent = `Rating: ${ratingText}`;

  const runtimeEl = document.createElement("p");
  runtimeEl.className = "show-runtime";
  runtimeEl.textContent = `Runtime: ${runtimeText}`;

  card.append(summary, genresEl, statusEl, ratingEl, runtimeEl);
  return card;
}

function filterEpisodes(episodeList, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return episodeList;
  }

  return episodeList.filter((episode) => {
    const nameMatches = episode.name.toLowerCase().includes(normalizedSearchTerm);
    const summaryMatches = stripHtml(episode.summary)
      .toLowerCase()
      .includes(normalizedSearchTerm);

    return nameMatches || summaryMatches;
  });
}

function populateEpisodeSelector(episodeList) {
  const episodeSelector = document.getElementById("episode-selector");
  const options = episodeList.map((episode) => {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;
    return option;
  });

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "All episodes";
  episodeSelector.replaceChildren(placeholder, ...options);
}

function renderEpisodes(episodeList, allEpisodes) {
  const episodeListElement = document.getElementById("episodes-list");
  const episodeCount = document.getElementById("episode-count");
  const cardTemplate = document.getElementById("film-card");

  episodeCount.textContent = `Showing ${episodeList.length} of ${allEpisodes.length} episodes`;
  episodeListElement.replaceChildren(
    ...episodeList.map((episode) => createEpisodeCard(episode, cardTemplate)),
  );
}

function createEpisodeCard(episode, cardTemplate) {
  const card = cardTemplate.content.cloneNode(true);
  const episodeCard = card.querySelector(".episode-card");
  const image = card.querySelector("img");
  const summary = card.querySelector(".summary");

  episodeCard.id = `episode-${episode.id}`;
  card.querySelector(".episode-title").textContent =
    `${formatEpisodeCode(episode)} - ${episode.name}`;
  card.querySelector(".season-number").textContent = `Season: ${episode.season}`;
  card.querySelector(".episode-number").textContent = `Episode: ${episode.number}`;
  summary.innerHTML = episode.summary || "";

  if (episode.image && episode.image.medium) {
    image.src = episode.image.medium;
    image.alt = `${episode.name} episode`;
  } else {
    image.remove();
  }

  return card;
}

function formatEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");
  return `S${season}E${number}`;
}

window.onload = setup;