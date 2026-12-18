export function getEpisodeCode(episode) {
  const season = String(episode.season);
  const number = String(episode.number);

  return `S${season.padStart(2, "0")}E${number.padStart(2, "0")}`;
}
