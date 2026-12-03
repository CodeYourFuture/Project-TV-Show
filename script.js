const EPISODES_URL = "https://api.tvmaze.com/shows/82/episodes";

function showMessage(text, role) {
	const message = document.createElement("p");
	message.className = "status-message";
	message.setAttribute("role", role);
	message.textContent = text;
	document.getElementById("root").replaceChildren(message);
}

async function fetchEpisodes() {
	const response = await fetch(EPISODES_URL);
	if (!response.ok) {
		throw new Error(`Request failed with status ${response.status}`);
	}
	return response.json();
}

async function setup() {
	showMessage("Loading episodes, please wait...", "status");
	try {
		const allEpisodes = await fetchEpisodes();
		initializePage(allEpisodes);
	} catch (error) {
		showMessage(
			"Sorry, the episodes could not be loaded. Please check your connection and try again later.",
			"alert",
		);
	}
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

function createEpisodeSelect(allEpisodes, onSelect) {
	const label = document.createElement("label");
	label.htmlFor = "episode-selector";
	label.textContent = "Jump to episode: ";

	const select = document.createElement("select");
	select.id = "episode-selector";

	const placeholder = document.createElement("option");
	placeholder.value = "";
	placeholder.textContent = "Select an episode...";
	select.append(placeholder);

	for (const episode of allEpisodes) {
		const code = formatEpisodeCode(episode);
		const option = document.createElement("option");
		option.value = code;
		option.textContent = `${code} - ${episode.name}`;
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

function initializePage(allEpisodes) {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();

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

	const {label: selectLabel, select} = createEpisodeSelect(
		allEpisodes,
		(code) => {
			if (!code) {
				return;
			}
			if (searchInput.value) {
				searchInput.value = "";
				renderEpisodes(allEpisodes, allEpisodes.length);
			}
			const target = document.getElementById(code);
			if (target) {
				target.scrollIntoView({behavior: "smooth", block: "start"});
			}
		},
	);

	const {label: searchLabel, input: searchInput} = createSearchInput(
		(query) => {
			const matches = filterEpisodesByQuery(allEpisodes, query);
			renderEpisodes(matches, allEpisodes.length);
		},
	);

	controls.append(selectLabel, select, searchLabel, searchInput, count);
	rootElem.append(controls, list);
	renderEpisodes(allEpisodes, allEpisodes.length);
}

window.onload = setup;
