//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  const searchInput = document.getElementById("search-input");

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
    episodeElement.textContent = episode.name;

    episodeContainer.appendChild(episodeElement);
  });
}

window.onload = setup;
