const SHOWS_URL = "https://api.tvmaze.com/shows";

const statusElement = document.getElementById("status");
const showsLink = document.getElementById("shows-link");

const showsView = document.getElementById("shows-view");
const showsHeading = document.getElementById("shows-heading");
const showSearch = document.getElementById("show-search");
const showCount = document.getElementById("show-count");
const showsList = document.getElementById("shows-list");

const rootElem = document.getElementById("episodes-list");
const searchInput = document.getElementById("search-input");
const matchCount = document.getElementById("match-count");
const showSelect = document.getElementById("show-select");
const episodeSelect = document.getElementById("episode-select");
const episodeView = document.getElementById("episodes-view");
const episodeHeading = document.getElementById("episodes-heading");

let allShows = [];
let allEpisodes = [];

// The cache stores the PROMISE for each URL, not just the finished data.
// That way, if the same URL is asked for twice while the first request is still in progress, both callers
// share one request instead of making two.
const fetchCache = new Map();

function fetchJSON(url) {
  if (!fetchCache.has(url)) {
    const request = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .catch((error) => {
        fetchCache.delete(url);
        throw error;
      });
    fetchCache.set(url, request);
  }
  return fetchCache.get(url);
}

function showStatus(message) {
  statusElement.textContent = message;
}

// Builds a code like "S02E10", both numbers are padded to two digits
function formatEpisodeCode(season, number) {
  const pad = (n) => String(n).padStart(2, "0");
  return `S${pad(season)}E${pad(number)}`;
}

function stripHTML(html) {
  return (html || "").replace(/<[^>]*>/g, "");
}

function formatRating(show) {
  if (show.rating && show.rating.average !== null) {
    return show.rating.average;
  }
  return "N/A";
}

function formatRuntime(show) {
  let minutes = show.runtime;
  if (!minutes) {
    minutes = show.averageRuntime;
  }
  return minutes ? `${minutes} min` : "N/A";
}

function formatGenres(show) {
  if (show.genres && show.genres.length > 0) {
    return show.genres.join(", ");
  }
  return "N/A";
}

function toHttps(url) {
  return url.replace(/^http:/, "https:");
}

function sortByName(shows) {
  return [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );
}

function switchView(view) {
  showsView.hidden = view !== "shows";
  episodeView.hidden = view !== "episodes";
  showsLink.hidden = view === "shows";
  (view === "shows" ? showsHeading : episodeHeading).focus();
}

function createShowCard(show) {
  const card = document.createElement("article");
  card.className = "show-card";

  const heading = document.createElement("h3");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = show.name;
  button.addEventListener("click", () => openShow(show.id));
  heading.append(button);
  card.append(heading);

  if (show.image?.medium) {
    const img = document.createElement("img");
    img.src = toHttps(show.image.medium);
    img.alt = `Poster for ${show.name}`;
    card.append(img);
  }

  const summary = document.createElement("div");
  summary.className = "show-summary";
  summary.innerHTML = show.summary || "<p>No summary available.</p>";
  card.append(summary);

  const facts = [
    ["Genres", formatGenres(show)],
    ["Status", show.status || "N/A"],
    ["Rating", formatRating(show)],
    ["Runtime", formatRuntime(show)],
  ];
  const list = document.createElement("ul");
  facts.forEach(([label, value]) => {
    const item = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    item.append(strong, String(value));
    list.append(item);
  });
  card.append(list);

  return card;
}

// A show matches if the search text appears in it's name, genres or summary.
// An empty search matched everything, so clearing the box shows all shows.
function getVisibleShows() {
  const term = showSearch.value.trim().toLowerCase();
  return allShows.filter((show) => {
    const searchable = [
      show.name,
      (show.genres || []).join(" "),
      stripHTML(show.summary),
    ]
      .join(" ")
      .toLowerCase();
    return searchable.includes(term);
  });
}

function renderShows() {
  const visible = getVisibleShows();
  showsList.replaceChildren(...visible.map(createShowCard));
  showCount.textContent = `Found ${visible.length}/${allShows.length} shows`;
}

function populateShowSelect() {
  showSelect.replaceChildren(
    ...allShows.map((show) => new Option(show.name, String(show.id))),
  );
}

function populateEpisodeSelect(shows) {
  episodeSelect.replaceChildren(new Option("All episodes", "all"));
  allEpisodes.forEach((episode) => {
    const label = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    episodeSelect.append(new Option(label, String(episode.id)));
  });
}

function getVisibleEpisodes() {
  const term = searchInput.value.trim().toLowerCase();
  const selected = episodeSelect.value;
  return allEpisodes.filter((episode) => {
    if (selected !== "all") return String(episode.id) === selected;
    return (
      (episode.name || "").toLowerCase().includes(term) ||
      stripHTML(episode.summary).toLowerCase().includes(term)
    );
  });
}

function render() {
  const visible = getVisibleEpisodes();
  rootElem.replaceChildren(...visible.map(createEpisodeCard));
  matchCount.textContent = `Displaying ${visible.length}/${allEpisodes.length} episodes`;
}

function createEpisodeCard(episode) {
  const card = document.createElement("article");
  card.className = "episode-card";

  const heading = document.createElement("h2");
  const link = document.createElement("a");
  link.href = toHttps(episode.url);
  link.textContent = `${episode.name} - ${formatEpisodeCode(episode.season, episode.number)}`;
  heading.append(link);
  card.append(heading);

  if (episode.image?.medium) {
    const img = document.createElement("img");
    img.src = toHttps(episode.image.medium);
    img.alt = `Scene from ${episode.name}`;
    card.append(img);
  }

  const summary = document.createElement("div");
  summary.innerHTML = episode.summary || "<p>No summary available.</p>";
  card.append(summary);

  return card;
}

async function loadEpisodes(showId) {
  const requestedShow = showSelect.value;

  showStatus("Loading episodes, please wait...");
  try {
    const episodes = await fetchJSON(`${SHOWS_URL}/${showId}/episodes`);
    if (requestedShow !== showSelect.value) return;
    allEpisodes = episodes;
    showStatus("");
  } catch (error) {
    if (requestedShow !== showSelect.value) return;
    allEpisodes = [];
    showStatus(
      "Sorry, the episodes could not be loaded. Please try again later.",
    );
  }
  searchInput.value = "";
  populateEpisodeSelect();
  render();
}

async function openShow(showId) {
  showSelect.value = String(showId);
  switchView("episodes");
  await loadEpisodes(showId);
}

async function setup() {
  searchInput.addEventListener("input", () => {
    episodeSelect.value = "all";
    render();
  });
  episodeSelect.addEventListener("change", () => {
    searchInput.value = "";
    render();
  });
  showSelect.addEventListener("change", () => loadEpisodes(showSelect.value));

  showSearch.addEventListener("input", renderShows);
  showsLink.addEventListener("click", (event) => {
    event.preventDefault();
    showStatus("");
    switchView("shows");
  });

  showStatus("Loading shows, please wait...");
  try {
    allShows = sortByName(await fetchJSON(SHOWS_URL));
  } catch (error) {
    showStatus("Sorry, the shows could not be loaded. Please try again later.");
    return;
  }
  showStatus("");
  populateShowSelect();
  renderShows();
}

window.onload = setup;
