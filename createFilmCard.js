export function createFilmCard(film) {
  const card = document.getElementById("film-template").content.cloneNode(true);
  const season = String(film.season).padStart(2, "0");
  const episode = String(film.number).padStart(2, "0");

  card.querySelector("h3").textContent = `${film.name} - S${season}E${episode}`;
  card.querySelector("p").textContent = `Runtime: ${film.runtime} min`;

  const image = card.querySelector("img");
  image.loading = "lazy";

  if (film.image) {
    image.src = film.image.medium;
    image.alt = film.name;
  } else {
    image.hidden = true;
  }

  card.querySelector(".summary").innerHTML = film.summary;
  return card;
}

export function makePageForEpisodes(
  episodeList,
  totalEpisodes = episodeList.length,
) {
  const rootElem = document.getElementById("root");
  const episodeCount = document.getElementById("episode-count");

  episodeCount.textContent = `Displaying ${episodeList.length}/${totalEpisodes} episodes.`;

  rootElem.innerHTML = "";

  episodeList.forEach((film) => {
    const card = createFilmCard(film);
    rootElem.appendChild(card);
  });
}
