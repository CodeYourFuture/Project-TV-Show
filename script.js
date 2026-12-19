const SHOWS_URL = "https://api.tvmaze.com/shows";
const requestCache = new Map();

function createStatusMessage(text, role) {
	const message = document.createElement("p");
	message.className = "status-message";
	message.setAttribute("role", role);
	message.textContent = text;
	return message;
}

function showMessage(text, role) {
	const status = document.getElementById("app-status");
	if (!status) {
		return;
	}
	status.setAttribute("role", role);
	status.setAttribute("aria-live", role === "alert" ? "assertive" : "polite");
	status.textContent = text;
}

function clearStatusMessage() {
	const status = document.getElementById("app-status");
	if (!status) {
		return;
	}
	status.setAttribute("role", "status");
	status.setAttribute("aria-live", "polite");
	status.textContent = "";
}

function fetchJson(url, errorMessage, transform = (data) => data) {
	if (!requestCache.has(url)) {
		requestCache.set(
			url,
			fetch(url).then((response) => {
				if (!response.ok) {
					throw new Error(`${errorMessage} (HTTP ${response.status})`);
				}
				return response.json();
			}).then(transform),
		);
	}
	return requestCache.get(url);
}

async function fetchAllShows() {
	return fetchJson(SHOWS_URL, "Could not load shows list", (shows) =>
		[...shows].map((show) => ({
			...show,
			summaryText: extractPlainText(show.summary),
		}))
		.sort((a, b) =>
			a.name.localeCompare(b.name, undefined, {sensitivity: "base"}),
		),
	);
}

async function fetchEpisodesForShow(showId) {
	const url = `${SHOWS_URL}/${showId}/episodes`;
	return fetchJson(url, "Could not load episodes for show", (episodes) =>
		episodes.map((episode) => ({
			...episode,
			summaryText: extractPlainText(episode.summary),
		})),
	);
}

function formatEpisodeCode(episode) {
	const season = String(episode.season).padStart(2, "0");
	if (episode.number == null) {
		return `S${season}ESpecial-${episode.id}`;
	}
	const number = String(episode.number).padStart(2, "0");
	return `S${season}E${number}`;
}

function extractPlainText(htmlString) {
	if (!htmlString) {
		return "";
	}
	const parsed = new DOMParser().parseFromString(htmlString, "text/html");
	return (parsed.body.textContent || "").trim();
}

function createShowCard(show, onSelect) {
	const card = document.createElement("article");
	card.className = "show-card";

	const title = document.createElement("h3");
	const button = document.createElement("button");
	button.type = "button";
	button.className = "show-link";
	button.textContent = show.name;
	button.addEventListener("click", () => onSelect(String(show.id)));
	title.append(button);
	card.append(title);

	if (show.image && show.image.medium) {
		const image = document.createElement("img");
		image.src = show.image.medium.replace(/^http:/, "https:");
		image.alt = `Poster for ${show.name}`;
		image.loading = "lazy";
		card.append(image);
	} else {
		const missingImage = document.createElement("p");
		missingImage.textContent = "Image not available";
		card.append(missingImage);
	}

	const summary = document.createElement("p");
	summary.className = "show-summary";
	summary.textContent = show.summaryText || "Summary not available";
	const details = document.createElement("p");
	const genres = show.genres && show.genres.length ? show.genres.join(", ") : "Not available";
	const rating = show.rating && show.rating.average != null ? show.rating.average : "Not available";
	const runtime = show.runtime != null ? `${show.runtime} minutes` : "Not available";
	details.textContent = `Genres: ${genres} | Status: ${show.status || "Not available"} | Rating: ${rating} | Runtime: ${runtime}`;
	card.append(summary, details);
	return card;
}

function filterShowsByQuery(shows, query) {
	const normalized = query.trim().toLowerCase();
	return shows.filter((show) =>
		[show.name, ...(show.genres || []), show.summaryText]
			.some((value) => value.toLowerCase().includes(normalized)),
	);
}

function createEpisodeCard(episode) {
	const code = formatEpisodeCode(episode);

	const card = document.createElement("article");
	card.id = code;
	card.className = "episode-card";

	const title = document.createElement("h2");
	title.textContent = episode.name;

	const codeEl = document.createElement("p");
	codeEl.className = "episode-code";
	codeEl.textContent = code;

	const summary = document.createElement("p");
	summary.className = "episode-summary";
	summary.textContent = episode.summaryText || "Summary not available";

	card.append(title, codeEl);

	if (episode.image && episode.image.medium) {
		const image = document.createElement("img");
		image.src = episode.image.medium.replace(/^http:/, "https:");
		image.alt = `Scene from ${episode.name}`;
		image.loading = "lazy";
		card.append(image);
	} else {
		const missingImage = document.createElement("p");
		missingImage.textContent = "Image not available";
		card.append(missingImage);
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
		return onSelect(event.target.value);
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
		const inSummary = episode.summaryText.toLowerCase().includes(normalized);
		return inName || inSummary;
	});
}

