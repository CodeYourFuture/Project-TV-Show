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
