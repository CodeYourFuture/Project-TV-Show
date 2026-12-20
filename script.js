//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  const searchInput = document.getElementById("search-input");

  searchInput.addEventListener("input", function () {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredEpisodes = allEpisodes.filter(function (episode) {
      return episode.name.toLowerCase().include(searchTerm);
    });
  });
  displayEpisodeCount(allEpisodes);
}

function displayEpisodeCount(episodeList) {
  const episodeCount = document.getElementById("episode-count");
  episodeCount.textContent = `Got ${episodeList.length} episode(s)`;
}

window.onload = setup;
