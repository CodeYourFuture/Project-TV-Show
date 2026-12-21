//You can edit ALL of the code here
function setup() {
  const searchInput = document.getElementById("search-input");
  const episodeSelector = document.getElementById("episode-selector");

  const showSelector = document.getElementById("show-selector");
  const episodeCache = new Map();

  fetch("https://api.tvmaze.com/shows/82/episodes")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Failed to load episodes");
      }
      return response.json();
    })
    .then(function (allEpisodes) {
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
    })
    .catch(function (error) {
      const episodeCount = document.getElementById("episode-count");
      episodeCount.textContent =
        "Sorry, we couldn't load the episodes. Please try again.";
    });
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

    const episodeTitle = document.createElement("h2");
    const episodeSummary = document.createElement("p");

    episodeTitle.textContent = episode.name;
    episodeSummary.innerHTML = episode.summary;

    episodeElement.appendChild(episodeTitle);

    const codeElement = document.createElement("h3");
    codeElement.textContent = episodeCode;
    episodeElement.appendChild(codeElement);

    const imageElement = document.createElement("img");
    imageElement.src = episode.image.medium;
    imageElement.alt = episode.name;
    episodeElement.appendChild(imageElement);

    episodeElement.appendChild(episodeSummary);

    const linkElement = document.createElement("a");
    linkElement.href = episode.url;
    linkElement.target = "_blank";
    linkElement.textContent = "View on TVMaze";
    episodeElement.appendChild(linkElement);

    episodeContainer.appendChild(episodeElement);
  });
}

window.onload = setup;
