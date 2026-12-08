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

function populateEpisodeSelect(select, episodes) {
	const placeholder = document.createElement("option");
	placeholder.value = "";
	placeholder.textContent = "Select an episode...";

	const options = episodes.map((episode) => {
		const code = formatEpisodeCode(episode);
		const option = document.createElement("option");
		option.value = code;
		option.textContent = `${code} - ${episode.name}`;
		return option;
	});

	select.replaceChildren(placeholder, ...options);
}

function createEpisodeSelect(onSelect) {
	const label = document.createElement("label");
	label.htmlFor = "episode-selector";
	label.textContent = "Jump to episode: ";

	const select = document.createElement("select");
	select.id = "episode-selector";

	const placeholder = document.createElement("option");
	placeholder.value = "";
	placeholder.textContent = "Select an episode...";
	select.append(placeholder);

	select.addEventListener("change", (event) => {
		onSelect(event.target.value);
	});

	return {label, select};
}

function createShowSelect(shows, onSelect) {
	const label = document.createElement("label");
	label.htmlFor = "show-selector";
	label.textContent = "Select show: ";

	const select = document.createElement("select");
	select.id = "show-selector";

	for (const show of shows) {
		const option = document.createElement("option");
		option.value = String(show.id);
		option.textContent = show.name;
		select.append(option);
	}

	select.addEventListener("change", (event) => {
		onSelect(event.target.value);
	});

	return {label, select};
}

function createSearchInput(onSearch) {
	const label = document.createElement("label");
	label.htmlFor = "episode-search";
	label.textContent = "Search: ";

	const input = document.createElement("input");
	input.type = "search";
	input.id = "episode-search";
	input.placeholder = "Filter by name or summary...";

	input.addEventListener("input", (event) => {
		onSearch(event.target.value);
	});

	return {label, input};
}

function filterEpisodesByQuery(episodes, query) {
	const normalized = query.trim().toLowerCase();
	if (!normalized) {
		return episodes;
	}

	return episodes.filter((episode) => {
		const inName = episode.name.toLowerCase().includes(normalized);
		const inSummary = extractPlainText(episode.summary)
			.toLowerCase()
			.includes(normalized);
		return inName || inSummary;
	});
}

function initializePage(shows) {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();

	let currentShowEpisodes = [];

	const controls = document.createElement("div");
	controls.className = "controls";

	const count = document.createElement("p");
	count.id = "episode-count";

	const list = document.createElement("div");
	list.className = "episode-list";

	function renderEpisodes(episodesToShow, totalCount) {
		count.textContent = `Displaying ${episodesToShow.length}/${totalCount} episode(s)`;
		list.replaceChildren();

		for (const episode of episodesToShow) {
			list.append(createEpisodeCard(episode));
		}
	}

	const {label: episodeLabel, select: episodeSelect} = createEpisodeSelect(
		(code) => {
			if (!code) {
				return;
			}
			if (searchInput.value) {
				searchInput.value = "";
				renderEpisodes(currentShowEpisodes, currentShowEpisodes.length);
			}
			const target = document.getElementById(code);
			if (target) {
				target.scrollIntoView({behavior: "smooth", block: "start"});
			}
		},
	);

	const {label: searchLabel, input: searchInput} = createSearchInput(
		(query) => {
			const matches = filterEpisodesByQuery(currentShowEpisodes, query);
			renderEpisodes(matches, currentShowEpisodes.length);
		},
	);

	async function handleShowChange(showId) {
		if (!showId) {
			return;
		}
		searchInput.value = "";
		episodeSelect.value = "";
		count.textContent = "";
		list.replaceChildren(
			createStatusMessage("Loading episodes, please wait...", "status"),
		);

		try {
			const episodes = await fetchEpisodesForShow(showId);
			currentShowEpisodes = episodes;
			populateEpisodeSelect(episodeSelect, currentShowEpisodes);
			renderEpisodes(currentShowEpisodes, currentShowEpisodes.length);
		} catch (error) {
			currentShowEpisodes = [];
			populateEpisodeSelect(episodeSelect, []);
			list.replaceChildren(
				createStatusMessage(
					"Sorry, the episodes for this show could not be loaded. Please try another show or refresh.",
					"alert",
				),
			);
		}
	}

	const {label: showLabel, select: showSelect} = createShowSelect(
		shows,
		handleShowChange,
	);

	controls.append(
		showLabel,
		showSelect,
		episodeLabel,
		episodeSelect,
		searchLabel,
		searchInput,
		count,
	);
	rootElem.append(controls, list);

	if (shows.length > 0) {
		showSelect.value = String(shows[0].id);
		handleShowChange(String(shows[0].id));
	}
}

async function setup() {
	showMessage("Loading shows, please wait...", "status");
	try {
		const shows = await fetchAllShows();
		initializePage(shows);
	} catch (error) {
		showMessage(
			"Sorry, the TV shows could not be loaded. Please check your connection and try again later.",
			"alert",
		);
	}
}

window.onload = setup;
