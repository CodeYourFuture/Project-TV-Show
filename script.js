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

async function setup() {
  const episodeListElement = document.getElementById("episodes-list");
  const episodeCountElement = document.getElementById("episode-count");
  const showSelector = document.getElementById("show-selector");
  const searchInput = document.getElementById("episode-search");
  const episodeSelector = document.getElementById("episode-selector");
  const pageHeading = document.querySelector("h1");
  let allEpisodes = [];
  let episodeRequestId = 0;

  async function loadEpisodes(showId) {
    const requestId = ++episodeRequestId;
    allEpisodes = [];
    episodeListElement.textContent = "Loading episodes, please wait...";
    episodeCountElement.textContent = "";
    populateEpisodeSelector([]);

    try {
      const episodes = await fetchJsonOnce(episodeEndpoint(showId));
      if (!Array.isArray(episodes)) {
        throw new Error("The episodes API returned invalid data");
      }

      if (requestId !== episodeRequestId) {
        return;
      }

      allEpisodes = episodes;
      populateEpisodeSelector(allEpisodes);
      renderEpisodes(allEpisodes, allEpisodes);
    } catch (error) {
      if (requestId !== episodeRequestId) {
        return;
      }

      console.error(`Failed to load episodes for show ${showId}:`, error);
      episodeListElement.textContent =
        "Sorry, we couldn't load the episodes right now. Please try again later.";
    }
  }

  showSelector.addEventListener("change", () => {
    if (!showSelector.value) {
      return;
    }

    const selectedShow = showSelector.selectedOptions[0];
    pageHeading.textContent = `${selectedShow.textContent} episodes`;
    searchInput.value = "";
    episodeSelector.value = "";
    void loadEpisodes(showSelector.value);
  });

  searchInput.addEventListener("input", () => {
    episodeSelector.value = "";
    const matchingEpisodes = filterEpisodes(allEpisodes, searchInput.value);
    renderEpisodes(matchingEpisodes, allEpisodes);
  });

  episodeSelector.addEventListener("change", () => {
    if (!episodeSelector.value) {
      searchInput.value = "";
      renderEpisodes(allEpisodes, allEpisodes);
      return;
    }

    searchInput.value = "";
    const selectedEpisode = allEpisodes.filter(
      (episode) => String(episode.id) === episodeSelector.value,
    );
    renderEpisodes(selectedEpisode, allEpisodes);
  });

  void loadShowOptions();
  void loadEpisodes("82");
}

async function loadShowOptions() {
  const showSelector = document.getElementById("show-selector");

  try {
    const shows = await fetchJsonOnce(showEndpoint);
    if (!Array.isArray(shows)) {
      throw new Error("The shows API returned invalid data");
    }

    const options = [...shows]
      .sort((firstShow, secondShow) =>
        firstShow.name.localeCompare(secondShow.name, undefined, {
          sensitivity: "base",
        }),
      )
      .map((show) => {
        const option = document.createElement("option");
        option.value = show.id;
        option.textContent = show.name;
        return option;
      });

    showSelector.append(...options);
    showSelector.value = "82";
  } catch (error) {
    console.error("Failed to load TVMaze shows:", error);
    const errorOption = document.createElement("option");
    errorOption.value = "";
    errorOption.textContent = "Unable to load shows";
    errorOption.disabled = true;
    showSelector.replaceChildren(errorOption);
  }
}

function filterEpisodes(episodeList, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return episodeList;
  }

  return episodeList.filter((episode) => {
    const nameMatches = episode.name.toLowerCase().includes(normalizedSearchTerm);
    const summaryText = document.createElement("div");
    summaryText.innerHTML = episode.summary || "";
    const summaryMatches = summaryText.textContent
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
