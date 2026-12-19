const cache = {};

export function fetchWithCache(url) {
  if (!cache[url]) {
    cache[url] = (async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            `Request to ${url} failed with status ${response.status}`,
          );
        }

        const result = await response.json();

        return result;
      } catch (error) {
        delete cache[url];
        throw error;
      }
    })();
  }

  return cache[url];
}
export async function getAllShows() {
  const url = "https://api.tvmaze.com/shows";
  return await fetchWithCache(url);
}

export async function getEpisodes(showId) {
  const url = `https://api.tvmaze.com/shows/${showId}/episodes`;
  return await fetchWithCache(url);
}
