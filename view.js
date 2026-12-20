const showsView = document.querySelector("#shows-view");
const episodesView = document.querySelector("#episodes-view");

export function showShowsView() {
  episodesView.hidden = true;
  showsView.hidden = false;
}
export function showEpisodesView() {
  showsView.hidden = true;
  episodesView.hidden = false;
}
