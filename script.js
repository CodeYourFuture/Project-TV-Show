// Store all shows and episodes, and track the latest episode request
let allShows = [];
let allEpisodes = [];
let latestRequestId = 0;

// Cache API data so the same URL doesn't need to be fetched again
const requestCache = new Map();
const showsUrl = "https://api.tvmaze.com/shows";

// Fetch data from a URL and reuse it if we have already fetched it
async function fetchJsonOnce(url) {
  // Check if we already have data for this URL
  if (requestCache.has(url)) {
    return requestCache.get(url);
  }
  // Send a request to the API and wait for the response
  const response = await fetch(url);
  // Check if the request was successful
  if (!response.ok) {
    throw new Error(`Failed to load data: ${response.status}`);
  }
  // Convert the response into JavaScript data and save it in the cache
  const realData = await response.json();
  requestCache.set(url, realData);
  return realData;
}
// Set up the page, load all TV shows and connect the event listeners
async function setup() {
  const showsContainer = document.getElementById("shows-container");
  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");
  const backLink = document.getElementById("back-to-shows");
  const showSelect = document.getElementById("show-select");
  const episodeShowSelect = document.getElementById("episode-show-select");

  showsContainer.textContent = "Loading TV shows, please wait...";

  backLink.addEventListener("click", (event) => {
    event.preventDefault();
    backToShows();
  });

  // Live search
  searchInput.addEventListener("input", handleEpisodeSearch);
  episodeSelect.addEventListener("change", handleEpisodeSelection);
  showSelect.addEventListener("change", handleShowSelection);
  episodeShowSelect.addEventListener("change", handleEpisodeShowSelection);

  try {
    // Fetch all available shows
    allShows = await fetchJsonOnce(showsUrl);
    // Sort shows alphabetically, ignoring uppercase/lowercase
    allShows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );

    [showSelect, episodeShowSelect].forEach((select) => {
      select.innerHTML = "";
      allShows.forEach((show) => {
        const option = document.createElement("option");
        option.value = show.id;
        option.textContent = show.name;
        select.appendChild(option);
      });
    });

    if (allShows.length === 0) {
      throw new Error("No TV shows were found.");
    }
    makePageForShows(allShows);
    setupShowSearch();
  } catch (error) {
    showsContainer.textContent =
      "Sorry, we couldn't load the TV shows. Please try again later.";
    console.error(error);
  }
}
// Find the selected show and open its episodes
function handleEpisodeShowSelection() {
  const episodeShowSelect = document.getElementById("episode-show-select");

  const selectedShow = allShows.find(
    (show) => String(show.id) === episodeShowSelect.value,
  );

  if (selectedShow) {
    openShow(selectedShow);
  }
}
// Find the selected show from the main dropdown and open its episodes
function handleShowSelection() {
  const showSelect = document.getElementById("show-select");

  const selectedShow = allShows.find(
    (show) => String(show.id) === showSelect.value,
  );

  if (selectedShow) {
    openShow(selectedShow);
  }
}
// Filter episodes by their name or summary as the user types
function handleEpisodeSearch() {
  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");

  episodeSelect.value = "all";

  const term = searchInput.value.trim().toLowerCase();

  const filtered = allEpisodes.filter((episode) => {
    const name = (episode.name || "").toLowerCase();
    const summary = (episode.summary || "").toLowerCase();

    return name.includes(term) || summary.includes(term);
  });

  makePageForEpisodes(filtered);
  updateCount(filtered.length, allEpisodes.length, countDisplay);
}
// Display all episodes or filter by the selected episode
function handleEpisodeSelection() {
  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");

  searchInput.value = "";

  const value = episodeSelect.value;

  if (value === "all") {
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length, countDisplay);
    return;
  }

  const selected = allEpisodes.filter(
    (episode) => `${episode.season}-${episode.number}` === value,
  );

  makePageForEpisodes(selected);
  updateCount(selected.length, allEpisodes.length, countDisplay);
}
// Create and display a card for each TV show
function makePageForShows(showList) {
  const showsContainer = document.getElementById("shows-container");
  showsContainer.innerHTML = "";
  showList.forEach((show) => {
    const card = document.createElement("section");
    card.classList.add("show-card");

    // Show name
    const name = document.createElement("h2");
    name.textContent = show.name;
    name.addEventListener("click", () => {
      openShow(show);
    });

    // Show image
    const image = document.createElement("img");
    image.src = show.image?.medium || "";
    image.alt = show.name;

    // Show summary
    const summary = document.createElement("div");
    summary.classList.add("summary");
    summary.innerHTML = show.summary || "No summary available.";

    // Genres
    const genres = createShowDetail(
      "🎭",
      "Genres",
      (show.genres || []).join(", ") || "Not available",
    );

    // Status
    const status = createShowDetail(
      "📺",
      "Status",
      show.status || "Not available",
    );

    // Rating
    const rating = createShowDetail(
      "⭐",
      "Rating",
      String(show.rating?.average ?? "Not available"),
    );
    // Runtime
    const runtime = createShowDetail(
      "⏱️",
      "Runtime",
      `${show.runtime ?? "Not available"} minutes`,
    );
    card.appendChild(name);
    if (show.image?.medium) {
      card.appendChild(image);
    }
    card.appendChild(summary);
    card.appendChild(genres);
    card.appendChild(status);
    card.appendChild(rating);
    card.appendChild(runtime);

    showsContainer.appendChild(card);
  });
}
// Open the selected show and display its episodes
async function openShow(show) {
  const showsView = document.getElementById("shows-view");
  const episodesView = document.getElementById("episodes-view");
  const selectedShowTitle = document.getElementById("selected-show-title");

  document.getElementById("show-select").value = String(show.id);
  document.getElementById("episode-show-select").value = String(show.id);

  showsView.hidden = true;
  episodesView.hidden = false;

  selectedShowTitle.textContent = show.name;

  await loadEpisodesForShow(show.id);
}
// Return to the TV shows list
function backToShows() {
  const showsView = document.getElementById("shows-view");
  const episodesView = document.getElementById("episodes-view");

  episodesView.hidden = true;
  showsView.hidden = false;
}
// Connect the show search input to its event handler
function setupShowSearch() {
  const showSearch = document.getElementById("show-search");

  showSearch.addEventListener("input", handleShowSearch);
}
// Filter shows by their name, genres or summary
function handleShowSearch() {
  const showSearch = document.getElementById("show-search");

  const term = showSearch.value.trim().toLowerCase();

  const filteredShows = allShows.filter((show) => {
    const name = show.name.toLowerCase();
    const genres = (show.genres || []).join(" ").toLowerCase();
    const summary = (show.summary || "").toLowerCase();

    return (
      name.includes(term) || genres.includes(term) || summary.includes(term)
    );
  });

  makePageForShows(filteredShows);
}

