//You can edit ALL of the code here
function fetchData(url) {
  return fetch(url).then(function (response) {
    if (!response.ok) {
      throw new Error("Request failed");
    }
    return response.json();
  });
}

async function getEpisodes(showId, episodeCache) {
  const episodesUrl = `https://api.tvmaze.com/shows/${showId}/episodes`;

  if (episodeCache.has(episodesUrl)) {
    return episodeCache.get(episodesUrl);
  }

  try {
    const episodes = await fetchData(episodesUrl);
    episodeCache.set(episodesUrl, episodes);
    return episodes;
  } catch (error) {
    throw new Error("Failed to load episodes");
  }
}

function getEpisodeCode(episode) {
  return `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;
}

function displayShowOptions(shows, showSelector, showListSelector) {
  shows.forEach(function (show) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelector.appendChild(option);

    const showListOption = document.createElement("option");
    showListOption.value = show.id;
    showListOption.textContent = show.name;
    showListSelector.appendChild(showListOption);
  });
}

function loadEpisodes(episodes, episodeSelector) {
  episodes.forEach(function (episode) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${getEpisodeCode(episode)} - ${episode.name}`;

    episodeSelector.appendChild(option);
  });

  displayEpisodeCount(episodes);
  displayEpisodes(episodes);
}

function handleShowChange(
  showSelector,
  episodeSelector,
  searchInput,
  episodeCache,
  currentEpisodes,
) {
  showSelector.addEventListener("change", function () {
    const selectedShowId = showSelector.value;
    const requestShowId = selectedShowId;

    episodeSelector.innerHTML = `
  <option value="" selected disabled>Select an episode</option>
  <option value="all">Show all episodes</option>
  `;

    searchInput.value = "";
    currentEpisodes.length = 0;

    document.getElementById("episodes-container").textContent = "";
    document.getElementById("episode-count").textContent =
      "Loading episodes, please wait...";

    getEpisodes(selectedShowId, episodeCache)
      .then(function (episodes) {
        if (requestShowId !== showSelector.value) {
          return;
        }

        currentEpisodes.push(...episodes);
        loadEpisodes(episodes, episodeSelector);
      })
      .catch(function () {
        if (requestShowId !== showSelector.value) {
          return;
        }
        document.getElementById("episode-count").textContent =
          "Sorry, we couldn't load the episodes. Please try again.";
      });
  });
}

function setup() {
  const searchInput = document.getElementById("search-input");
  const episodeSelector = document.getElementById("episode-selector");
  const showSelector = document.getElementById("show-selector");
  const episodeCache = new Map();

  const showsView = document.getElementById("shows-view");
  const episodesView = document.getElementById("episodes-view");
  const backToShows = document.getElementById("back-to-shows");

  episodesView.style.display = "none";

  backToShows.addEventListener("click", function () {
    returnToShows(showsView, episodesView);
  });

  const showSearch = document.getElementById("show-search");
  const showCount = document.getElementById("show-count");

  let currentEpisodes = [];
  let selectedShowId = null;
  let allShows = [];

  fetchData("https://api.tvmaze.com/shows")
    .then(function (shows) {
      allShows = shows;

      shows.sort(function (a, b) {
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
      });

      displayShowOptions(
        shows,
        showSelector,
        document.getElementById("show-list-selector"),
      );

      filterShows(showSearch, allShows, showSelector, showsView, episodesView);

      showSearch.addEventListener("input", function () {
        filterShows(
          showSearch,
          allShows,
          showSelector,
          showsView,
          episodesView,
        );
      });

      document
        .getElementById("show-list-selector")
        .addEventListener("change", function () {
          showSelector.value = this.value;

          showsView.style.display = "none";
          episodesView.style.display = "block";

          showSelector.dispatchEvent(new Event("change"));
        });

      handleShowChange(
        showSelector,
        episodeSelector,
        searchInput,
        episodeCache,
        currentEpisodes,
      );

      episodeSelector.addEventListener("change", function () {
        if (episodeSelector.value === "all" || episodeSelector.value === "") {
          displayEpisodes(currentEpisodes);
          displayEpisodeCount(currentEpisodes);
        } else {
          const selectedEpisodeId = Number(episodeSelector.value);

          const selectedEpisode = currentEpisodes.find(function (episode) {
            return episode.id === selectedEpisodeId;
          });

          displayEpisodes([selectedEpisode]);
          displayEpisodeCount([selectedEpisode]);
        }
      });

      searchInput.addEventListener("input", function () {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredEpisodes = currentEpisodes.filter(function (episode) {
          return (
            episode.name.toLowerCase().includes(searchTerm) ||
            (episode.summary || "").toLowerCase().includes(searchTerm)
          );
        });

        displayEpisodes(filteredEpisodes);
        displayEpisodeCount(filteredEpisodes);
      });
    })
    .catch(function () {
      showCount.textContent =
        "Sorry, we couldn't load the TV shows. Please try again.";
    });
}

