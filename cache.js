const showEndpoint = "https://api.tvmaze.com/shows";
const episodeEndpoint = (showId) =>
  `https://api.tvmaze.com/shows/${showId}/episodes`;
const responseCache = new Map();

async function fetchJsonOnce(url) {
  if (responseCache.has(url)) {
    return responseCache.get(url);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();
  responseCache.set(url, data);
  return data;
}

function fetchShows() {
  return fetchJsonOnce(showEndpoint);
}

function fetchEpisodes(showId) {
  return fetchJsonOnce(episodeEndpoint(showId));
}

export { fetchShows, fetchEpisodes };