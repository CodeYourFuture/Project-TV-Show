function setup() {
	const allEpisodes = getAllEpisodes();
	initializePage(allEpisodes);
}

function formatEpisodeCode(episode) {
	const season = String(episode.season).padStart(2, "0");
	const number = String(episode.number).padStart(2, "0");
	return `S${season}E${number}`;
}
