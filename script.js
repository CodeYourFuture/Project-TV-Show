const rootElement = document.getElementById("root");

// Cache API requests to avoid fetching the same URL twice.
const requestCache = new Map();

// Store each show's episode page so its UI state can be reused.
const episodeViews = new Map();

// Track the latest show request to ignore outdated responses.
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

// ---------- SHOW CARD ----------

// Create and return one show card.
function createShowCard(show, onSelect) {
  const card = document.createElement("article");
  card.className = "show-card";

  const title = document.createElement("h2");
  const showButton = document.createElement("button");
  showButton.className = "show-title";
  showButton.textContent = show.name;
  showButton.addEventListener("click", onSelect);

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

  return card;
}

// ---------- SHOW LISTING ----------

function makePageForShows(allShows) {
  rootElement.innerHTML = "";

  const showsView = document.createElement("section");
  showsView.id = "shows-view";

  const heading = document.createElement("h1");
  heading.textContent = "TV Shows";
  showsView.appendChild(heading);

  // Create the show selector.
  const showLabel = document.createElement("label");
  showLabel.htmlFor = "show-select";
  showLabel.textContent = "Choose a TV show:";

  const showSelect = document.createElement("select");
  showSelect.id = "show-select";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select a show";
  showSelect.appendChild(defaultOption);

  // Sort shows alphabetically, ignoring letter case.
  const sortedShows = [...allShows].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, {
      sensitivity: "base",
    }),
  );

  sortedShows.forEach((show) => {
    const option = document.createElement("option");
    option.value = String(show.id);
    option.textContent = show.name;
    showSelect.appendChild(option);
  });

  showsView.append(showLabel, showSelect);

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.id = "show-search";
  searchInput.placeholder = "Search shows by name, genre or summary...";
  searchInput.setAttribute(
    "aria-label",
    "Search shows by name, genre or summary",
  );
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

  // Open the show selected from the dropdown.
  showSelect.addEventListener("change", () => {
    const selectedShow = allShows.find(
      (show) => String(show.id) === showSelect.value,
    );

    if (selectedShow) {
      openShow(selectedShow, showsView, episodesView);
    }
  });

  function renderShows(searchTerm = "") {
    const filteredShows = sortedShows.filter((show) => {
      const searchableText = [
        show.name,
        (show.genres || []).join(" "),
        show.summary || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(searchTerm);
    });

    showList.innerHTML = "";
    count.textContent = `Displaying ${filteredShows.length} of ${allShows.length} shows`;

    // renderShows handles looping; createShowCard builds one card.
    filteredShows.forEach((show) => {
      const card = createShowCard(show, () => {
        showSelect.value = String(show.id);
        openShow(show, showsView, episodesView);
      });

      showList.appendChild(card);
    });
  }

  searchInput.addEventListener("input", () => {
    renderShows(searchInput.value.toLowerCase().trim());
  });

  renderShows();
}

// ---------- EPISODE CARD ----------

// Create and return one episode card.
function createEpisodeCard(episode) {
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

  return card;
}

// ---------- EPISODE LISTING ----------

async function openShow(show, showsView, episodesView) {
  const requestId = ++currentShowRequestId;

  showsView.hidden = true;
  episodesView.hidden = false;

  // Reuse the existing episode page and its UI state.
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

    // Ignore outdated responses if another show was selected.
    if (requestId !== currentShowRequestId) {
      return;
    }

    const page = makePageForEpisodes(episodes, show, showsView, episodesView);

    episodeViews.set(show.id, page);

    episodesView.innerHTML = "";
    episodesView.appendChild(page);
  } catch (error) {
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
    // Invalidate any episode request still in progress.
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
  searchInput.setAttribute("aria-label", "Search episodes");
  page.appendChild(searchInput);

  const episodeSelect = document.createElement("select");
  episodeSelect.setAttribute("aria-label", "Choose an episode");

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Episodes";
  episodeSelect.appendChild(allOption);

  // Keep episodes in their original TVMaze order.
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

    // renderEpisodes handles looping; createEpisodeCard builds one card.
    filteredEpisodes.forEach((episode) => {
      list.appendChild(createEpisodeCard(episode));
    });
  }

  searchInput.addEventListener("input", renderEpisodes);
  episodeSelect.addEventListener("change", renderEpisodes);

  renderEpisodes();

  return page;
}

window.onload = setup;
