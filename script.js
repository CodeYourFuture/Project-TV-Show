const rootElement = document.getElementById("root");

// Store each API request so the same URL is never fetched twice.
const requestCache = new Map();

// Store the episode page for each show.
const episodeViews = new Map();

// Identify the latest show request to prevent stale responses.
let currentShowRequestId = 0;

async function fetchData(url) {
  if (!requestCache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      return response.json();
    });

    requestCache.set(url, request);
  }

  return requestCache.get(url);
}

async function setup() {
  rootElement.textContent = "Loading shows...";

  try {
    const allShows = await fetchData("https://api.tvmaze.com/shows");
    makePageForShows(allShows);
  } catch (error) {
    rootElement.textContent = "Failed to load shows. Please try again later.";

    console.error(error);
  }
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function episodeCode(episode) {
  return `S${pad(episode.season)}E${pad(episode.number)}`;
}

// ---------- SHOW LISTING ----------

function makePageForShows(allShows) {
  rootElement.innerHTML = "";

  const showsView = document.createElement("section");
  showsView.id = "shows-view";

  const heading = document.createElement("h1");
  heading.textContent = "TV Shows";
  showsView.appendChild(heading);

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.id = "show-search";
  searchInput.placeholder = "Search shows by name, genre or summary...";
  showsView.appendChild(searchInput);

  const count = document.createElement("p");
  showsView.appendChild(count);

  const showList = document.createElement("section");
  showList.className = "shows";
  showsView.appendChild(showList);

  const episodesView = document.createElement("section");
  episodesView.id = "episodes-view";
  episodesView.hidden = true;

  rootElement.append(showsView, episodesView);

  function renderShows(searchTerm = "") {
    const filteredShows = allShows
      .filter((show) => {
        const searchableText = [
          show.name,
          (show.genres || []).join(" "),
          show.summary || "",
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(searchTerm);
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          sensitivity: "base",
        }),
      );

    showList.innerHTML = "";

    count.textContent = `Displaying ${filteredShows.length} of ${allShows.length} shows`;

    filteredShows.forEach((show) => {
      const card = document.createElement("article");
      card.className = "show-card";

      const title = document.createElement("h2");

      const showButton = document.createElement("button");
      showButton.className = "show-title";
      showButton.textContent = show.name;

      showButton.addEventListener("click", () => {
        openShow(show, showsView, episodesView);
      });

      title.appendChild(showButton);
      card.appendChild(title);

      if (show.image?.medium) {
        const image = document.createElement("img");
        image.src = show.image.medium;
        image.alt = show.name;
        card.appendChild(image);
      }

      const summary = document.createElement("div");
      summary.className = "summary";
      summary.innerHTML = show.summary || "No summary available.";
      card.appendChild(summary);

      const details = document.createElement("p");

      details.textContent =
        `Genres: ${(show.genres || []).join(", ") || "Not available"} | ` +
        `Status: ${show.status || "Not available"} | ` +
        `Rating: ${show.rating?.average ?? "Not available"} | ` +
        `Runtime: ${show.runtime ?? "Not available"} minutes`;

      card.appendChild(details);
      showList.appendChild(card);
    });
  }

  searchInput.addEventListener("input", () => {
    renderShows(searchInput.value.toLowerCase().trim());
  });

  renderShows();
}

// ---------- EPISODE LISTING ----------

async function openShow(show, showsView, episodesView) {
  // Create a new ID for this show request.
  const requestId = ++currentShowRequestId;

  showsView.hidden = true;
  episodesView.hidden = false;

  // If this show's page already exists, show it without rebuilding it.
  if (episodeViews.has(show.id)) {
    const existingView = episodeViews.get(show.id);

    episodesView.innerHTML = "";
    episodesView.appendChild(existingView);
    return;
  }

  episodesView.textContent = "Loading episodes...";

  try {
    const url = `https://api.tvmaze.com/shows/${show.id}/episodes`;
    const episodes = await fetchData(url);

    // Ignore this response if another show was selected meanwhile.
    if (requestId !== currentShowRequestId) {
      return;
    }

    const page = makePageForEpisodes(episodes, show, showsView, episodesView);

    episodeViews.set(show.id, page);

    episodesView.innerHTML = "";
    episodesView.appendChild(page);
  } catch (error) {
    // Ignore errors belonging to an older request.
    if (requestId !== currentShowRequestId) {
      return;
    }

    episodesView.textContent =
      "Failed to load episodes. Please try again later.";

    console.error(error);
  }
}

function makePageForEpisodes(episodeList, show, showsView, episodesView) {
  const page = document.createElement("div");

  const backButton = document.createElement("button");
  backButton.textContent = "← Back to Shows";

  backButton.addEventListener("click", () => {
    // Invalidate any request that might still be in progress.
    currentShowRequestId++;

    episodesView.hidden = true;
    showsView.hidden = false;
  });

  page.appendChild(backButton);

  const heading = document.createElement("h1");
  heading.textContent = `${show.name} Episodes`;
  page.appendChild(heading);

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.placeholder = "Search episodes...";
  page.appendChild(searchInput);

  const episodeSelect = document.createElement("select");

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Episodes";
  episodeSelect.appendChild(allOption);

  episodeList.forEach((episode) => {
    const option = document.createElement("option");
    option.value = String(episode.id);
    option.textContent = `${episodeCode(episode)} - ${episode.name}`;

    episodeSelect.appendChild(option);
  });

  page.appendChild(episodeSelect);

  const count = document.createElement("p");
  page.appendChild(count);

  const list = document.createElement("section");
  list.className = "episodes";
  page.appendChild(list);

  function renderEpisodes() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedEpisode = episodeSelect.value;

    const filteredEpisodes = episodeList.filter((episode) => {
      const matchesSearch =
        episode.name.toLowerCase().includes(searchTerm) ||
        (episode.summary || "").toLowerCase().includes(searchTerm);

      const matchesSelection =
        selectedEpisode === "all" || String(episode.id) === selectedEpisode;

      return matchesSearch && matchesSelection;
    });

    count.textContent = `Displaying ${filteredEpisodes.length} of ${episodeList.length} episodes`;

    list.innerHTML = "";
    displayEpisodes(filteredEpisodes, list);
  }

  searchInput.addEventListener("input", renderEpisodes);
  episodeSelect.addEventListener("change", renderEpisodes);

  renderEpisodes();

  return page;
}

function displayEpisodes(episodeList, list) {
  episodeList.forEach((episode) => {
    const card = document.createElement("article");
    card.className = "episode-card";

    const title = document.createElement("h2");
    title.textContent = `${episode.name} — ${episodeCode(episode)}`;

    card.appendChild(title);

    if (episode.image?.medium) {
      const image = document.createElement("img");
      image.src = episode.image.medium;
      image.alt = episode.name;
      card.appendChild(image);
    }

    const summary = document.createElement("div");
    summary.className = "summary";
    summary.innerHTML = episode.summary || "No summary available.";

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

window.onload = setup;
