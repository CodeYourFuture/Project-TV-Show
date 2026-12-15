// You can edit ALL of the code here
const rootElement = document.getElementById("root");
let allEpisodes = [];
let allShows = [];
let latestRequestId = 0;
let currentShowId = "";
const showsUrl = "https://api.tvmaze.com/shows";
const requestCache = new Map();

async function fetchDataWithCache(url) {
  if (!requestCache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.status}`);
      }

      return response.json();
    });

    requestCache.set(url, request);
  }

  return requestCache.get(url);
}
async function setup() {
  rootElement.textContent = "Loading Tv-Shows...";

  try {
    allShows = await fetchDataWithCache(showsUrl);
    allShows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
    if (allShows.length === 0) {
      throw new Error("No TV shows were found.");
    }

    currentShowId = String(allShows[0].id);

    await loadEpisodesForShow(currentShowId);
  } catch (error) {
    rootElement.textContent =
      "Failed to load Tv-Shows. Please try again later.";
    console.error(error);
  }
}
async function loadEpisodesForShow(showId) {
  const requestId = ++latestRequestId;
  rootElement.textContent = "Loading episodes...";

  currentShowId = showId;
  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;
  try {
    const episodes = await fetchDataWithCache(url);

    if (requestId !== latestRequestId) {
      return;
    }

    allEpisodes = episodes;
    makePageForEpisodes(allEpisodes);
  } catch (error) {
    if (requestId !== latestRequestId) {
      return;
    }
    rootElement.textContent =
      "Failed to load episodes. Please try again later.";
    console.error(error);
  }
}

function pad(num) {
  // Adds a leading zero to single-digit numbers.
  return String(num).padStart(2, "0");
}

function episodeCode(episode) {
  // Creates a consistent episode code, e.g. S01E02.
  return `S${pad(episode.season)}E${pad(episode.number)}`;
}

// Separates episode card creation so it can be reused
// when displaying all episodes or filtered search results.
function displayEpisodes(episodeList, list) {
  episodeList.forEach((episode) => {
    const card = document.createElement("article");
    card.className = "episode-card";

    const title = document.createElement("h2");
    title.textContent = `${episode.name} — ${episodeCode(episode)}`;
    card.appendChild(title);

    if (episode.image && episode.image.medium) {
      const img = document.createElement("img");
      img.src = episode.image.medium;
      img.alt = episode.name;
      card.appendChild(img);
    }

    const summary = document.createElement("div");
    summary.className = "summary";
    // Summary from the API already contains HTML tags like <p>.
    summary.innerHTML = episode.summary || "";
    card.appendChild(summary);

    const link = document.createElement("a");
    link.href = episode.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View on TVMaze";
    card.appendChild(link);

    list.appendChild(card);
  });
}

// Filters episodes using both the dropdown selection
// and search text, so both controls work together.
function filterEpisodes(episodeList, selectedFilm, searchTerm) {
  return episodeList.filter(function (episode) {
    const name = (episode.name || "").toLowerCase();
    const summary = (episode.summary || "").toLowerCase();

    // Check if the episode matches the dropdown selection.
    const matchesDropdown =
      selectedFilm === "all" || String(episode.id) === selectedFilm;

    // Check if the episode matches the search text.
    const matchesSearch =
      name.includes(searchTerm) || summary.includes(searchTerm);

    // Display an episode only when both conditions match.
    return matchesDropdown && matchesSearch;
  });
}

function makePageForEpisodes(episodeList) {
  rootElement.innerHTML = "";
  const heading = document.createElement("h1");
  heading.textContent = "TV Show Episodes";
  rootElement.appendChild(heading);

  const showSelect = document.createElement("select");
  showSelect.id = "show-select";

  allShows.forEach((show) => {
    const option = document.createElement("option");

    option.value = show.id;
    option.textContent = show.name;

    showSelect.appendChild(option);
  });
  showSelect.value = String(currentShowId);

  showSelect.addEventListener("change", () => {
    loadEpisodesForShow(showSelect.value);
  });
  rootElement.appendChild(showSelect);

  // Creates a search box for finding episodes by name or summary.
  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.id = "search-input";
  searchInput.placeholder = "Search episodes...";
  rootElement.appendChild(searchInput);

  // Creates a dropdown for selecting an individual episode or all episodes.
  const episodeSelect = document.createElement("select");
  episodeSelect.id = "episode-select";
  rootElement.appendChild(episodeSelect);

  const episodeOption = document.createElement("option");
  episodeOption.className = "episode-option";
  episodeOption.value = "all";
  episodeOption.textContent = "All Episodes";
  episodeSelect.appendChild(episodeOption);

  episodeList.forEach(function (episode) {
    const option = document.createElement("option");
    option.value = String(episode.id);
    option.textContent = `${episodeCode(episode)} - ${episode.name}`;
    episodeSelect.appendChild(option);
  });

  // Displays the number of matching episodes out of the total.
  const count = document.createElement("p");
  count.textContent = `Displaying ${episodeList.length} of ${episodeList.length} episodes`;
  rootElement.appendChild(count);

  const list = document.createElement("section");
  list.className = "episodes";

  // Updates the displayed episodes when the dropdown selection changes.
  episodeSelect.addEventListener("change", function () {
    searchInput.value = ""; // Clear the search box
    const selectedFilm = episodeSelect.value;
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredEpisodes = filterEpisodes(
      episodeList,
      selectedFilm,
      searchTerm,
    );

    list.innerHTML = "";

    count.textContent = `Displaying ${filteredEpisodes.length} of ${episodeList.length} episodes`;

    displayEpisodes(filteredEpisodes, list);
  });

  // Updates the displayed episodes as the user types in the search box.
  searchInput.addEventListener("input", function () {
    episodeSelect.value = "all"; // Reset dropdown immediately
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedFilm = episodeSelect.value;

    const filteredEpisodes = filterEpisodes(
      episodeList,
      selectedFilm,
      searchTerm,
    );

    list.innerHTML = "";

    count.textContent = `Displaying ${filteredEpisodes.length} of ${episodeList.length} episodes`;

    displayEpisodes(filteredEpisodes, list);
  });

  rootElement.appendChild(list);

  const credit = document.createElement("footer");
  credit.innerHTML =
    'Data from <a href="https://www.tvmaze.com/" target="_blank" rel="noopener noreferrer">TVMaze.com</a>';
  rootElement.appendChild(credit);

  // Displays all episodes when the page first loads.
  displayEpisodes(episodeList, list);
}

// Runs setup() after the page has finished loading.
window.onload = setup;
