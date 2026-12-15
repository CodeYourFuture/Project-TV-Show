const cache = new Map();

async function fetchFromTVMaze(endpoint) {
  const url = `https://api.tvmaze.com/${endpoint}`;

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

export { fetchFromTVMaze };
