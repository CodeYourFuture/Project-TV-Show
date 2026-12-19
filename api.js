const showsUrl = "https://api.tvmaze.com/shows";

async function fetchJson(url, errorMessage) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(errorMessage);
  }
  return response.json();
}

export async function fetchShows() {
  return fetchJson(showsUrl, "Failed to fetch shows");
}

export async function fetchEpisodes(showId) {
  if (showId in localStorage) {
    return JSON.parse(localStorage.getItem(showId));
  }

  const episodesUrl = `https://api.tvmaze.com/shows/${showId}/episodes`;

  const episodes = await fetchJson(episodesUrl, "Failed to fetch episodes");
  localStorage.setItem(showId, JSON.stringify(episodes));
  return episodes;
}
