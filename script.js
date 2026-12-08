const SHOWS_URL = "https://api.tvmaze.com/shows";
const episodesCache = new Map();

function createStatusMessage(text, role) {
	const message = document.createElement("p");
	message.className = "status-message";
	message.setAttribute("role", role);
	message.textContent = text;
	return message;
}

function showMessage(text, role) {
	document
		.getElementById("root")
		.replaceChildren(createStatusMessage(text, role));
}

async function fetchJson(url, errorMessage) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`${errorMessage} (HTTP ${response.status})`);
	}
	return response.json();
}

async function fetchAllShows() {
	const shows = await fetchJson(SHOWS_URL, "Could not load shows list");
	return [...shows].sort((a, b) =>
		a.name.localeCompare(b.name, undefined, {sensitivity: "base"}),
	);
}

async function fetchEpisodesForShow(showId) {
	if (episodesCache.has(showId)) {
		return episodesCache.get(showId);
	}
	const episodes = await fetchJson(
		`https://api.tvmaze.com/shows/${showId}/episodes`,
		"Could not load episodes for show",
	);
	episodesCache.set(showId, episodes);
	return episodes;
}

function formatEpisodeCode(episode) {
	const season = String(episode.season).padStart(2, "0");
	const number = String(episode.number).padStart(2, "0");
	return `S${season}E${number}`;
}

function extractPlainText(htmlString) {
	if (!htmlString) {
		return "";
	}
	const parsed = new DOMParser().parseFromString(htmlString, "text/html");
	return parsed.body.textContent || "";
}
