export async function getAllEpisodes() {
  const url = "https://api.tvmaze.com/shows/82/episodes";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  const episodes = await response.json();
  return episodes;
}
