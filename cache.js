const showEndpoint = "https://api.tvmaze.com/shows";
const episodeEndpoint = (showId) =>
  `https://api.tvmaze.com/shows/${showId}/episodes`;
const responseCache = new Map();
const responseCachePrefix = "tvmaze-response:";

function readCachedResponse(cacheKey, url) {
  try {
    const storedResponse = sessionStorage.getItem(cacheKey);
    if (storedResponse === null) {
      return null;
    }

    const cached = JSON.parse(storedResponse);
    if (!Object.prototype.hasOwnProperty.call(cached, "data")) {
      return null;
    }

    return Promise.resolve(cached.data);
  } catch (error) {
    console.warn(`Unable to read the cached response for ${url}:`, error);
    return null;
  }
}

function storeCachedResponse(cacheKey, response, url) {
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(response));
  } catch (error) {
    console.warn(`Unable to cache the response for ${url}:`, error);
  }
}

async function fetchJsonOnce(url) {
  if (responseCache.has(url)) {
    return responseCache.get(url);
  }

  const cacheKey = `${responseCachePrefix}${url}`;
  const cachedRequest = readCachedResponse(cacheKey, url);

  if (cachedRequest) {
    responseCache.set(url, cachedRequest);
    return cachedRequest;
  }

  const request = (async () => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      storeCachedResponse(cacheKey, { data }, url);
      return data;
    } catch (error) {
      responseCache.delete(url);
      throw error;
    }
  })();

  responseCache.set(url, request);
  return request;
}

function fetchShows() {
  return fetchJsonOnce(showEndpoint);
}

function fetchEpisodes(showId) {
  return fetchJsonOnce(episodeEndpoint(showId));
}

export { fetchShows, fetchEpisodes };