function returnToShows(showsView, episodesView) {
  episodesView.style.display = "none";
  showsView.style.display = "block";
}

function populateShowSelector(shows, showSelector) {
  shows.forEach(function (show) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;

    showSelector.appendChild(option);
  });
}

function filterShows(
  showSearch,
  allShows,
  showSelector,
  showsView,
  episodesView,
) {
  const searchTerm = showSearch.value.toLowerCase();

  const filteredShows = allShows.filter(function (show) {
    return (
      show.name.toLowerCase().includes(searchTerm) ||
      show.genres.join(" ").toLowerCase().includes(searchTerm) ||
      (show.summary || "").toLowerCase().includes(searchTerm)
    );
  });

  displayShows(filteredShows, showSelector, showsView, episodesView);
}

function displayShows(showList, showSelector, showsView, episodesView) {
  const showsContainer = document.getElementById("shows-container");
  const showCount = document.getElementById("show-count");

  showsContainer.textContent = "";
  showCount.textContent = `Got ${showList.length} show(s)`;

  showList.forEach(function (show) {
    const showElement = createShowElement(
      show,
      showSelector,
      showsView,
      episodesView,
    );
    showsContainer.appendChild(showElement);
  });
}

function createShowElement(show, showSelector, showsView, episodesView) {
  const showElement = document.createElement("article");

  const showTitle = document.createElement("h3");
  const showLink = document.createElement("button");

  showLink.textContent = show.name;
  showLink.addEventListener("click", function () {
    showSelector.value = show.id;

    showSelector.dispatchEvent(new Event("change"));

    showsView.style.display = "none";
    episodesView.style.display = "block";
  });

  showTitle.appendChild(showLink);

  showElement.appendChild(showTitle);

  const showImage = document.createElement("img");
  showImage.alt = show.name;
  showImage.loading = "lazy";
  showImage.decoding = "async";
  showImage.width = 210;
  showImage.height = 295;

  if (show.image && show.image.medium) {
    showImage.src = show.image.medium;
  }

  const showSummary = document.createElement("p");
  showSummary.textContent = show.summary
    ? new DOMParser().parseFromString(show.summary, "text/html").body
        .textContent
    : "No summary available.";

  const showGenres = document.createElement("p");
  showGenres.textContent = `Genres: ${show.genres.join(", ") || "Unknown"}`;

  const showStatus = document.createElement("p");
  showStatus.textContent = `Status: ${show.status}`;

  const showRating = document.createElement("p");
  showRating.textContent = `Rating: ${show.rating.average || "Not available"}`;

  const showRuntime = document.createElement("p");
  showRuntime.textContent = `Runtime: ${show.runtime || "Unknown"} minutes`;

  showElement.appendChild(showTitle);
  showElement.appendChild(showImage);
  showElement.appendChild(showSummary);
  showElement.appendChild(showGenres);
  showElement.appendChild(showStatus);
  showElement.appendChild(showRating);
  showElement.appendChild(showRuntime);

  return showElement;
}

function displayEpisodeCount(episodeList) {
  const episodeCount = document.getElementById("episode-count");

  episodeCount.textContent = `Got ${episodeList.length} episode(s)`;
}

function displayEpisodes(episodeList) {
  const episodeContainer = document.getElementById("episodes-container");

  episodeContainer.textContent = "";

  episodeList.forEach(function (episode) {
    const episodeElement = createEpisodeElement(episode);
    episodeContainer.appendChild(episodeElement);
  });
}

function createEpisodeElement(episode) {
  const episodeCode = `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;

  const episodeElement = document.createElement("div");

  const episodeTitle = document.createElement("h2");
  const episodeSummary = document.createElement("p");

  episodeTitle.textContent = episode.name;

  const summaryParser = new DOMParser();
  const parsedSummary = summaryParser.parseFromString(
    episode.summary || "",
    "text/html",
  );
  episodeSummary.textContent =
    parsedSummary.body.textContent || "No summary available.";

  episodeElement.appendChild(episodeTitle);

  const codeElement = document.createElement("h3");
  codeElement.textContent = episodeCode;
  episodeElement.appendChild(codeElement);

  const imageElement = document.createElement("img");
  imageElement.alt = episode.name;

  if (episode.image && episode.image.medium) {
    imageElement.src = episode.image.medium;
    episodeElement.appendChild(imageElement);
  }

  episodeElement.appendChild(episodeSummary);

  const linkElement = document.createElement("a");
  linkElement.href = episode.url;
  linkElement.target = "_blank";
  linkElement.textContent = "View on TVMaze";
  episodeElement.appendChild(linkElement);

  return episodeElement;
}

window.onload = setup;
