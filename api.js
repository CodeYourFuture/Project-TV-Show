const showsUrl = "https://api.tvmaze.com/shows";

export function fetchShows() {
  return fetch(showsUrl).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch shows");
    }
    return response.json();
  });
}

export function fetchEpisodes(showId) {
  if (showId in localStorage) {
    return Promise.resolve(JSON.parse(localStorage.getItem(showId)));
  }

  const episodesUrl = `https://api.tvmaze.com/shows/${showId}/episodes`;

  return fetch(episodesUrl)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Failed to fetch episodes");
      }
      return response.json();
    })
    .then(function (episodes) {
      localStorage.setItem(showId, JSON.stringify(episodes));
      return episodes;
    });
}