function createShowsView(shows, onSelect) {
	const showsView = document.createElement("section");
	showsView.id = "shows-view";
	const showsHeading = document.createElement("h2");
	showsHeading.textContent = "Shows";
	const showSearchLabel = document.createElement("label");
	showSearchLabel.htmlFor = "show-search";
	showSearchLabel.textContent = "Search shows: ";
	const showSearch = document.createElement("input");
	showSearch.id = "show-search";
	showSearch.type = "search";
	showSearch.placeholder = "Search names, genres or summaries...";
	const showCount = document.createElement("p");
	showCount.id = "show-count";
	showCount.setAttribute("aria-live", "polite");
	showCount.setAttribute("aria-atomic", "true");
	const showsList = document.createElement("div");
	showsList.id = "shows-list";
	showsList.className = "show-list";

	function renderShows(query) {
		const matches = filterShowsByQuery(shows, query);
		showCount.textContent = `Displaying ${matches.length}/${shows.length} show(s)`;
		if (!matches.length) {
			showsList.replaceChildren(createStatusMessage("No shows found.", "status"));
			return;
		}
		showsList.replaceChildren(
			...matches.map((show) => createShowCard(show, onSelect)),
		);
	}
	showSearch.addEventListener("input", (event) => renderShows(event.target.value));
	showsView.append(showsHeading, showSearchLabel, showSearch, showCount, showsList);
	renderShows("");
	return {showsView, showSearch, renderShows};
}

function createEpisodesView(onBack) {
	const episodesView = document.createElement("section");
	episodesView.id = "episodes-view";
	episodesView.hidden = true;
	const backButton = document.createElement("button");
	backButton.type = "button";
	backButton.id = "back-to-shows";
	backButton.className = "back-to-shows";
	backButton.textContent = "Back to shows";
	backButton.addEventListener("click", onBack);
	return {episodesView, backButton};
}

function initializePage(shows) {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();
	clearStatusMessage();

	let currentShowEpisodes = [];
	let activeRequest = 0;

	const {showsView, showSearch} = createShowsView(shows, handleShowChange);
	const {episodesView, backButton} = createEpisodesView(() => {
		activeRequest += 1;
		episodesView.hidden = true;
		showsView.hidden = false;
		clearStatusMessage();
		showSearch.focus();
	});

	const controls = document.createElement("div");
	controls.className = "controls";

	const count = document.createElement("p");
	count.id = "episode-count";
	count.setAttribute("aria-live", "polite");
	count.setAttribute("aria-atomic", "true");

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
		const request = ++activeRequest;
		const fromShows = !showsView.hidden;
		showsView.hidden = true;
		episodesView.hidden = false;
		if (fromShows) {
			backButton.focus();
		}
		showSelect.value = showId;
		searchInput.value = "";
		searchInput.disabled = true;
		episodeSelect.disabled = true;
		currentShowEpisodes = [];
		populateEpisodeSelect(episodeSelect, []);
		count.textContent = "";
		list.replaceChildren();
		showMessage("Loading episodes, please wait...", "status");

		try {
			const episodes = await fetchEpisodesForShow(showId);
			if (request !== activeRequest) {
				return;
			}
			currentShowEpisodes = episodes;
			clearStatusMessage();
			populateEpisodeSelect(episodeSelect, currentShowEpisodes);
			episodeSelect.disabled = false;
			searchInput.disabled = false;
			renderEpisodes(currentShowEpisodes, currentShowEpisodes.length);
		} catch (error) {
			if (request !== activeRequest) {
				return;
			}
			currentShowEpisodes = [];
			populateEpisodeSelect(episodeSelect, []);
			list.replaceChildren();
			showMessage(
				"Sorry, the episodes for this show could not be loaded. Please try another show or refresh.",
				"alert",
			);
		}
	}

	const {label: showLabel, select: showSelect} = createShowSelect(
		shows,
		handleShowChange,
	);

	for (const [label, input] of [
		[showLabel, showSelect],
		[episodeLabel, episodeSelect],
		[searchLabel, searchInput],
	]) {
		const group = document.createElement("div");
		group.className = "control-group";
		group.append(label, input);
		controls.append(group);
	}
	controls.append(count);
	episodesView.append(backButton, controls, list);

	rootElem.append(showsView, episodesView);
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
