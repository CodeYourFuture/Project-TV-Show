import { formatEpisodeCode } from "./createEpisodeCard.js";

function createOption(value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  return option;
}

function populateSelector(
  selector,
  items,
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

export function populateEpisodeSelect(episodeList, jumpSelect) {
  populateSelector(
    jumpSelect,
    episodeList,
    "Jump to...",
    (episode) => `${formatEpisodeCode(episode)} - ${episode.name}`,
  );
}

export function populateShowSelect(shows, showSelect) {
  const sortedShows = [...shows].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );
  populateSelector(
    showSelect,
    sortedShows,
    "Pick a show",
    (show) => show.name,
    true,
  );
}
