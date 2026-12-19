export function createShowCard(show, onSelect) {
  const template = document.querySelector("#show-card");
  const showCard = template.content.cloneNode(true);

  const nameElement = showCard.querySelector(".name");

  const nameButton = document.createElement("button");
  nameButton.type = "button";
  nameButton.className = "show-name";
  nameButton.textContent = show.name;
  nameButton.addEventListener("click", onSelect);

  nameElement.replaceChildren(nameButton);

  const imageElement = showCard.querySelector(".image");

  if (show.image?.medium) {
    imageElement.src = show.image.medium;
  } else {
    imageElement.hidden = true;
  }

  imageElement.alt = `${show.name} poster`;

  const summaryElement = showCard.querySelector(".summary");
  summaryElement.innerHTML = show.summary || "Description unavailable";

  const summaryButton = document.createElement("button");
  summaryButton.className = "summary-toggle";
  summaryButton.type = "button";
  summaryButton.textContent = "Read more";
  summaryButton.setAttribute("aria-expanded", "false");

  summaryButton.addEventListener("click", () => {
    const expanded = summaryElement.classList.toggle("expanded");

    summaryButton.textContent = expanded ? "Show less" : "Read more";
    summaryButton.setAttribute("aria-expanded", expanded);
  });

  summaryElement.after(summaryButton);

  showCard.querySelector(".genres").textContent =
    `Genres: ${show.genres?.join(", ") || "Not available"}`;

  showCard.querySelector(".status").textContent =
    `Status: ${show.status || "Not available"}`;

  showCard.querySelector(".rating").textContent =
    `Rating: ${show.rating?.average ?? "Not available"}`;

  showCard.querySelector(".runtime").textContent =
    `Runtime: ${show.runtime ? `${show.runtime} minutes` : "Not available"}`;

  return showCard;
}
