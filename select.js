import { formatEpisodeCode } from "./episodeCard.js";

function createOption(episode) {
  const option = document.createElement("option");

  const formattedEpisodeCodeName = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
  option.setAttribute("value", episode.id);
  option.textContent = formattedEpisodeCodeName;

  return option;
}

export function populateEpisodeSelector(episodes, episodeSelector) {
  episodeSelector.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.setAttribute("value", "");
  defaultOption.selected = true;

  defaultOption.textContent = "All episodes";
  episodeSelector.appendChild(defaultOption);

  for (const episode of episodes) {
    const episodeOption = createOption(episode);
    episodeSelector.appendChild(episodeOption);
  }
}
