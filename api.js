const cache = {};

function fetchOnce(url) {
  if (!cache[url]) {
    cache[url] = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .catch((error) => {
        delete cache[url]; // forget failures so they can be retried
        throw error;
      });
  }
  return cache[url];
}

export function getEpisodes(showId) {
  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;
  return fetchOnce(url);
}

export function getShows() {
  const url = "https://api.tvmaze.com/shows";
  return fetchOnce(url);
}
