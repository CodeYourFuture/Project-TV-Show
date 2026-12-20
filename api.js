const showsUrl = "https://api.tvmaze.com/shows";

async function fetchJson(url) {
  if (url in localStorage) {
    return JSON.parse(localStorage.getItem(url));
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  localStorage.setItem(url, JSON.stringify(data));
  return data;
}

export async function fetchShows() {
  try {
    return await fetchJson(showsUrl);
  } catch {
    throw new Error("Failed to fetch shows");
  }
}

export async function fetchEpisodes(showId) {
  try {
    return await fetchJson(`https://api.tvmaze.com/shows/${showId}/episodes`);
  } catch {
    throw new Error("Failed to fetch episodes");
  }
}
