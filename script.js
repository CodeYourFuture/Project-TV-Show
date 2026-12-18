const SHOWS_URL = "https://api.tvmaze.com/shows";
const responseCache = new Map();

async function fetchJson(url) {
	if (responseCache.has(url)) {
		return responseCache.get(url);
	}

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`HTTP error ${response.status}`);
	}

	const data = await response.json();
	responseCache.set(url, data);
	return data;
}

function renderStatusMessage(rootElem, message, isError = false) {
	rootElem.replaceChildren();

	const status = document.createElement("p");
	status.className = isError
		? "status-message error-message"
		: "status-message loading-message";
	status.setAttribute("role", isError ? "alert" : "status");
	status.textContent = message;

	rootElem.append(status);
}

function formatEpisodeCode(season, episodeNumber) {
	const paddedSeason = String(season ?? 0).padStart(2, "0");
	const paddedEpisode = String(episodeNumber ?? 0).padStart(2, "0");
	return `S${paddedSeason}E${paddedEpisode}`;
}

function getPlainSummary(summaryHtml) {
	if (!summaryHtml) {
		return "No summary available.";
	}
	const container = document.createElement("div");
	container.innerHTML = summaryHtml;
	return (container.textContent || "").trim() || "No summary available.";
}

function matchesEpisodeSearch(name, summary, searchTerm) {
	const search = searchTerm.trim().toLowerCase();
	if (!search) return true;
	return (
		name.toLowerCase().includes(search) ||
		summary.toLowerCase().includes(search)
	);
}

function matchesShowSearch(showItem, searchTerm) {
	const search = searchTerm.trim().toLowerCase();
	if (!search) return true;
	return (
		showItem.name.toLowerCase().includes(search) ||
		showItem.genresText.toLowerCase().includes(search) ||
		showItem.summary.toLowerCase().includes(search)
	);
}

function createShowCard(show, plainSummary, onSelectShow) {
	const card = document.createElement("article");
	card.className = "show-card";

	const titleButton = document.createElement("button");
	titleButton.type = "button";
	titleButton.className = "show-title-button";
	titleButton.textContent = show.name;
	titleButton.addEventListener("click", () => onSelectShow(show));

	const heading = document.createElement("h2");
	heading.className = "show-title";
	heading.append(titleButton);

	card.append(heading);

	if (show.image && show.image.medium) {
		const img = document.createElement("img");
		img.src = show.image.medium;
		img.alt = `${show.name} poster`;
		card.append(img);
	}

	const summary = document.createElement("p");
	summary.className = "show-summary";
	summary.textContent = plainSummary;

	const metaList = document.createElement("dl");
	metaList.className = "show-meta";

	const genresValue =
		Array.isArray(show.genres) && show.genres.length > 0
			? show.genres.join(", ")
			: "None listed";
	const ratingValue =
		show.rating && show.rating.average != null
			? String(show.rating.average)
			: "N/A";
	const runtimeValue = show.runtime != null ? `${show.runtime} mins` : "N/A";
	const statusValue = show.status || "Unknown";

	const details = [
		["Genres", genresValue],
		["Status", statusValue],
		["Rating", ratingValue],
		["Runtime", runtimeValue],
	];

	for (const [labelText, valueText] of details) {
		const dt = document.createElement("dt");
		dt.textContent = labelText;
		const dd = document.createElement("dd");
		dd.textContent = valueText;
		metaList.append(dt, dd);
	}

	card.append(summary, metaList);
	return card;
}

function createEpisodeCard(episode) {
	const card = document.createElement("article");
	card.className = "episode-card";

	const code = formatEpisodeCode(episode.season, episode.number);

	const heading = document.createElement("h2");
	heading.textContent = `${episode.name} - ${code}`;

	const meta = document.createElement("p");
	meta.className = "episode-meta";
	meta.textContent = `Season ${episode.season}, Episode ${episode.number} (${code})`;

	const summary = document.createElement("p");
	summary.className = "episode-summary";
	summary.textContent = getPlainSummary(episode.summary);

	card.append(heading, meta);

	if (episode.image && episode.image.medium) {
		const img = document.createElement("img");
		img.src = episode.image.medium;
		img.alt = `${episode.name} (${code})`;
		card.append(img);
	}

	card.append(summary);
	return card;
}

