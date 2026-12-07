let allEpisodes = [];
let allShows = [];
let episodeCache = {};
let filteredShows = [];
const ALL_EPISODES_VALUE = "all";

async function setup() {
  const rootElem = document.getElementById("root");

  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  searchInput.addEventListener("input", handleEpisodeSearch);
  episodeSelect.addEventListener("change", handleEpisodeSelector);

  try {
    const response = await fetch("https://api.tvmaze.com/shows");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    allShows = await response.json();
    allShows.sort((a, b) => {
      const showA = a.name.toLowerCase();
      const showB = b.name.toLowerCase();
      return showA.localeCompare(showB);
    });

    filteredShows = allShows;
    renderShows(filteredShows);
    document
      .getElementById("show-search")
      .addEventListener("input", handleShowSearch);

    document.getElementById("back-btn").addEventListener("click", () => {
      document.getElementById("episodes-view").style.display = "none";
      document.getElementById("episodes-controls").style.display = "none";
      document.getElementById("shows-view").style.display = "block";

      document.getElementById("show-search").value = "";
      renderShows(allShows);
    });
  } catch (error) {
    console.error(error);
    rootElem.innerHTML = `<p style="color: red; font-weight: bold;">Failed to load shows. Please check your connection and try again.</p>`;
  }
}

function handleEpisodeSearch() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  document.getElementById("episode-select").value = ALL_EPISODES_VALUE;

  const filteredEpisodes = allEpisodes.filter((episode) => {
    const name = episode.name.toLowerCase();
    const summary = (episode.summary || "").toLowerCase();
    return name.includes(searchTerm) || summary.includes(searchTerm);
  });

  makePageForEpisodes(filteredEpisodes);
  updateEpisodeCount(filteredEpisodes.length, allEpisodes.length);
}

function handleShowSearch() {
  const searchTerm = document
    .getElementById("show-search")
    .value.trim()
    .toLowerCase();

  const filteredShows = allShows.filter((show) => {
    const name = show.name.toLowerCase();
    const summary = (show.summary || "").toLowerCase();
    const genres = show.genres.join(" ").toLowerCase();
    return (
      name.includes(searchTerm) ||
      summary.includes(searchTerm) ||
      genres.includes(searchTerm)
    );
  });
  renderShows(filteredShows);
}

function populateEpisodeSelector(episodeList) {
  const selectEpisodeElem = document.getElementById("episode-select");
  selectEpisodeElem.innerHTML = `<option value="${ALL_EPISODES_VALUE}">Show all episodes</option>`;

  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    selectEpisodeElem.appendChild(option);
  }
}

function handleEpisodeSelector() {
  const selectedValue = document.getElementById("episode-select").value;

  document.getElementById("search-input").value = "";

  if (selectedValue === ALL_EPISODES_VALUE) {
    makePageForEpisodes(allEpisodes);
    updateEpisodeCount(allEpisodes.length, allEpisodes.length);
    return;
  }

  const selectedEpisode = allEpisodes.filter(
    (episode) => String(episode.id) === selectedValue,
  );

  makePageForEpisodes(selectedEpisode);
  updateEpisodeCount(selectedEpisode.length, allEpisodes.length);
}

async function handleShowSelector(selectedShowId) {
  if (selectedShowId === "") return;

  document.getElementById("shows-view").style.display = "none";
  document.getElementById("episodes-view").style.display = "block";
  document.getElementById("episodes-controls").style.display = "flex";

  const selectedShow = allShows.find((show) => show.id === selectedShowId);
  document.getElementById("current-show-title").textContent = selectedShow.name;

  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "<p>Loading episodes... Please wait.</p>";

  try {
    if (episodeCache[selectedShowId]) {
      allEpisodes = episodeCache[selectedShowId];
    } else {
      const response = await fetch(
        `https://api.tvmaze.com/shows/${selectedShowId}/episodes`,
      );
      allEpisodes = await response.json();
      episodeCache[selectedShowId] = allEpisodes;
    }

    document.getElementById("search-input").value = "";

    makePageForEpisodes(allEpisodes);
    populateEpisodeSelector(allEpisodes);
    updateEpisodeCount(allEpisodes.length, allEpisodes.length);
  } catch (error) {
    console.error(error);
    document.getElementById("episode-select").innerHTML =
      `<option value="all">Show all episodes</option>`;
    rootElem.innerHTML = `<p style="color: red; font-weight: bold;">Failed to load episodes.</p>`;
  }
}

function formatEpisodeCode(season, number) {
  return (
    `S` +
    String(season).padStart(2, "0") +
    `E` +
    String(number).padStart(2, "0")
  );
}

function updateEpisodeCount(shown, total) {
  const countElem = document.getElementById("episode-count");
  if (countElem) {
    countElem.textContent = `Displaying ${shown}/${total} episodes`;
  }
}

function makePageForEpisodes(filteredEpisodes) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";

  for (const episode of filteredEpisodes) {
    const card = createEpisodeCard(episode);
    rootElem.appendChild(card);
  }
}

function renderShows(showsToRender) {
  const showsRoot = document.getElementById("shows-root");
  showsRoot.innerHTML = ""; // Clear previous results

  for (const show of showsToRender) {
    const card = createShowCard(show);
    showsRoot.appendChild(card);
  }
}

function createEpisodeCard(episode) {
  const { name, image, summary } = episode;
  const episodeCode = formatEpisodeCode(episode.season, episode.number);

  const episodeTemplateElem = document.getElementById("template-card-episode");
  const cardClone = episodeTemplateElem.content.cloneNode(true);
  const articleElem = cardClone.querySelector(".episode-card");
  if (articleElem) {
    articleElem.id = `episode-${episode.id}`;
  }

  cardClone.querySelector(".episode-name").textContent = name;
  cardClone.querySelector(".episode-code").textContent = episodeCode;

  if (image) {
    cardClone.querySelector(".episode-image").src = image.medium;
    cardClone.querySelector(".episode-image").alt = name;
  } else {
    cardClone.querySelector(".episode-image").style.display = "none";
  }

  if (summary) {
    cardClone.querySelector(".episode-summary").textContent = summary.replace(
      /<[^>]*>/g,
      "",
    );
  } else {
    cardClone.querySelector(".episode-summary").textContent =
      "No summary available.";
  }

  return cardClone;
}

function createShowCard(show) {
  const { name, image, summary, genres, status, rating, runtime } = show;

  const showTemplateElem = document.getElementById("template-card-show");
  const cardClone = showTemplateElem.content.cloneNode(true);
  const articleElem = cardClone.querySelector(".show-card");
  if (articleElem) {
    articleElem.id = `show-${show.id}`;
  }

  cardClone.querySelector(".show-name").textContent = name;
  cardClone.querySelector(".show-genres").textContent = genres.join(", ");

  const ratingText = rating.average ? rating.average : "N/A";
  cardClone.querySelector(".show-meta").textContent =
    `Status: ${status} | Rating: ${ratingText} | Runtime: ${runtime || "N/A"} mins`;

  if (image) {
    cardClone.querySelector(".show-image").src = image.medium;
    cardClone.querySelector(".show-image").alt = name;
  } else {
    cardClone.querySelector(".show-image").style.display = "none";
  }

  if (summary) {
    cardClone.querySelector(".show-summary").textContent = summary.replace(
      /<[^>]*>/g,
      "",
    );
  } else {
    cardClone.querySelector(".show-summary").textContent =
      "No summary available.";
  }

  articleElem.addEventListener("click", () => {
    handleShowSelector(show.id);
  });

  return cardClone;
}

window.onload = setup;
