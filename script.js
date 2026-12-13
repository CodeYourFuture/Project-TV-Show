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

function setElementVisibility(element, visible) {
  if (!element) {
    return;
  }
  element.hidden = !visible;
  element.style.display = visible ? "" : "none";
}

async function setup() {
  const showsListElement = document.getElementById("shows-list");
  const episodeListElement = document.getElementById("episodes-list");
  const episodeCountElement = document.getElementById("episode-count");
  const showSelector = document.getElementById("show-selector");
  const searchInput = document.getElementById("episode-search");
  const searchLabel = document.querySelector('label[for="episode-search"]');
  const episodeSelector = document.getElementById("episode-selector");
  const episodeFilterGroup = document.getElementById("episode-filter-group");
  const backToShowsButton = document.getElementById("back-to-shows");
  const pageHeading = document.querySelector("h1");

  let allShows = [];
  let currentView = "shows"; // "shows" | "episodes"
  let activeShowId = null;
  let allEpisodes = [];
  let episodeRequestId = 0;

  function syncSearchUi(view) {
    if (!searchInput) {
      return;
    }

    if (view === "shows") {
      if (searchLabel) {
        searchLabel.textContent = "Search shows";
      }
      searchInput.placeholder = "Name, genre, or summary...";
    } else {
      if (searchLabel) {
        searchLabel.textContent = "Search episodes";
      }
      searchInput.placeholder = "Episode title or summary...";
    }
  }

  function showShowsListing() {
    currentView = "shows";
    activeShowId = null;
    allEpisodes = [];
    episodeRequestId++;

    if (pageHeading) {
      pageHeading.textContent = "TV Shows";
    }
    if (showSelector) {
      showSelector.value = "all";
    }
    setElementVisibility(backToShowsButton, false);
    setElementVisibility(episodeFilterGroup, false);

    if (episodeSelector) {
      episodeSelector.value = "";
    }
    populateEpisodeSelector([]);

    setElementVisibility(showsListElement, true);
    setElementVisibility(episodeListElement, false);
    if (episodeListElement) {
      episodeListElement.replaceChildren();
    }

    syncSearchUi("shows");
    const term = searchInput ? searchInput.value : "";
    renderShows(filterShows(allShows, term), allShows);
  }

  async function openShowEpisodes(showId, showName) {
    const resolvedId = String(showId);
    const requestId = ++episodeRequestId;

    currentView = "episodes";
    activeShowId = resolvedId;
    allEpisodes = [];

    const matchedShow = allShows.find((show) => String(show.id) === resolvedId);
    const displayName = showName || matchedShow?.name || `Show ${resolvedId}`;

    if (pageHeading) {
      pageHeading.textContent = `${displayName} episodes`;
    }
    if (showSelector) {
      showSelector.value = resolvedId;
    }
    setElementVisibility(backToShowsButton, true);
    setElementVisibility(episodeFilterGroup, true);

    setElementVisibility(showsListElement, false);
    setElementVisibility(episodeListElement, true);
    if (episodeListElement) {
      episodeListElement.textContent = "Loading episodes, please wait...";
    }
    if (episodeCountElement) {
      episodeCountElement.textContent = "";
    }
    if (searchInput) {
      searchInput.value = "";
    }
    if (episodeSelector) {
      episodeSelector.value = "";
    }
    populateEpisodeSelector([]);
    syncSearchUi("episodes");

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
      if (episodeListElement) {
        episodeListElement.textContent =
          "Sorry, we couldn't load the episodes right now. Please try again later.";
      }
    }
  }

  async function initShowsListing() {
    currentView = "shows";
    setElementVisibility(backToShowsButton, false);
    setElementVisibility(episodeFilterGroup, false);
    setElementVisibility(showsListElement, true);
    setElementVisibility(episodeListElement, false);
    if (showsListElement) {
      showsListElement.textContent = "Loading shows, please wait...";
    }
    if (episodeCountElement) {
      episodeCountElement.textContent = "";
    }
    syncSearchUi("shows");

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
      if (showSelector) {
        showSelector.value = "all";
      }
      const term = searchInput ? searchInput.value : "";
      renderShows(filterShows(allShows, term), allShows);
    } catch (error) {
      console.error("Failed to load TVMaze shows:", error);
      if (showSelector) {
        const errorOption = document.createElement("option");
        errorOption.value = "";
        errorOption.textContent = "Unable to load shows";
        errorOption.disabled = true;
        showSelector.replaceChildren(errorOption);
      }
      if (showsListElement) {
        showsListElement.textContent =
          "Sorry, we couldn't load the shows right now. Please try again later.";
      }
    }
  }

  if (showsListElement) {
    showsListElement.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-show-id]");
      if (!trigger) {
        return;
      }
      const showId = trigger.getAttribute("data-show-id");
      const showName = trigger.getAttribute("data-show-name") || "";
      if (showId) {
        void openShowEpisodes(showId, showName);
      }
    });
  }

  if (backToShowsButton) {
    backToShowsButton.addEventListener("click", () => {
      showShowsListing();
    });
  }

  if (showSelector) {
    showSelector.addEventListener("change", () => {
      if (!showSelector.value || showSelector.value === "all") {
        showShowsListing();
        return;
      }

      const selectedShow = showSelector.selectedOptions[0];
      void openShowEpisodes(showSelector.value, selectedShow?.textContent);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      if (currentView === "shows") {
        renderShows(filterShows(allShows, searchInput.value), allShows);
        return;
      }

      if (episodeSelector) {
        episodeSelector.value = "";
      }
      const matchingEpisodes = filterEpisodes(allEpisodes, searchInput.value);
      renderEpisodes(matchingEpisodes, allEpisodes);
    });
  }

  if (episodeSelector) {
    episodeSelector.addEventListener("change", () => {
      if (searchInput) {
        searchInput.value = "";
      }

      if (!episodeSelector.value) {
        renderEpisodes(allEpisodes, allEpisodes);
        return;
      }

      const selectedEpisode = allEpisodes.filter(
        (episode) => String(episode.id) === episodeSelector.value,
      );
      renderEpisodes(selectedEpisode, allEpisodes);
    });
  }

  function renderShows(showList, totalShows) {
    if (episodeCountElement) {
      episodeCountElement.textContent = `Showing ${showList.length} of ${totalShows.length} shows`;
    }
    if (showsListElement) {
      showsListElement.replaceChildren(...showList.map((show) => createShowCard(show)));
    }
  }

  void initShowsListing();
}

function populateShowSelector(shows) {
  const showSelector = document.getElementById("show-selector");
  if (!showSelector) {
    return;
  }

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

function createShowCard(show) {
  const card = document.createElement("article");
  card.className = "show-card";
  card.id = `show-${show.id}`;

  const titleHeading = document.createElement("h2");
  titleHeading.className = "show-title";

  const titleButton = document.createElement("button");
  titleButton.type = "button";
  titleButton.className = "show-title-button";
  titleButton.textContent = show.name;
  titleButton.setAttribute("data-show-id", String(show.id));
  titleButton.setAttribute("data-show-name", show.name);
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
  if (!episodeSelector) {
    return;
  }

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

  if (episodeCount) {
    episodeCount.textContent = `Showing ${episodeList.length} of ${allEpisodes.length} episodes`;
  }
  if (episodeListElement && cardTemplate) {
    episodeListElement.replaceChildren(
      ...episodeList.map((episode) => createEpisodeCard(episode, cardTemplate)),
    );
  }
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