function createAttributionFooter() {
	const footer = document.createElement("footer");
	footer.className = "attribution-footer";

	const text = document.createElement("p");
	text.append("Data originally came from ");

	const link = document.createElement("a");
	link.href = "https://www.tvmaze.com/";
	link.textContent = "TVMaze.com";
	link.target = "_blank";
	link.rel = "noopener noreferrer";

	text.append(link, ".");
	footer.append(text);
	return footer;
}

function createShowsContainer() {
	const template = document.createElement("template");
	template.innerHTML = `
		<section class="shows-view" aria-label="Shows listing">
			<header>
				<h1>TV Shows</h1>
				<div class="show-controls">
					<label>
						Search shows
						<input type="search" data-show-search />
					</label>
					<label>
						Select a show
						<select data-show-select>
							<option value="">Choose a show</option>
						</select>
					</label>
				</div>
				<p role="status" data-shows-count></p>
			</header>
			<div data-shows-status></div>
			<div class="shows-list" data-shows-grid></div>
		</section>
	`;

	const view = template.content.firstElementChild;
	const select = view.querySelector("[data-show-select]");
	const defaultOption = select.querySelector("option");

	return {
		view,
		searchInput: view.querySelector("[data-show-search]"),
		select,
		defaultOption,
		countDisplay: view.querySelector("[data-shows-count]"),
		statusRoot: view.querySelector("[data-shows-status]"),
		grid: view.querySelector("[data-shows-grid]"),
	};
}

function createEpisodesContainer() {
	const template = document.createElement("template");
	template.innerHTML = `
		<section class="episodes-view" aria-label="Episodes listing" hidden>
			<header>
				<button type="button" class="back-to-shows-link" data-back-button>
					&larr; Back to all shows
				</button>
				<h1 data-episodes-title>TV Show Episodes</h1>
				<div class="episode-controls">
					<label>
						Search episodes
						<input type="search" data-episode-search />
					</label>
					<label>
						Jump to episode
						<select data-episode-select>
							<option value="">Choose an episode</option>
						</select>
					</label>
				</div>
				<p role="status" data-episodes-count></p>
			</header>
			<div data-episodes-status></div>
			<div class="episodes-list" data-episodes-list></div>
		</section>
	`;

	const view = template.content.firstElementChild;
	const select = view.querySelector("[data-episode-select]");
	const defaultOption = select.querySelector("option");

	return {
		view,
		backButton: view.querySelector("[data-back-button]"),
		title: view.querySelector("[data-episodes-title]"),
		searchInput: view.querySelector("[data-episode-search]"),
		select,
		defaultOption,
		countDisplay: view.querySelector("[data-episodes-count]"),
		statusRoot: view.querySelector("[data-episodes-status]"),
		list: view.querySelector("[data-episodes-list]"),
	};
}

