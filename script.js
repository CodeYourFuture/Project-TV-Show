const EPISODES_URL = "https://api.tvmaze.com/shows/82/episodes";

let allEpisodes = [];

function setup() {
  showStatus("Loading episodes, please wait...");

  // Fetch only ONCE per visit. Search and select use allEpisodes after this.
  fetch(EPISODES_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`The server replied with status ${response.status}`);
      }
      return response.json();
    })
    .then((episodes) => {
      allEpisodes = episodes;

      hideStatus();
      populateSelector(allEpisodes);
      makePageForEpisodes(allEpisodes);
      updateCount(allEpisodes.length, allEpisodes.length);

      const searchInput = document.getElementById("search-input");
      const selectElem = document.getElementById("episode-select");

      searchInput.disabled = false;
      selectElem.disabled = false;
      searchInput.addEventListener("input", handleSearch);
      selectElem.addEventListener("change", handleSelect);
    })
    .catch((error) => {
      showStatus(
        `Sorry, the episodes could not be loaded (${error.message}). Please check your internet connection and refresh the page.`,
        true
      );
    });
}

// ---------- Loading / error message ----------
function showStatus(message, isError = false) {
  const statusElem = document.getElementById("status");
  statusElem.textContent = message;
  statusElem.style.display = "block";
  statusElem.style.color = isError ? "crimson" : "inherit";
  statusElem.style.textAlign = "center";
  statusElem.style.padding = "1rem";
}

function hideStatus() {
  const statusElem = document.getElementById("status");
  statusElem.textContent = "";
  statusElem.style.display = "none";
}

// ---------- Search ----------
function handleSearch() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  document.getElementById("episode-select").value = "all";

  const filteredEpisodes = allEpisodes.filter((episode) => {
    const name = episode.name.toLowerCase();
    const summary = (episode.summary || "").toLowerCase();
    return name.includes(searchTerm) || summary.includes(searchTerm);
  });

  makePageForEpisodes(filteredEpisodes);
  updateCount(filteredEpisodes.length, allEpisodes.length);
}

// ---------- Selector ----------
function populateSelector(episodeList) {
  const selectElem = document.getElementById("episode-select");

  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;
    selectElem.appendChild(option);
  }
}

function handleSelect() {
  const selectedValue = document.getElementById("episode-select").value;

  document.getElementById("search-input").value = "";

  if (selectedValue === "all") {
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length);
    return;
  }

  const selectedEpisodes = allEpisodes.filter(
    (episode) => String(episode.id) === selectedValue
  );

  makePageForEpisodes(selectedEpisodes);
  updateCount(selectedEpisodes.length, allEpisodes.length);
}

// ---------- Helpers ----------
function formatEpisodeCode(episode) {
  return (
    `S` +
    String(episode.season).padStart(2, "0") +
    `E` +
    String(episode.number).padStart(2, "0")
  );
}

function updateCount(shown, total) {
  document.getElementById(
    "episode-count"
  ).textContent = `Displaying ${shown}/${total} episodes`;
}

// ---------- Page building ----------
function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";

  for (const episode of episodeList) {
    const card = createEpisodeCard(episode);
    rootElem.appendChild(card);
  }
}

function createEpisodeCard(episode) {
  const { name, image, summary } = episode;
  const episodeCode = formatEpisodeCode(episode);

  const templateElem = document.getElementById("template-card-episode");
  const cardClone = templateElem.content.cloneNode(true);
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
      ""
    );
  } else {
    cardClone.querySelector(".episode-summary").textContent =
      "No summary available.";
  }

  return cardClone;
}

window.onload = setup;
