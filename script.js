// Store all episodes for the currently selected show
let allShows = [];
let allEpisodes = [];
let latestRequestId = 0;
// Cache every API request so the same URL is never fetched twice
const requestCache = new Map();
const showsUrl = "https://api.tvmaze.com/shows";

// Fetch JSON only once per URL during this page visit
async function fetchJsonOnce(url) {
  if (!requestCache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`);
      }

      return response.json();
    });

    requestCache.set(url, request);
  }

  return requestCache.get(url);
}

async function setup() {
  const root = document.getElementById("root");
  const showSelect = document.getElementById("show-select");
  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");

  root.textContent = "Loading TV shows, please wait...";

  // Listen for show selection
  showSelect.addEventListener("change", () => {
    loadEpisodesForShow(showSelect.value);
  });

  // Live search
  searchInput.addEventListener("input", () => {
    episodeSelect.value = "all";

    const term = searchInput.value.trim().toLowerCase();

    const filtered = allEpisodes.filter((episode) => {
      const name = (episode.name || "").toLowerCase();
      const summary = (episode.summary || "").toLowerCase();

      return name.includes(term) || summary.includes(term);
    });

    makePageForEpisodes(filtered);
    updateCount(filtered.length, allEpisodes.length, countDisplay);
  });

  // Episode selector
  episodeSelect.addEventListener("change", () => {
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
  });

  try {
    // Fetch all available shows
    const shows = await fetchJsonOnce(showsUrl);
    console.log(shows);
    // Sort shows alphabetically, ignoring uppercase/lowercase
    shows.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );

    // Populate the show dropdown
    showSelect.innerHTML = "";

    shows.forEach((show) => {
      const option = document.createElement("option");
      option.value = show.id;
      option.textContent = show.name;
      showSelect.appendChild(option);
    });

    if (shows.length === 0) {
      throw new Error("No TV shows were found.");
    }

    // Select and load the first show
    showSelect.value = String(shows[0].id);
    await loadEpisodesForShow(showSelect.value);
  } catch (error) {
    root.textContent =
      "Sorry, we couldn't load the TV shows. Please try again later.";
    console.error(error);
  }
}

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
    const summary = document.createElement("p");
    summary.innerHTML = show.summary || "No summary available.";

    // Genres
    const genres = document.createElement("p");
    genres.textContent = `Genres: ${show.genres.join(", ")}`;

    // Status
    const status = document.createElement("p");
    status.textContent = `Status: ${show.status}`;

    // Rating
    const rating = document.createElement("p");
    rating.textContent = `Rating: ${show.rating.average ?? "Not available"}`;

    // Runtime
    const runtime = document.createElement("p");
    runtime.textContent = `Runtime: ${show.runtime ?? "Not available"} minutes`;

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

async function openShow(show) {
  const showsView = document.getElementById("shows-view");
  const episodesView = document.getElementById("episodes-view");
  const selectedShowTitle = document.getElementById("selected-show-title");

  showsView.hidden = true;
  episodesView.hidden = false;

  selectedShowTitle.textContent = show.name;

  await loadEpisodesForShow(show.id);
}

// Load episodes for the selected show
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

function setupEpisodeSelector(selectEl) {
  selectEl.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "Show all episodes";
  selectEl.appendChild(allOption);

  allEpisodes.forEach((episode) => {
    const option = document.createElement("option");

    const code = `S${String(episode.season).padStart(2, "0")}E${String(
      episode.number,
    ).padStart(2, "0")}`;

    option.value = `${episode.season}-${episode.number}`;
    option.textContent = `${code} - ${episode.name}`;

    selectEl.appendChild(option);
  });
}

function makePageForEpisodes(episodeList) {
  const root = document.getElementById("root");
  root.innerHTML = "";

  episodeList.forEach((episode) => {
    const card = document.createElement("section");
    card.classList.add("episode-card");

    const title = document.createElement("h2");
    title.classList.add("episode-title");
    title.textContent = `${episode.name} S${String(episode.season).padStart(
      2,
      "0",
    )}E${String(episode.number).padStart(2, "0")}`;

    const photo = document.createElement("img");
    photo.classList.add("episode-image");

    if (episode.image && episode.image.medium) {
      photo.src = episode.image.medium;
    } else {
      photo.remove();
    }

    photo.alt = episode.name;

    const description = document.createElement("p");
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

function updateCount(showing, total, el) {
  el.textContent = `Displaying ${showing}/${total} episodes`;
}

window.onload = setup;
