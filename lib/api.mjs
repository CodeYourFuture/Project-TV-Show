const cache = new Map();

async function fetchData(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      return response.json();
    });

    cache.set(url, request);
  }

  return cache.get(url);
}

function fetchShows() {
  return fetchData("https://api.tvmaze.com/shows");
}

function fetchEpisodes(showId = 82) {
  return fetchData(
    `https://api.tvmaze.com/shows/${showId}/episodes`
  );
}

export { fetchShows, fetchEpisodes };