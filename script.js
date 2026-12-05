//You can edit ALL of the code here
function setup() {
  const allEpisodes = getAllEpisodes();
  makePageForEpisodes(allEpisodes);
}

function makePageForEpisodes(episodeList) {
  const rootEl = document.getElementById("root");
for (const episode of episodeList){
  const card = document.getElementById("film-card").content.cloneNode(true);
card.querySelector("h3").textContent = episode.name + ` - S${(episode.season).toString().padStart(2, "0")}E${(episode.number).toString().padStart(2, "0")}`;;
card.querySelector(".season-number").textContent = `Season: ${episode.season}`;
card.querySelector(".episode-number").textContent = `Episode: ${episode.number}`
const img = card.querySelector("img"); img.src = episode.image.medium; img.alt = episode.name;
card.querySelector(".summary").innerHTML = episode.summary;
rootEl.append(card)
}
}

window.onload = setup;

