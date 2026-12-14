import { loadingMsg, failureMsg } from "./dom.js";

export const SHOWS_URL = "https://api.tvmaze.com/shows";

export function episodesUrl(showId) {
  return `https://api.tvmaze.com/shows/${showId}/episodes`;
}

export async function fetchData(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    failureMsg.innerText = "Failed to load data.";
    return [];
  } finally {
    loadingMsg.setAttribute("hidden", "hidden");
  }
}
