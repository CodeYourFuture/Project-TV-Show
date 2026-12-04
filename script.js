const SHOWS_URL = "https://api.tvmaze.com/shows";

const rootElem = document.getElementById("root");
const statusElem = document.getElementById("status");
const backLink = document.getElementById("back-link");

const showsView = document.getElementById("shows-view");
const showsRoot = document.getElementById("shows-root");
const showSearch = document.getElementById("show-search");
const showMatchCount = document.getElementById("show-match-count");

const episodesView = document.getElementById("episodes-view");
const showTitle = document.getElementById("show-title");
const showSelect = document.getElementById("show-select");
const episodeSelect = document.getElementById("episode-select");
const searchInput = document.getElementById("search-input");
const matchCount = document.getElementById("match-count");

let allShows = [];
let allEpisodes = [];
let latestRequestId = 0;

const requestCache = new Map();

function fetchJson(url) {
  if (!requestCache.has(url)) {
    const request = fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`);
        }
        return response.json();
      })
      .catch((error) => {
        requestCache.delete(url);
        throw error;
      });
    requestCache.set(url, request);
  }
  return requestCache.get(url);
}

function showStatus(message) {
  statusElem.textContent = message;
}

function makeEpisodeCode(season, number) {
  const seasonText = String(season).padStart(2, "0");
  const numberText = String(number).padStart(2, "0");
  return `S${seasonText}E${numberText}`;
}

function stripHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html || "";
  return template.content.textContent || "";
}

function toHttps(url) {
  return url.replace(/^http:/, "https:");
}

function sortByName(shows) {
  return [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );
}

function showView(viewName) {
  const isShows = viewName === "shows";
  showsView.hidden = !isShows;
  episodesView.hidden = isShows;
  backLink.hidden = isShows;
}

function showShowsListing() {
  latestRequestId++;
  showStatus("");
  showView("shows");
}

async function openShow(showId) {
  const show = allShows.find((s) => String(s.id) === String(showId));
  if (!show) return;
  showTitle.textContent = show.name;
  showSelect.value = String(show.id);
  showView("episodes");
  window.scrollTo(0, 0);
  await loadEpisodesForShow(show.id);
}

function makeShowCard(show) {
  const card = document.createElement("article");
  card.className = "show-card";

  const title = document.createElement("h2");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "link-button";
  button.textContent = show.name;
  button.addEventListener("click", () => openShow(show.id));
  title.append(button);
  card.append(title);

  if (show.image?.medium) {
    const image = document.createElement("img");
    image.src = toHttps(show.image.medium);
    image.alt = `Poster for ${show.name}`;
    card.append(image);
  }

  const details = document.createElement("ul");
  details.className = "show-details";
  const runtime = show.runtime ?? show.averageRuntime;
  const facts = [
    ["Genres", show.genres?.length ? show.genres.join(", ") : "N/A"],
    ["Status", show.status || "N/A"],
    ["Rating", show.rating?.average ?? "N/A"],
    ["Runtime", runtime ? `${runtime} min` : "N/A"],
  ];
  facts.forEach(([label, value]) => {
    const item = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    item.append(strong, String(value));
    details.append(item);
  });
  card.append(details);

  const summary = document.createElement("div");
  summary.className = "show-summary";
  summary.textContent = stripHtml(show.summary) || "No summary available.";
  card.append(summary);

  return card;
}

function renderShows(showList) {
  showsRoot.replaceChildren(...showList.map(makeShowCard));
  showMatchCount.textContent = `Displaying ${showList.length}/${allShows.length} shows`;
}

function handleShowSearch() {
  const term = showSearch.value.trim().toLowerCase();
  const matching = allShows.filter((show) => {
    const name = (show.name || "").toLowerCase();
    const genres = (show.genres || []).join(" ").toLowerCase();
    const summary = stripHtml(show.summary).toLowerCase();
    return (
      name.includes(term) || genres.includes(term) || summary.includes(term)
    );
  });
  renderShows(matching);
}

function makeShowSelect(showList) {
  showSelect.replaceChildren(
    ...showList.map((show) => new Option(show.name, String(show.id))),
  );
}

function makeEpisodeCard(episode) {
  const card = document.createElement("article");
  card.className = "episode-card";

  const title = document.createElement("h2");
  title.textContent = `${episode.name || "Untitled episode"} - ${makeEpisodeCode(episode.season, episode.number)}`;
  card.append(title);

  if (episode.image?.medium) {
    const image = document.createElement("img");
    image.src = toHttps(episode.image.medium);
    image.alt = `Image from ${episode.name || "this episode"}`;
    card.append(image);
  }

  const summary = document.createElement("div");
  summary.textContent = stripHtml(episode.summary) || "No summary available.";
  card.append(summary);

  return card;
}

function makePageForEpisodes(episodeList) {
  rootElem.replaceChildren(...episodeList.map(makeEpisodeCard));
}

function updateMatchCount(matching, total) {
  matchCount.textContent = `Displaying ${matching}/${total} episodes`;
}

function makeEpisodeSelect(episodeList) {
  episodeSelect.replaceChildren(new Option("Show all episodes", "all"));
  episodeList.forEach((episode) => {
    const label = `${makeEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    episodeSelect.append(new Option(label, String(episode.id)));
  });
}

function handleSearch() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const matchingEpisodes = allEpisodes.filter((episode) => {
    const name = (episode.name || "").toLowerCase();
    const summary = stripHtml(episode.summary).toLowerCase();
    return name.includes(searchTerm) || summary.includes(searchTerm);
  });

  makePageForEpisodes(matchingEpisodes);
  updateMatchCount(matchingEpisodes.length, allEpisodes.length);
  episodeSelect.value = "all";
}

function handleEpisodeSelect() {
  const selectedValue = episodeSelect.value;
  searchInput.value = "";

  const episodesToShow =
    selectedValue === "all"
      ? allEpisodes
      : allEpisodes.filter((episode) => String(episode.id) === selectedValue);

  makePageForEpisodes(episodesToShow);
  updateMatchCount(episodesToShow.length, allEpisodes.length);
}

async function loadEpisodesForShow(showId) {
  const requestId = ++latestRequestId;
  showStatus("Loading episodes, please wait...");
  rootElem.replaceChildren();
  matchCount.textContent = "";

  try {
    const episodes = await fetchJson(`${SHOWS_URL}/${showId}/episodes`);
    if (requestId !== latestRequestId) return;
    allEpisodes = episodes;
    searchInput.value = "";
    makeEpisodeSelect(allEpisodes);
    makePageForEpisodes(allEpisodes);
    updateMatchCount(allEpisodes.length, allEpisodes.length);
    showStatus("");
  } catch (error) {
    if (requestId !== latestRequestId) return;
    showStatus(
      "Sorry, something went wrong loading the episodes. Please try again later.",
    );
    console.error(error);
  }
}

async function setup() {
  showSearch.addEventListener("input", handleShowSearch);
  searchInput.addEventListener("input", handleSearch);
  episodeSelect.addEventListener("change", handleEpisodeSelect);
  showSelect.addEventListener("change", () => openShow(showSelect.value));
  backLink.addEventListener("click", (event) => {
    event.preventDefault();
    showShowsListing();
  });

  showView("shows");
  showStatus("Loading shows, please wait...");
  try {
    allShows = sortByName(await fetchJson(SHOWS_URL));
    makeShowSelect(allShows);
    renderShows(allShows);
    showStatus("");
  } catch (error) {
    showStatus(
      "Sorry, something went wrong loading the shows. Please try again later.",
    );
    console.error(error);
  }
}

window.onload = setup;
