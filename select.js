import { formatEpisodeCode } from "./createEpisodeCard.js";

function createOption(episode) {
  const option = document.createElement("option");
  option.value = episode.id;
  option.textContent = `${formatEpisodeCode(episode)} - ${episode.name}`;
  return option;
}

export function populateSelect(episodeList, jumpSelect) {
  jumpSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Jump to...";
  jumpSelect.appendChild(placeholder);

  for (const episode of episodeList) {
    const option = createOption(episode);
    jumpSelect.appendChild(option);
  }
}

export function populateShowSelect(shows, showSelect) {
  showSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Pick a show";
  placeholder.selected = true;
  placeholder.disabled = true;
  showSelect.appendChild(placeholder);

  const sortedShows = [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );

  for (const show of sortedShows) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelect.appendChild(option);
  }
}
