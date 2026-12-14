const SHOWS_API_URL = "https://api.tvmaze.com/shows";

async function setup() {
  const app = {
    elements: {
      showsView: document.getElementById("shows-view"),
      episodesView: document.getElementById("episodes-view"),
      showSearch: document.getElementById("show-search"),
      showsStatus: document.getElementById("shows-status"),
      showCount: document.getElementById("show-count"),
      showList: document.querySelector(".show-list"),
      showTemplate: document.getElementById("show-template"),
      backToShows: document.getElementById("back-to-shows"),
      selectedShowTitle: document.getElementById("selected-show-title"),
      episodeSearch: document.getElementById("episode-search"),
      episodeSelector: document.getElementById("episode-selector"),
      episodeStatus: document.getElementById("episode-status"),
      episodeList: document.querySelector(".episode-list"),
      episodeCount: document.getElementById("episode-count"),
    },
    shows: [],
    showsById: new Map(),
    showCardsById: new Map(),
    showSearchTextById: new Map(),
    episodesByShow: new Map(),
    selectedShow: null,
    currentEpisodes: [],
    selectionVersion: 0,
  };
  const { elements } = app;

  try {
    app.shows = await fetchList(SHOWS_API_URL);
  } catch {
    elements.showsStatus.textContent =
      "Unable to load shows. Check your internet connection.";
    elements.showsStatus.setAttribute("role", "alert");
    return;
  }

  app.shows.forEach((show) => {
    const showId = String(show.id);
    app.showsById.set(showId, show);
    app.showSearchTextById.set(showId, getShowSearchText(show));
  });
  app.shows.sort((firstShow, secondShow) =>
    firstShow.name.localeCompare(secondShow.name, undefined, {
      sensitivity: "base",
    }),
  );
  elements.showSearch.disabled = false;
  elements.showsStatus.hidden = true;
  renderShows(app);

  elements.showSearch.addEventListener("input", () => {
    filterShows(app, elements.showSearch.value);
  });

  elements.showList.addEventListener("click", (event) => {
    const showButton = event.target.closest(".show-name");
    if (!showButton || !elements.showList.contains(showButton)) {
      return;
    }

    const show = app.showsById.get(showButton.dataset.showId);
    if (show) {
      openEpisodes(app, show);
    }
  });

  elements.backToShows.addEventListener("click", () => {
    app.selectionVersion += 1;
    elements.episodesView.hidden = true;
    elements.showsView.hidden = false;
  });

  elements.episodeSearch.addEventListener("input", () => {
    makePageForEpisodes(app.currentEpisodes, elements.episodeSearch.value);
  });

  elements.episodeSelector.addEventListener("change", () => {
    const selectedEpisode = app.currentEpisodes.find(
      (episode) => String(episode.id) === elements.episodeSelector.value,
    );

    if (!selectedEpisode) {
      return;
    }

    elements.episodeSearch.value = "";
    makePageForEpisodes(app.currentEpisodes);
    const selectedCard = document.getElementById(
      `episode-${selectedEpisode.id}`,
    );
    if (selectedCard) {
      selectedCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

function renderShows(app) {
  const { elements } = app;
  const showCards = document.createDocumentFragment();

  app.shows.forEach((show) => {
    const showCard = elements.showTemplate.content.cloneNode(true);
    const article = showCard.querySelector(".show-card");
    const nameButton = article.querySelector(".show-name");
    nameButton.dataset.showId = String(show.id);
    nameButton.textContent = show.name;

    const image = article.querySelector(".show-image");
    const imageUnavailable = article.querySelector(".show-image-unavailable");
    if (show.image && show.image.medium) {
      image.src = show.image.medium.replace("http:", "https:");
      image.alt = `${show.name} poster`;
      imageUnavailable.hidden = true;
    } else {
      image.hidden = true;
    }

    article.querySelector(".show-summary").innerHTML =
      show.summary || "<p>No summary available.</p>";
    article.querySelector(".show-genres").textContent =
      `Genres: ${Array.isArray(show.genres) && show.genres.length ? show.genres.join(", ") : "Not listed"}`;
    article.querySelector(".show-status").textContent =
      `Status: ${show.status || "Not available"}`;
    const rating = show.rating ? show.rating.average : null;
    article.querySelector(".show-rating").textContent =
      `Rating: ${rating !== null && rating !== undefined ? rating : "Not rated"}`;
    const runtime =
      show.runtime !== null && show.runtime !== undefined
        ? `${show.runtime} minutes`
        : "Not available";
    article.querySelector(".show-runtime").textContent = `Runtime: ${runtime}`;
    app.showCardsById.set(String(show.id), article);
    showCards.append(showCard);
  });

  elements.showList.replaceChildren(showCards);
  filterShows(app);
}

function filterShows(app, searchTerm = "") {
  const searchQuery = searchTerm.trim().toLowerCase();
  let matchingCount = 0;

  app.shows.forEach((show) => {
    const showId = String(show.id);
    const matches =
      !searchQuery || app.showSearchTextById.get(showId).includes(searchQuery);
    app.showCardsById.get(showId).hidden = !matches;
    if (matches) {
      matchingCount += 1;
    }
  });

  app.elements.showCount.textContent = searchQuery
    ? `${matchingCount} ${matchingCount === 1 ? "show" : "shows"} found`
    : `Showing ${matchingCount} of ${app.shows.length} shows`;
}

async function openEpisodes(app, show) {
  const { elements } = app;
  const sameShow =
    app.selectedShow && String(app.selectedShow.id) === String(show.id);
  app.selectedShow = show;
  elements.showsView.hidden = true;
  elements.episodesView.hidden = false;
  elements.selectedShowTitle.textContent = `${show.name} episodes`;
  const requestVersion = ++app.selectionVersion;

  if (!sameShow) {
    app.currentEpisodes = [];
    elements.episodeSearch.value = "";
    elements.episodeSelector.replaceChildren(
      new Option("Choose an episode", ""),
    );
    elements.episodeSelector.disabled = true;
    elements.episodeSearch.disabled = true;
    elements.episodeList.replaceChildren();
    elements.episodeCount.textContent = "";
  }

  elements.episodeStatus.hidden = false;
  elements.episodeStatus.setAttribute("role", "status");
  elements.episodeStatus.textContent = `Loading ${show.name} episodes...`;

  try {
    const episodes = await getEpisodesForShow(show.id, app.episodesByShow);
    if (
      requestVersion !== app.selectionVersion ||
      String(app.selectedShow.id) !== String(show.id)
    ) {
      return;
    }

    app.currentEpisodes = episodes;
    populateEpisodeSelector(elements.episodeSelector, app.currentEpisodes);
    elements.episodeSearch.disabled = false;
    elements.episodeStatus.textContent = "";
    elements.episodeStatus.hidden = true;
    makePageForEpisodes(app.currentEpisodes, elements.episodeSearch.value);
  } catch {
    if (
      requestVersion !== app.selectionVersion ||
      String(app.selectedShow.id) !== String(show.id)
    ) {
      return;
    }

    elements.episodeStatus.textContent = `Unable to load episodes for ${show.name}. Check your internet connection.`;
    elements.episodeStatus.setAttribute("role", "alert");
  }
}

function populateEpisodeSelector(episodeSelector, episodes) {
  const selectedEpisodeId = episodeSelector.value;
  episodeSelector.replaceChildren(new Option("Choose an episode", ""));
  episodes.forEach((episode) => {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${getEpisodeCode(episode)} - ${episode.name}`;
    episodeSelector.append(option);
  });
  episodeSelector.value = episodes.some(
    (episode) => String(episode.id) === selectedEpisodeId,
  )
    ? selectedEpisodeId
    : "";
  episodeSelector.disabled = episodes.length === 0;
}

function getEpisodesForShow(showId, episodesByShow) {
  const key = String(showId);
  if (!episodesByShow.has(key)) {
    const request = fetchList(`${SHOWS_API_URL}/${showId}/episodes`).catch(
      (error) => {
        episodesByShow.delete(key);
        throw error;
      },
    );
    episodesByShow.set(key, request);
  }

  return episodesByShow.get(key);
}

function getShowSearchText(show) {
  const genres = Array.isArray(show.genres) ? show.genres.join(" ") : "";
  return `${show.name} ${genres} ${getPlainText(show.summary)}`.toLowerCase();
}

function getPlainText(html = "") {
  const content = document.createElement("div");
  content.innerHTML = html || "";
  return content.textContent || "";
}

async function fetchList(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Response was not a list");
  }

  return data;
}

function getEpisodeCode(episode) {
  return (
    `S${String(episode.season).padStart(2, "0")}` +
    `E${String(episode.number).padStart(2, "0")}`
  );
}

function makePageForEpisodes(episodeList, searchTerm = "") {
  const template = document.getElementById("episode-template");
  const episodeSection = document.querySelector(".episode-list");
  const searchQuery = searchTerm.trim().toLowerCase();
  const matchingEpisodes = episodeList.filter((episode) => {
    if (!searchQuery) {
      return true;
    }

    return (
      episode.name.toLowerCase().includes(searchQuery) ||
      getPlainText(episode.summary).toLowerCase().includes(searchQuery)
    );
  });
  const episodeCards = document.createDocumentFragment();

  matchingEpisodes.forEach((episode) => {
    // Make a copy of the episode-card template for this episode.
    const episodeCard = template.content.cloneNode(true);
    const article = episodeCard.querySelector(".episode-card");
    article.id = `episode-${episode.id}`;

    article.querySelector(".episode-name").textContent = episode.name;
    article.querySelector(".episode-code").textContent =
      `Season ${episode.season}, Episode ${episode.number} (${getEpisodeCode(episode)})`;

    const image = article.querySelector(".episode-image");
    if (episode.image && episode.image.medium) {
      image.src = episode.image.medium.replace("http:", "https:");
      image.alt = `${episode.name} episode still`;
    } else {
      image.hidden = true;
    }

    // The summary already contains HTML markup, such as a <p> element.
    article.querySelector(".episode-summary").innerHTML =
      episode.summary || "<p>No summary available.</p>";

    const link = document.createElement("a");
    link.href = episode.url.replace("http:", "https:");
    link.className = "episode-link";
    link.textContent = "View on TVMaze";
    article.append(link);

    episodeCards.append(episodeCard);
  });

  episodeSection.replaceChildren(episodeCards);
  document.getElementById("episode-count").textContent =
    `Showing ${matchingEpisodes.length} of ${episodeList.length} episodes`;
}

setup();
