const cache = new Map();

export async function fetchData(url) {
  if (cache.has(url)) {
    return cache.get(url);
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to load data");
  }

  const data = await response.json();

  cache.set(url, data);

  return data;
}
