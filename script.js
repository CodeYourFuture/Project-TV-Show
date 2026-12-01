function setup() {
	const allEpisodes = getAllEpisodes();
	initializePage(allEpisodes);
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

function createEpisodeCard(episode) {
	const code = formatEpisodeCode(episode);

	const card = document.createElement("article");
	card.id = code;

	const title = document.createElement("h2");
	title.textContent = episode.name;

	const codeEl = document.createElement("p");
	codeEl.className = "episode-code";
	codeEl.textContent = code;

	const summary = document.createElement("p");
	summary.className = "episode-summary";
	summary.textContent = extractPlainText(episode.summary);

	card.append(title, codeEl);

	if (episode.image && episode.image.medium) {
		const image = document.createElement("img");
		image.src = episode.image.medium.replace(/^http:/, "https:");
		image.alt = `Scene from ${episode.name}`;
		image.loading = "lazy";
		card.append(image);
	}

	card.append(summary);
	return card;
}

function initializePage(allEpisodes) {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();

	const count = document.createElement("p");
	count.textContent = `Got ${allEpisodes.length} episode(s)`;

	const list = document.createElement("div");
	list.className = "episode-list";

	for (const episode of allEpisodes) {
		list.append(createEpisodeCard(episode));
	}

	rootElem.append(count, list);
}

window.onload = setup;
