//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  displayEpisodeCount(allEpisodes);
}

function displayEpisodeCount(episodeList) {
  const rootElement = document.getElementById("root");
  rootElement.textContent = `Got ${episodeList.length} episode(s)`;
}

window.onload = setup;
