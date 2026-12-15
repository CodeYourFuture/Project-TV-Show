let allEpisodes = [];

/** Sets up the episode display */
function setup() {
  allEpisodes = getAllEpisodes();
  renderEpisodes(allEpisodes);
  document.getElementById("search").addEventListener("input", handleSearch);
}

/**
 * Replaces everything in #root with cards for the given episodes
 * @param {object[]} episodes
 */
function renderEpisodes(episodes) {
  const root = document.getElementById("root");
  const cards = episodes.map((episode) =>
    episodeCard("episode-template", episode),
  );
  root.replaceChildren(...cards);
  document.getElementById("match-count").textContent =
    `Displaying ${episodes.length}/${allEpisodes.length} episodes`;
}
/**
 * @param {object} episode
 * @param {string} term - lowercase search term
 * @returns {boolean} True if the name or the summary text contains the term
 */
const matchesSearch = (episode, term) =>
  episode.name.toLowerCase().includes(term) ||
  parseFromAPI(episode.summary).body.textContent.toLowerCase().includes(term);

/** Shows only the episodes that match what is typed in the search box */
function handleSearch(event) {
  const term = event.target.value.trim().toLowerCase();
  const matches = allEpisodes.filter((episode) => matchesSearch(episode, term));
  renderEpisodes(matches);
}

/**
 * Creates episode card from template
 * @param {string} template - Template ID to clone
 * @param {object} episode - Episode data with id, image, name, summary, season, number
 * @returns {Element} Card fragment
 */
const episodeCard = (
  templateId,
  { id, image: { medium }, name, summary, season, number },
) => {
  const card = document.getElementById(templateId).content.cloneNode(true);
  card.querySelector('[data-episode="title"]').textContent = name;
  card.querySelector('[data-episode="code"]').textContent = makeEpisodeCode(
    season,
    number,
  );
  card.querySelector('[data-episode="summary"]').textContent =
    parseFromAPI(summary).body.textContent;
  card.querySelector('[data-episode="image"]').src = medium;

  return card;
};

/**
 * @param {number} number
 * @returns {string} Zero-padded number
 */
const pad = (number) => number.toString().padStart(2, "0");

/**
 * @param {number} season
 * @param {number} episode
 * @returns {string} Format: SXXEXX
 */
const makeEpisodeCode = (season, episode) => `S${pad(season)}E${pad(episode)}`;

/**
 * @param {string} html
 * @returns {Document} Parsed HTML from TV Maze API (it sends <p> tags) - we don't want to set innerHTML to avoid XSS injection attacks
 */
const parseFromAPI = (html) => {
  const parser = new DOMParser();
  return parser.parseFromString(html, "text/html");
};

window.onload = setup;
