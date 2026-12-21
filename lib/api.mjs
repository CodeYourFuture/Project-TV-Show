const cache = new Map(); // url -> decoded data, stored only after success
const pending = new Map(); // url -> request still in progress

async function fetchFromTVMaze(endpoint) {
  const url = `https://api.tvmaze.com/${endpoint}`;

  if (cache.has(url)) {
    return cache.get(url);
  }

  if (pending.has(url)) {
    return pending.get(url);
  }

  const request = (async () => {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    const data = await response.json();
    cache.set(url, data); // only reached if everything above succeeded
    return data;
  })().finally(() => pending.delete(url));

  pending.set(url, request);
  return request;
}

export { fetchFromTVMaze };
