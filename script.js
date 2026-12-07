const SHOWS_URL = "https://api.tvmaze.com/shows";
const DEFAULT_SHOW_ID = "82";
const ALL_EPISODES_VALUE = "all";

let allEpisodes = [];
let currentShowId = null;

// Remembers every request, so the same URL is never fetched twice per visit
const requestCache = new Map();

function fetchJsonOnce(url) {
  if (!requestCache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    });
    // If the request fails, forget it so the user can try again
    request.catch(() => requestCache.delete(url));
    requestCache.set(url, request);
  }
  return requestCache.get(url);
}

async function setup() {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "<p>Loading shows... Please wait.</p>";

  try {
    const shows = await fetchJsonOnce(SHOWS_URL);
    populateShowSelector(shows);

    const searchInput = document.getElementById("search-input");
    const episodeSelect = document.getElementById("episode-select");
    const showSelect = document.getElementById("show-select");

    searchInput.addEventListener("input", handleSearch);
    episodeSelect.addEventListener("change", handleSelect);
    showSelect.addEventListener("change", handleShowSelect);

    await loadShow(showSelect.value);
  } catch (error) {
    console.error(error);
    showError("Failed to load shows. Please check your connection and try again.");
  }
}

function showError(message) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = `<p style="color: red; font-weight: bold;">${message}</p>`;
}

// ---------- Show selector ----------
function populateShowSelector(shows) {
  const episodeSelect = document.getElementById("episode-select");

  const showSelect = document.createElement("select");
  showSelect.id = "show-select";
  showSelect.setAttribute("aria-label", "Select a show");

  const sortedShows = [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );

  for (const show of sortedShows) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelect.appendChild(option);
  }

  const hasDefaultShow = sortedShows.some(
    (show) => String(show.id) === DEFAULT_SHOW_ID,
  );
  if (hasDefaultShow) {
    showSelect.value = DEFAULT_SHOW_ID;
  }

  episodeSelect.before(showSelect);
}

function handleShowSelect() {
  loadShow(document.getElementById("show-select").value);
}

async function loadShow(showId) {
  currentShowId = showId;
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "<p>Loading episodes... Please wait.</p>";

  try {
    const episodes = await fetchJsonOnce(`${SHOWS_URL}/${showId}/episodes`);

    // The user may have picked another show while this one was loading
    if (showId !== currentShowId) return;

    allEpisodes = episodes;
    document.getElementById("search-input").value = "";
    populateSelector(allEpisodes);
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length);
  } catch (error) {
    if (showId !== currentShowId) return;

    console.error(error);
    allEpisodes = [];
    populateSelector(allEpisodes);
    updateCount(0, 0);
    showError("Failed to load episodes. Please check your connection and try again.");
  }
}

// ---------- Search ----------
function handleSearch() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  // reset the selector whenever the user types
  document.getElementById("episode-select").value = ALL_EPISODES_VALUE;

  const filteredEpisodes = allEpisodes.filter((episode) => {
    const name = episode.name.toLowerCase();
    const summary = (episode.summary || "").toLowerCase();
    return name.includes(searchTerm) || summary.includes(searchTerm);
  });

  makePageForEpisodes(filteredEpisodes);
  updateCount(filteredEpisodes.length, allEpisodes.length);
}

// ---------- Episode selector ----------
function populateSelector(episodeList) {
  const selectElem = document.getElementById("episode-select");
  selectElem.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = ALL_EPISODES_VALUE;
  allOption.textContent = "Show all episodes";
  selectElem.appendChild(allOption);

  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    selectElem.appendChild(option);
  }
}

function handleSelect() {
  const selectedValue = document.getElementById("episode-select").value;

  // clear the search box when the user picks from the selector
  document.getElementById("search-input").value = "";

  if (selectedValue === ALL_EPISODES_VALUE) {
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length);
    return;
  }

  const selectedEpisodes = allEpisodes.filter(
    (episode) => String(episode.id) === selectedValue,
  );

  makePageForEpisodes(selectedEpisodes);
  updateCount(selectedEpisodes.length, allEpisodes.length);
}

// ---------- Helpers ----------
function formatEpisodeCode(season, number) {
  return (
    `S` +
    String(season).padStart(2, "0") +
    `E` +
    String(number).padStart(2, "0")
  );
}

function updateCount(shown, total) {
  const countElem = document.getElementById("episode-count");
  if (countElem) {
    countElem.textContent = `Displaying ${shown}/${total} episodes`;
  }
}

// ---------- Page building ----------
function makePageForEpisodes(filteredEpisodes) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";

  for (const episode of filteredEpisodes) {
    const card = createEpisodeCard(episode);
    rootElem.appendChild(card);
  }
}

function createEpisodeCard(episode) {
  const { name, image, summary } = episode;
  const episodeCode = formatEpisodeCode(episode.season, episode.number);

  const templateElem = document.getElementById("template-card-episode");
  const cardClone = templateElem.content.cloneNode(true);
  const articleElem = cardClone.querySelector(".episode-card");
  if (articleElem) {
    articleElem.id = `episode-${episode.id}`;
  }

  cardClone.querySelector(".episode-name").textContent = name;
  cardClone.querySelector(".episode-code").textContent = episodeCode;

  if (image) {
    cardClone.querySelector(".episode-image").src = image.medium;
    cardClone.querySelector(".episode-image").alt = name;
  } else {
    cardClone.querySelector(".episode-image").style.display = "none";
  }

  if (summary) {
    cardClone.querySelector(".episode-summary").textContent = summary.replace(
      /<[^>]*>/g,
      "",
    ); // removes ALL html tags like <p>, </p>, <b>
  } else {
    cardClone.querySelector(".episode-summary").textContent =
      "No summary available.";
  }

  return cardClone;
}

window.onload = setup;
