const showsEndpoint = "https://api.tvmaze.com/shows";
const requestsByUrl = new Map();

export function fetchShows() {
  return fetchJsonArray(showsEndpoint, "shows");
}

export function fetchEpisodes(showId) {
  const endpoint = `https://api.tvmaze.com/shows/${showId}/episodes`;
  return fetchJsonArray(endpoint, "episodes");
}

function fetchJsonArray(url, errorLabel) {
  if (!requestsByUrl.has(url)) {
    const request = Promise.resolve().then(() =>
      loadJsonArray(url, errorLabel),
    );
    requestsByUrl.set(url, request);
  }

  return requestsByUrl.get(url);
}

async function loadJsonArray(url, errorLabel) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Unable to load ${errorLabel} (HTTP ${response.status})`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(`The ${errorLabel} API returned invalid data`);
  }

  return data;
}
