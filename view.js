const showsView = document.querySelector("#shows-view");
const episodesView = document.querySelector("#episodes-view");

console.log("showsView:", showsView);
console.log("episodesView:", episodesView);

export function showShowsView() {
  episodesView.hidden = true;
  showsView.hidden = false;
}
export function showEpisodesView() {
  showsView.hidden = true;
  episodesView.hidden = false;
}