// Fetch and display episodes for the selected show
async function loadEpisodesForShow(showId) {
  const requestId = ++latestRequestId;

  const root = document.getElementById("root");
  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");

  root.textContent = "Loading episodes, please wait...";
  searchInput.value = "";
  episodeSelect.innerHTML = "";
  countDisplay.textContent = "";

  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;

  try {
    const episodes = await fetchJsonOnce(url);
    if (requestId !== latestRequestId) {
      return;
    }
    allEpisodes = episodes;

    setupEpisodeSelector(episodeSelect);
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length, countDisplay);
  } catch (error) {
    if (requestId !== latestRequestId) {
      return;
    }
    root.textContent =
      "Sorry, we couldn't load the episodes. Please try again later.";
    console.error(error);
  }
}
// Create an episode code such as S01E02
function getEpisodeCode(episode) {
  return `S${String(episode.season).padStart(2, "0")}E${String(
    episode.number,
  ).padStart(2, "0")}`;
}
// Fill the episode dropdown with all episodes
function setupEpisodeSelector(selectEl) {
  selectEl.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "Show all episodes";
  selectEl.appendChild(allOption);

  allEpisodes.forEach((episode) => {
    const option = document.createElement("option");
    const code = getEpisodeCode(episode);

    option.value = `${episode.season}-${episode.number}`;
    option.textContent = `${code} - ${episode.name}`;

    selectEl.appendChild(option);
  });
}
// Create and display a card for each episode
function makePageForEpisodes(episodeList) {
  const root = document.getElementById("root");
  root.innerHTML = "";

  episodeList.forEach((episode) => {
    const card = document.createElement("section");
    card.classList.add("episode-card");

    const title = document.createElement("h2");
    title.classList.add("episode-title");
    title.textContent = `${episode.name} ${getEpisodeCode(episode)}`;
    const photo = document.createElement("img");
    photo.classList.add("episode-image");

    if (episode.image?.medium) {
      photo.src = episode.image.medium;
    }

    photo.alt = episode.name;

    const description = document.createElement("div");
    description.classList.add("summary");
    description.innerHTML = episode.summary || "";

    const link = document.createElement("a");
    link.textContent = "TVMaze.com";
    link.href = episode.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    card.appendChild(title);

    if (episode.image && episode.image.medium) {
      card.appendChild(photo);
    }

    card.appendChild(description);
    card.appendChild(link);

    root.appendChild(card);
  });
}
// Update the number of episodes currently displayed
function updateCount(showing, total, el) {
  el.textContent = `Displaying ${showing}/${total} episodes`;
}
// Create a detail paragraph for a TV show using an icon, label and value
function createShowDetail(icon, label, value) {
  const detail = document.createElement("p");

  detail.textContent = `${icon} ${label}: ${value}`;

  return detail;
}
// Run the setup function when the page finishes loading
window.onload = setup;
