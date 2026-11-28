//You can edit ALL of the code here
let allEpisodes = [];

function setup() {
  allEpisodes = getAllEpisodes();

  populateSelector(allEpisodes);
  makePageForEpisodes(allEpisodes);
  updateCount(allEpisodes.length, allEpisodes.length);

  const searchInput = document.getElementById("search-input");
  const selectElem = document.getElementById("episode-select");

  searchInput.addEventListener("input", handleSearch);
  selectElem.addEventListener("change", handleSelect);
}

// ---------- Search ----------
function handleSearch() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  // reset the selector whenever the user types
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

  // clear the search box when the user picks from the selector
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
  rootElem.innerHTML = ""; // clear old cards before showing new ones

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
    cardClone.querySelector(".episode-summary").textContent = summary
      .replace(/<[^>]*>/g, ""); // removes ALL html tags like <p>, </p>, <b>
  } else {
    cardClone.querySelector(".episode-summary").textContent =
      "No summary available.";
  }

  return cardClone;
}

window.onload = setup;
