// You can edit ALL of the code here
let allEpisodes = [];
const url = "https://api.tvmaze.com/shows/82/episodes";

const fetched = async function () {
  const fetchedFilms = await fetch(url);
  if (!fetchedFilms.ok) {
    throw new Error("Failed to load episodes");
  }
  return fetchedFilms.json();
};

async function setup() {
  const root = document.getElementById("root");
  root.textContent = "Loading episodes, please wait...";

  try {
    allEpisodes = await fetched();
  } catch (error) {
    root.textContent =
      "Sorry, we couldn't load the episodes. Please try again later.";
    console.error(error);
    return;
  }

  const searchInput = document.getElementById("search-input");
  const episodeSelect = document.getElementById("episode-select");
  const countDisplay = document.getElementById("search-count");

  // Fill the episode dropdown
  setupEpisodeSelector(episodeSelect);

  // Show all episodes at start
  makePageForEpisodes(allEpisodes);
  updateCount(allEpisodes.length, allEpisodes.length, countDisplay);

  // Live search
  searchInput.addEventListener("input", () => {
    episodeSelect.value = "all"; // reset selector when typing
    const term = searchInput.value.trim().toLowerCase(); //holds the input trims it and changes to lowercase
    const filtered = allEpisodes.filter((episode) => {
      const name = (episode.name || "").toLowerCase(); //filter the name from the array elements(objects) then modifies it
      const summary = (episode.summary || "").toLowerCase(); //filter the summary from the array elements(objects) then modifies it
      return name.includes(term) || summary.includes(term);
    });
    console.log(filtered + "leeds");
    makePageForEpisodes(filtered);
    updateCount(filtered.length, allEpisodes.length, countDisplay);
  });

  // Episode selector
  episodeSelect.addEventListener("change", () => {
    searchInput.value = ""; // clear search when picking one episode
    const value = episodeSelect.value;

    if (value === "all") {
      makePageForEpisodes(allEpisodes);
      updateCount(allEpisodes.length, allEpisodes.length, countDisplay);
      return;
    }

    const selected = allEpisodes.filter(
      (ep) => `${ep.season}-${ep.number}` === value,
    );
    makePageForEpisodes(selected);
    updateCount(selected.length, allEpisodes.length, countDisplay);
  });
}

function setupEpisodeSelector(selectEl) {
  selectEl.innerHTML = "";

  const allOption = document.createElement("option"); // the dropdown option inside the selector
  allOption.value = "all";
  allOption.textContent = "Show all episodes";
  selectEl.appendChild(allOption); // putting it inside the selector

  allEpisodes.forEach((episode) => {
    const option = document.createElement("option"); // making dropdown for each episode
    const code = `S${String(episode.season).padStart(2, "0")}E${String(
      // giving some specific name format for each episode
      episode.number,
    ).padStart(2, "0")}`;
    option.value = `${episode.season}-${episode.number}`; // the value that will b read by the js
    option.textContent = `${code} - ${episode.name}`; // giving the formatted name for each episode
    selectEl.appendChild(option);
  });
}

function makePageForEpisodes(episodeList) {
  // makes the necessary things to appear on the page
  const root = document.getElementById("root"); // a div that will contain all the cards
  root.innerHTML = ""; // clear old cards

  episodeList.forEach((episode) => {
    const card = document.createElement("section");
    card.classList.add("episode-card"); // giving each card a class name

    const title = document.createElement("h2");
    title.classList.add("episode-title"); //giving each title inside each card a class name
    title.textContent = `${episode.name} S${String(episode.season).padStart(
      2,
      "0",
    )}E${String(episode.number).padStart(2, "0")}`; // giving the title a regular format

    const photo = document.createElement("img");
    photo.classList.add("episode-image");
    photo.src = episode.image ? episode.image.medium : "";
    photo.alt = episode.name;

    const description = document.createElement("p");
    description.innerHTML = episode.summary || "";

    const link = document.createElement("a");
    link.textContent = "TVMaze.com";
    link.href = episode.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    card.appendChild(title);
    card.appendChild(photo);
    card.appendChild(description);
    card.appendChild(link); // four of them will be contained inside the card
    root.appendChild(card); // card will be contained inside the root
  });
}

// function updateCount(showing, total, el) {
//   if (!el) return;
//   el.textContent = `Displaying ${showing}/${total} episodes`;
//   const rootElement = document.getElementById("root");

//   // Clear old content
//   rootElement.innerHTML = "";

//   // Add page heading
//   const heading = document.createElement("h1");
//   heading.textContent = "TV Show Episodes";
//   rootElement.appendChild(heading);

//   const allEpisodes = getAllEpisodes();

//   for (const episode of allEpisodes) {
//     makePageForEpisodes(episode);
//   }
// }

function updateCount(showing, total, el) {
  // this updates the count each time
  el.textContent = `Displaying ${showing}/${total} episodes`;
}

// function makePageForEpisodes(episode) {
//   const rootElement = document.getElementById("root");
//   const card = document.createElement("section");
//   card.classList.add("episode-card");

//   const title = document.createElement("h2");
//   title.classList.add("episode-title");

//   const episodeSummary = document.createElement("p");
//   const link = document.createElement("a");

//   title.textContent = `${episode.name} S${episode.season.toString().padStart(2, "0")}E${episode.number.toString().padStart(2, "0")}`;
//   episodeSummary.innerHTML = episode.summary;

//   card.appendChild(title);

//   if (episode.image && episode.image.medium) {
//     const episodeImage = document.createElement("img");
//     episodeImage.classList.add("episode-image");
//     episodeImage.src = episode.image.medium;
//     episodeImage.alt = episode.name;
//     card.appendChild(episodeImage);
//   }

//   link.textContent = "TVMaze.com";
//   link.href = episode.url;
//   link.target = "_blank";
//   link.rel = "noopener noreferrer";

//   rootElement.appendChild(card);

//   card.appendChild(episodeSummary);
//   card.appendChild(link);
// }

window.onload = setup;