async function setup() {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();

	const showsUi = createShowsContainer();
	const episodesUi = createEpisodesContainer();
	rootElem.append(showsUi.view, episodesUi.view, createAttributionFooter());

	let showItems = [];
	let currentEpisodeItems = [];
	let activeRequestId = 0;

	function updateShowSearch() {
		let matchingCount = 0;
		for (const item of showItems) {
			const matches = matchesShowSearch(item, showsUi.searchInput.value);
			item.card.hidden = !matches;
			if (matches) matchingCount++;
		}
		showsUi.countDisplay.textContent = `Displaying ${matchingCount} of ${showItems.length} show(s)`;
	}

	function updateEpisodeSearch() {
		let matchingCount = 0;
		for (const {episode, card, summary} of currentEpisodeItems) {
			const matches = matchesEpisodeSearch(
				episode.name,
				summary,
				episodesUi.searchInput.value,
			);
			card.hidden = !matches;
			if (matches) matchingCount++;
		}
		episodesUi.countDisplay.textContent = `Displaying ${matchingCount} of ${currentEpisodeItems.length} episode(s)`;
	}

	function handleEpisodeSelectChange() {
		const selected = currentEpisodeItems.find(
			({episode}) => String(episode.id) === episodesUi.select.value,
		);
		if (!selected) return;

		episodesUi.searchInput.value = "";
		updateEpisodeSearch();
		selected.card.scrollIntoView({behavior: "smooth", block: "nearest"});
		episodesUi.select.value = "";
	}

	function showShowsListing() {
		episodesUi.view.hidden = true;
		showsUi.view.hidden = false;
		updateShowSearch();
		window.scrollTo({top: 0, behavior: "smooth"});
	}

	async function openShowEpisodes(show) {
		const requestId = ++activeRequestId;
		showsUi.view.hidden = true;
		episodesUi.view.hidden = false;
		window.scrollTo({top: 0, behavior: "smooth"});

		episodesUi.title.textContent = `${show.name} — Episodes`;
		episodesUi.searchInput.value = "";
		episodesUi.select.replaceChildren(episodesUi.defaultOption);
		episodesUi.select.value = "";
		episodesUi.list.replaceChildren();
		currentEpisodeItems = [];
		episodesUi.countDisplay.textContent = "";
		renderStatusMessage(
			episodesUi.statusRoot,
			"Loading episodes, please wait...",
		);

		try {
			const episodes = await fetchJson(`${SHOWS_URL}/${show.id}/episodes`);
			if (requestId !== activeRequestId) return;

			episodesUi.statusRoot.replaceChildren();
			currentEpisodeItems = episodes.map((episode) => {
				const card = createEpisodeCard(episode);
				const option = document.createElement("option");
				option.value = String(episode.id);
				option.textContent = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
				episodesUi.select.append(option);
				episodesUi.list.append(card);
				return {
					episode,
					card,
					summary: episode.summary ? getPlainSummary(episode.summary) : "",
				};
			});

			updateEpisodeSearch();
		} catch {
			if (requestId !== activeRequestId) return;
			renderStatusMessage(
				episodesUi.statusRoot,
				"Episodes could not be loaded. Please try again later.",
				true,
			);
		}
	}

	function handleShowSelectChange() {
		const selected = showItems.find(
			({show}) => String(show.id) === showsUi.select.value,
		);
		if (!selected) return;

		showsUi.select.value = "";
		openShowEpisodes(selected.show);
	}

	showsUi.searchInput.addEventListener("input", updateShowSearch);
	showsUi.select.addEventListener("change", handleShowSelectChange);
	episodesUi.searchInput.addEventListener("input", updateEpisodeSearch);
	episodesUi.select.addEventListener("change", handleEpisodeSelectChange);
	episodesUi.backButton.addEventListener("click", showShowsListing);

	renderStatusMessage(showsUi.statusRoot, "Loading shows, please wait...");

	try {
		const shows = await fetchJson(SHOWS_URL);
		const sortedShows = [...shows].sort((a, b) =>
			a.name.localeCompare(b.name, undefined, {sensitivity: "base"}),
		);

		showsUi.statusRoot.replaceChildren();
		showsUi.grid.replaceChildren();
		showsUi.select.replaceChildren(showsUi.defaultOption);
		showsUi.select.value = "";

		showItems = sortedShows.map((show) => {
			const plainSummary = getPlainSummary(show.summary);
			const card = createShowCard(show, plainSummary, openShowEpisodes);
			const option = document.createElement("option");
			option.value = String(show.id);
			option.textContent = show.name;

			showsUi.select.append(option);
			showsUi.grid.append(card);

			return {
				show,
				card,
				name: show.name || "",
				genresText: Array.isArray(show.genres) ? show.genres.join(" ") : "",
				summary: plainSummary,
			};
		});

		updateShowSearch();
	} catch {
		renderStatusMessage(
			showsUi.statusRoot,
			"Shows could not be loaded. Please reload the page to try again.",
			true,
		);
	}
}

window.onload = setup;
