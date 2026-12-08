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
