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
    const episodeElement = document.createElement("div");

    const episodeTitle = document.createElement("h3");
    const episodeSummary = document.createElement("p");

    episodeTitle.textContent = episode.name;
    episodeSummary.innerHTML = episode.summary;

    episodeElement.appendChild(episodeTitle);
    episodeElement.appendChild(episodeSummary);

    episodeContainer.appendChild(episodeElement);
  });
}

window.onload = setup;
