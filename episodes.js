export async function getAllEpisodes() {
  const url = "https://api.tvmaze.com/shows/82/episodes";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      console.log("Here");
      throw new Error(`Response status: ${response.status}`);
    }

    const episodes = await response.json();
    return episodes;
  } catch (error) {
    const errorMessage = document.createElement("div");
    errorMessage.classList.add("alert", "alert-warning");
    errorMessage.setAttribute("role", "alert");
    errorMessage.textContent =
      "There has been error in collecting the episodes";

    const episodeCardContainer = document.body.querySelector("#cards");
    episodeCardContainer.appendChild(errorMessage);
  }
}
