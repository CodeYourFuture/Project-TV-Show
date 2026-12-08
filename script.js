const SHOWS_URL = "https://api.tvmaze.com/shows";
const episodesCache = new Map();

function createStatusMessage(text, role) {
	const message = document.createElement("p");
	message.className = "status-message";
	message.setAttribute("role", role);
	message.textContent = text;
	return message;
}
