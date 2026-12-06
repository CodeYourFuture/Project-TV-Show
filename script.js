//You can edit ALL of the code here

const EPISODES_URL = "https://api.tvmaze.com/shows/82/episodes"\;

function setup() {
  const searchInput = document.getElementById("search-input");
  const selectElem = document.getElementById("episode-select");

  searchInput.disabled = true;
  selectElem.disabled = true;
  showStatus("Loading episodes, please wait...");

  // Fetch only ONCE per visit. Search and the selector reuse this list.
  fetch(EPISODES_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`the server replied with status ${response.status}`);
      }
      return response.json();
    })
    .then((allEpisodes) => {
      hideStatus();
      makePageForEpisodes(allEpisodes);
      populateEpisodeSelector(allEpisodes);

      searchInput.disabled = false;
      selectElem.disabled = false;

      searchInput.addEventListener("input", () => {
        handleSearch(allEpisodes);
      });

      selectElem.addEventListener("change", (event) => {
        const selectedId = event.target.value;
        if (!selectedId) return; // Ignore if they select the default "Select..."

        // Clear the search box and show all episodes so the target card is definitely on the page
        document.getElementById("search-input").value = "";
        makePageForEpisodes(allEpisodes);

        // Find the card and scroll to it
        const targetCard = document.getElementById(`episode-${selectedId}`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: "smooth" });
        }
      });
    })
    .catch((error) => {
      showStatus(
        `Sorry, the episodes could not be loaded (${error.message}). Please check your internet connection and refresh the page.`,
        true
      );
    });
}

function getStatusElem() {
  let statusElem = document.getElementById("status");
  if (!statusElem) {
    statusElem = document.createElement("p");
    statusElem.id = "status";
    statusElem.setAttribute("role", "status");
    document.getElementById("root").before(statusElem);
  }
  return statusElem;
}

function showStatus(message, isError = false) {
  const statusElem = getStatusElem();
  statusElem.textContent = message;
  statusElem.style.display = "block";
  statusElem.style.textAlign = "center";
  statusElem.style.padding = "1rem";
  statusElem.style.color = isError ? "crimson" : "inherit";
}

function hideStatus() {
  const statusElem = getStatusElem();
  statusElem.textContent = "";
  statusElem.style.display = "none";
}

function formatEpisodeCode(season, number) {
  const paddedSeason = String(season).padStart(2, "0");
  const paddedNumber = String(number).padStart(2, "0");
  return `S${paddedSeason}E${paddedNumber}`;
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "";

  const episodesContainer = document.createElement("section");
  episodesContainer.className = "episodes-list";

  document.getElementById("match-count").textContent =
    `Displaying ${episodeList.length} episodes`;

  episodeList.forEach((episode) => {
    const card = createEpisodeCard(episode);
    episodesContainer.appendChild(card);
  });
  rootElem.append(episodesContainer);
}

function createEpisodeCard(episode) {
  const episodeCard = document.createElement("article");
  episodeCard.className = "episode-card";

  episodeCard.id = `episode-${episode.id}`;

  const titleElem = document.createElement("h2");
  const code = formatEpisodeCode(episode.season, episode.number);
  titleElem.textContent = `${episode.name} — ${code}`;

  const imageElem = document.createElement("img");
  if (episode.image) {
    imageElem.src = episode.image.medium;
  } else {
    imageElem.style.display = "none";
  }
  imageElem.alt = `${episode.name} (${code})`;

  const summaryElem = document.createElement("div");
  summaryElem.className = "episode-summary";
  if (episode.summary) {
    // Strip the <p> tags so we have clean text for searching and displaying
    summaryElem.textContent = episode.summary
      .replace("<p>", "")
      .replace("</p>", "");
  } else {
    summaryElem.textContent = "No summary available.";
  }

  episodeCard.append(titleElem, imageElem, summaryElem);
  return episodeCard;
}

function handleSearch(episodeList) {
  const searchTerm = document
    .getElementById("search-input")
    .value.toLowerCase();

  const filteredEpisodes = episodeList.filter((episode) => {
    const nameMatches = episode.name.toLowerCase().includes(searchTerm);
    const summaryMatches =
      episode.summary && episode.summary.toLowerCase().includes(searchTerm);

    return nameMatches || summaryMatches;
  });

  makePageForEpisodes(filteredEpisodes);
}

function populateEpisodeSelector(episodeList) {
  const selectElem = document.getElementById("episode-select");
  for (const episode of episodeList) {
    const option = document.createElement("option");
    option.textContent =
      episode.name + " - " + formatEpisodeCode(episode.season, episode.number);
    option.value = episode.id;
    selectElem.appendChild(option);
  }
}

window.onload = setup;
