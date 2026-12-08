function setup() {
  const allEpisodes = getAllEpisodes();
  populateEpisodeSelector(allEpisodes);
  renderEpisodes(allEpisodes, allEpisodes);

  const searchInput = document.getElementById("episode-search");
  const episodeSelector = document.getElementById("episode-selector");

  searchInput.addEventListener("input", () => {
    episodeSelector.value = "";
    const matchingEpisodes = filterEpisodes(allEpisodes, searchInput.value);
    renderEpisodes(matchingEpisodes, allEpisodes);
  });

  episodeSelector.addEventListener("change", () => {
    if (!episodeSelector.value) {
      return;
    }

    searchInput.value = "";
    renderEpisodes(allEpisodes, allEpisodes);
    document
      .getElementById(`episode-${episodeSelector.value}`)
      .scrollIntoView({ behavior: "auto", block: "start" });
  });
}

function filterEpisodes(episodeList, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return episodeList;
  }

  return episodeList.filter((episode) => {
    const nameMatches = episode.name.toLowerCase().includes(normalizedSearchTerm);
    const summaryText = document.createElement("div");
    summaryText.innerHTML = episode.summary || "";
    const summaryMatches = summaryText.textContent
      .toLowerCase()
      .includes(normalizedSearchTerm);

    return nameMatches || summaryMatches;
  });
}

function populateEpisodeSelector(episodeList) {
  const episodeSelector = document.getElementById("episode-selector");
  const options = episodeList.map((episode) => {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;
    return option;
  });

  episodeSelector.append(...options);
}

function renderEpisodes(episodeList, allEpisodes) {
  const episodeListElement = document.getElementById("episodes-list");
  const episodeCount = document.getElementById("episode-count");
  const cardTemplate = document.getElementById("film-card");

  episodeCount.textContent = `Showing ${episodeList.length} of ${allEpisodes.length} episodes`;
  episodeListElement.replaceChildren(
    ...episodeList.map((episode) => createEpisodeCard(episode, cardTemplate)),
  );
}

function createEpisodeCard(episode, cardTemplate) {
  const card = cardTemplate.content.cloneNode(true);
  const episodeCard = card.querySelector(".episode-card");
  const image = card.querySelector("img");
  const summary = card.querySelector(".summary");

  episodeCard.id = `episode-${episode.id}`;
  card.querySelector(".episode-title").textContent =
    `${formatEpisodeCode(episode)} - ${episode.name}`;
  card.querySelector(".season-number").textContent = `Season: ${episode.season}`;
  card.querySelector(".episode-number").textContent = `Episode: ${episode.number}`;
  summary.innerHTML = episode.summary || "";

  if (episode.image && episode.image.medium) {
    image.src = episode.image.medium;
    image.alt = `${episode.name} episode`;
  } else {
    image.remove();
  }

  return card;
}

function formatEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");
  return `S${season}E${number}`;
}

window.onload = setup;
