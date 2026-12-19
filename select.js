import { formatEpisodeCode } from "./episodeCard.js";

function createOption(value, text) {
  const option = document.createElement("option");

  option.setAttribute("value", value);
  option.textContent = text;

  return option;
}

function formatEpisodeOptionText(episode) {
  const episodeCode = formatEpisodeCode(episode.season, episode.number);
  return `${episodeCode} - ${episode.name}`;
}

function populateSelector(
  items,
  selector,
  defaultText,
  formatOptionText,
  disableDefault = false,
) {
  selector.replaceChildren();
  const defaultOption = createOption("", defaultText);
  defaultOption.selected = true;
  defaultOption.disabled = disableDefault;
  selector.appendChild(defaultOption);

  for (const item of items) {
    const option = createOption(item.id, formatOptionText(item));
    selector.appendChild(option);
  }
}

export function populateEpisodeSelector(episodes, episodeSelector) {
  populateSelector(
    episodes,
    episodeSelector,
    "All episodes",
    formatEpisodeOptionText,
  );
}

export function populateShowSelector(shows, showSelector) {
  populateSelector(
    shows,
    showSelector,
    "Choose from the catalogue",
    (show) => show.name,
    true,
  );
}
