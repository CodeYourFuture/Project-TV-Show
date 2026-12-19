export function createShowCard(show, onShowSelect) {
  const showCard = document
    .getElementById("show-card-template")
    .content.cloneNode(true);

  const showButton = showCard.querySelector("button");
  showButton.querySelector("[data-show-name]").textContent = show.name;
  showButton.addEventListener("click", () => {
    onShowSelect(show.id);
  });

  const image = showCard.querySelector("img");
  if (show.image?.medium) {
    image.src = show.image.medium;
  } else {
    image.hidden = true;
  }

  if (show.genres.length > 0) {
    showCard.querySelector("[data-show-genres]").textContent =
      `Genres: ${show.genres.join(", ")}`;
  } else {
    showCard.querySelector("[data-show-genres]").textContent =
      "No genres available";
  }
  const averageRating = show.rating?.average;
  showCard.querySelector("[data-show-rating]").textContent =
    averageRating != null ? `Rating: ${averageRating}` : "No rating available";

  const runtime = show.runtime ?? show.averageRuntime;
  showCard.querySelector("[data-show-runtime]").textContent =
    runtime != null ? `Runtime: ${runtime} minutes` : "No runtime available";

  showCard.querySelector("[data-show-status]").textContent = show.status
    ? `Status: ${show.status}`
    : "No status available";

  const summary = showCard.querySelector("[data-summary]");
  summary.innerHTML = show.summary || "No summary available";

  return showCard;
}
