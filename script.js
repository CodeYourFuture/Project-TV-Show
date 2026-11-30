//You can edit ALL of the code here
let allEpisodes = [];
const ALL_EPISODES_VALUE = "all";

async function setup() {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "<p>Loading episodes... Please wait.</p>";

  try {
    const response = await fetch("https://api.tvmaze.com/shows/82/episodes");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    allEpisodes = await response.json();
    rootElem.innerHTML = "";

    populateSelector(allEpisodes);
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length);

    const searchInput = document.getElementById("search-input");
    const selectElem = document.getElementById("episode-select");

    searchInput.addEventListener("input", handleSearch);
    selectElem.addEventListener("change", handleSelect);
  } catch (error) {
    console.error(error);
    rootElem.innerHTML = `<p style="color: red; font-weight: bold;">Failed to load episodes. Please check your connection and try again.</p>`;
  }
}

function handleSearch() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  // reset the selector whenever the user types
  document.getElementById("episode-select").value = ALL_EPISODES_VALUE;

  const filteredEpisodes = allEpisodes.filter((episode) => {
    const name = episode.name.toLowerCase();
    const summary = (episode.summary || "").toLowerCase();
    return name.includes(searchTerm) || summary.includes(searchTerm);
  });

  makePageForEpisodes(filteredEpisodes);
  updateCount(filteredEpisodes.length, allEpisodes.length);
}

function populateSelector(episodeList) {
  const selectElem = document.getElementById("episode-select");

  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
    selectElem.appendChild(option);
  }
}

function handleSelect() {
  const selectedValue = document.getElementById("episode-select").value;

  // clear the search box when the user picks from the selector
  document.getElementById("search-input").value = "";

  if (selectedValue === ALL_EPISODES_VALUE) {
    makePageForEpisodes(allEpisodes);
    updateCount(allEpisodes.length, allEpisodes.length);
    return;
  }

  const selectedEpisodes = allEpisodes.filter(
    (episode) => String(episode.id) === selectedValue,
  );

  makePageForEpisodes(selectedEpisodes);
  updateCount(selectedEpisodes.length, allEpisodes.length);
}

function formatEpisodeCode(season, number) {
  return (
    `S` +
    String(season).padStart(2, "0") +
    `E` +
    String(number).padStart(2, "0")
  );
}

function updateCount(shown, total) {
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

function createEpisodeCard(episode) {
  const { name, image, summary } = episode;
  const episodeCode = formatEpisodeCode(episode.season, episode.number);

  const templateElem = document.getElementById("template-card-episode");
  const cardClone = templateElem.content.cloneNode(true);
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
    ); // removes ALL html tags like <p>, </p>, <b>
  } else {
    cardClone.querySelector(".episode-summary").textContent =
      "No summary available.";
  }

  return cardClone;
}

window.onload = setup;
