import { showSelect, episodeSelect } from "./dom.js";
import { getEpisodeCode } from "./episodes.js";

export function populateShowSelect(shows) {
  showSelect.innerHTML = "<option value='all'>All shows</option>";

  shows.forEach(function (show) {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelect.append(option);
  });
}

export function populateEpisodeSelect(episodeList) {
  episodeSelect.innerHTML = "<option value='all'>All episodes</option>";

  episodeList.forEach(function (episode) {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${getEpisodeCode(episode)} - ${episode.name}`;
    episodeSelect.append(option);
  });
}
