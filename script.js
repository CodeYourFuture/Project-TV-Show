const SHOWS_API_URL = "https://api.tvmaze.com/shows";

async function setup() {
  const showsView = document.getElementById("shows-view");
  const episodesView = document.getElementById("episodes-view");
  const showSearch = document.getElementById("show-search");
  const showsStatus = document.getElementById("shows-status");
  const showCount = document.getElementById("show-count");
  const showList = document.querySelector(".show-list");
  const showTemplate = document.getElementById("show-template");
  const backToShows = document.getElementById("back-to-shows");
  const selectedShowTitle = document.getElementById("selected-show-title");
  const searchInput = document.getElementById("episode-search");
  const episodeSelector = document.getElementById("episode-selector");
  const episodeStatus = document.getElementById("episode-status");
  const episodesByShow = new Map();
  const loadedEpisodesByShow = new Map();
  const showCardsById = new Map();
  let shows = [];
  const showsById = new Map();
  let selectedShow = null;
  let currentEpisodes = [];
  let selectionVersion = 0;

  try {
    shows = await fetchList(SHOWS_API_URL);
  } catch {
    showsStatus.textContent =
      "Unable to load shows. Check your internet connection.";
    showsStatus.setAttribute("role", "alert");
    return;
  }

  shows.forEach((show) => showsById.set(String(show.id), show));
  shows.sort((firstShow, secondShow) =>
    firstShow.name.localeCompare(secondShow.name, undefined, {
      sensitivity: "base",
    }),
  );
  showSearch.disabled = false;
  showsStatus.hidden = true;
  renderShows();

  showSearch.addEventListener("input", () => {
    filterShows(showSearch.value);
  });

  showList.addEventListener("click", (event) => {
    const showButton = event.target.closest(".show-name");
    if (!showButton || !showList.contains(showButton)) {
      return;
    }

    const show = showsById.get(showButton.dataset.showId);
    if (show) {
      openEpisodes(show);
    }
  });

  backToShows.addEventListener("click", () => {
    selectionVersion += 1;
    episodesView.hidden = true;
    showsView.hidden = false;
  });

  searchInput.addEventListener("input", () => {
    makePageForEpisodes(currentEpisodes, searchInput.value);
  });

  episodeSelector.addEventListener("change", () => {
    const selectedEpisode = currentEpisodes.find(
      (episode) => String(episode.id) === episodeSelector.value,
    );

    if (!selectedEpisode) {
      return;
    }

    searchInput.value = "";
    makePageForEpisodes(currentEpisodes);
    const selectedCard = document.getElementById(
      `episode-${selectedEpisode.id}`,
    );
    if (selectedCard) {
      selectedCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  function renderShows() {
    const showCards = document.createDocumentFragment();

    shows.forEach((show) => {
      const showCard = showTemplate.content.cloneNode(true);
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
      article.querySelector(".show-runtime").textContent =
        `Runtime: ${runtime}`;
      showCardsById.set(String(show.id), article);
      showCards.append(showCard);
    });

    showList.replaceChildren(showCards);
    filterShows();
  }

  function filterShows(searchTerm = "") {
    const searchQuery = searchTerm.trim().toLowerCase();
    let matchingCount = 0;

    shows.forEach((show) => {
      const genres = Array.isArray(show.genres) ? show.genres.join(" ") : "";
      const matches =
        !searchQuery ||
        show.name.toLowerCase().includes(searchQuery) ||
        genres.toLowerCase().includes(searchQuery) ||
        getPlainText(show.summary).toLowerCase().includes(searchQuery);
      showCardsById.get(String(show.id)).hidden = !matches;
      if (matches) {
        matchingCount += 1;
      }
    });

    showCount.textContent = searchQuery
      ? `${matchingCount} ${matchingCount === 1 ? "show" : "shows"} found`
      : `Showing ${matchingCount} of ${shows.length} shows`;
  }

  async function openEpisodes(show) {
    const sameShow =
      selectedShow && String(selectedShow.id) === String(show.id);
    selectedShow = show;
    showsView.hidden = true;
    episodesView.hidden = false;
    selectedShowTitle.textContent = `${show.name} episodes`;
    const requestVersion = ++selectionVersion;

    if (!sameShow) {
      currentEpisodes = [];
      searchInput.value = "";
      episodeSelector.replaceChildren(new Option("Choose an episode", ""));
      episodeSelector.disabled = true;
      searchInput.disabled = true;
      document.querySelector(".episode-list").replaceChildren();
      document.getElementById("episode-count").textContent = "";
    }

    if (loadedEpisodesByShow.has(show.id)) {
      currentEpisodes = loadedEpisodesByShow.get(show.id);
      populateEpisodeSelector(currentEpisodes);
      searchInput.disabled = false;
      episodeStatus.hidden = true;
      makePageForEpisodes(currentEpisodes, searchInput.value);
      return;
    }

    episodeStatus.hidden = false;
    episodeStatus.setAttribute("role", "status");
    episodeStatus.textContent = `Loading ${show.name} episodes...`;

    try {
      const episodes = await getEpisodesForShow(show.id);
      if (
        requestVersion !== selectionVersion ||
        String(selectedShow.id) !== String(show.id)
      ) {
        return;
      }

      loadedEpisodesByShow.set(show.id, episodes);
      currentEpisodes = episodes;
      populateEpisodeSelector(currentEpisodes);
      searchInput.disabled = false;
      episodeStatus.textContent = "";
      episodeStatus.hidden = true;
      makePageForEpisodes(currentEpisodes, searchInput.value);
    } catch {
      if (
        requestVersion !== selectionVersion ||
        String(selectedShow.id) !== String(show.id)
      ) {
        return;
      }

      episodeStatus.textContent = `Unable to load episodes for ${show.name}. Check your internet connection.`;
      episodeStatus.setAttribute("role", "alert");
    }
  }

  function populateEpisodeSelector(episodes) {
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

  function getEpisodesForShow(showId) {
    if (!episodesByShow.has(showId)) {
      episodesByShow.set(
        showId,
        fetchList(`${SHOWS_API_URL}/${showId}/episodes`),
      );
    }

    return episodesByShow.get(showId);
  }

  function getPlainText(html = "") {
    const content = document.createElement("div");
    content.innerHTML = html || "";
    return content.textContent || "";
  }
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

    const summary = document.createElement("div");
    summary.innerHTML = episode.summary || "";
    return (
      episode.name.toLowerCase().includes(searchQuery) ||
      summary.textContent.toLowerCase().includes(searchQuery)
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
