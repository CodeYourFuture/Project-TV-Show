//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  const searchInput = document.getElementById("search-input");
  const episodeSelector = document.getElementById("episode-selector");

  allEpisodes.forEach(function (episode) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")} - ${episode.name}`;

    episodeSelector.appendChild(option);
  });

  episodeSelector.addEventListener("change", function () {
    if (episodeSelector.value === "all" || episodeSelector.value === "") {
      displayEpisodes(allEpisodes);
      displayEpisodeCount(allEpisodes);
    } else {
      searchInput.value = "";
      const selectedEpisodeId = Number(episodeSelector.value);
      const selectedEpisode = allEpisodes.find(function (episode) {
        return episode.id === selectedEpisodeId;
      });

      displayEpisodes([selectedEpisode]);
      displayEpisodeCount([selectedEpisode]);
    }
  });

  searchInput.addEventListener("input", function () {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredEpisodes = allEpisodes.filter(function (episode) {
      return (
        episode.name.toLowerCase().includes(searchTerm) ||
        episode.summary.toLowerCase().includes(searchTerm)
      );
    });

    displayEpisodes(filteredEpisodes);
    displayEpisodeCount(filteredEpisodes);
  });
  displayEpisodeCount(allEpisodes);
  displayEpisodes(allEpisodes);
}

function displayEpisodeCount(episodeList) {
  const episodeCount = document.getElementById("episode-count");

  episodeCount.textContent = `Got ${episodeList.length} episode(s)`;
}

function displayEpisodes(episodeList) {
  const episodeContainer = document.getElementById("episodes-container");

  episodeContainer.textContent = "";

  episodeList.forEach(function (episode) {
    const episodeCode = `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;

    const episodeElement = document.createElement("div");

    episodeElement.innerHTML = `
   <h2>${episode.name}</h2>
   <h3>${episodeCode}</h3>
   <img src="${episode.image.medium}" alt="${episode.name}" />
   <p>${episode.summary}</p>
   <a href="${episode.url}" target="_blank">View on TVMaze</a>
   `;

    episodeContainer.appendChild(episodeElement);
  });
}

window.onload = setup;
