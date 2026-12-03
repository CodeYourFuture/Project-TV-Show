const SHOWS_URL = "https://api.tvmaze.com/shows";
const DEFAULT_SHOW_ID = 82;

const rootElem = document.getElementById("root");
const statusElem = document.getElementById("status");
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
  template.innerHTML = html;
  return template.content.textContent || "";
}

function sortByName(shows) {
  return [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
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
    image.src = episode.image.medium;
    image.alt = `Image from ${episode.name || "this episode"}`;
    card.append(image);
  }

  const summary = document.createElement("div");
  summary.textContent =
    stripHtml(episode.summary || "") || "No summary available.";
  card.append(summary);

  return card;
}

function makePageForEpisodes(episodeList) {
  rootElem.replaceChildren(...episodeList.map(makeEpisodeCard));
}

function updateMatchCount(matching, total) {
  matchCount.textContent = `Displaying ${matching}/${total} episodes`;
}

function makeShowSelect(showList) {
  showSelect.replaceChildren(
    ...showList.map((show) => new Option(show.name, show.id)),
  );
}

function makeEpisodeSelect(episodeList) {
  episodeSelect.replaceChildren(new Option("Show all episodes", "all"));
  episodeList.forEach((episode) => {
    const label = `${makeEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    episodeSelect.append(new Option(label, episode.id));
  });
}

function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase();

  const matchingEpisodes = allEpisodes.filter((episode) => {
    const name = (episode.name || "").toLowerCase();
    const summary = stripHtml(episode.summary || "").toLowerCase();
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

function handleShowSelect() {
  loadEpisodesForShow(showSelect.value);
}

async function loadEpisodesForShow(showId) {
  const requestId = ++latestRequestId;
  showStatus("Loading episodes, please wait...");
  rootElem.replaceChildren();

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
  searchInput.addEventListener("input", handleSearch);
  episodeSelect.addEventListener("change", handleEpisodeSelect);
  showSelect.addEventListener("change", handleShowSelect);

  showStatus("Loading shows, please wait...");
  try {
    allShows = sortByName(await fetchJson(SHOWS_URL));
    makeShowSelect(allShows);

    const startShow =
      allShows.find((show) => show.id === DEFAULT_SHOW_ID) || allShows[0];
    showSelect.value = startShow.id;
    await loadEpisodesForShow(startShow.id);
  } catch (error) {
    showStatus(
      "Sorry, something went wrong loading the shows. Please try again later.",
    );
    console.error(error);
  }
}

window.onload = setup;
