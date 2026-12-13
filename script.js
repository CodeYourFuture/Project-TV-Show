const SHOWS_URL = "https://api.tvmaze.com/shows";
const requests = new Map();

function fetchJson(url) {
	if (!requests.has(url)) {
		requests.set(
			url,
			fetch(url).then((response) => {
				if (!response.ok) {
					throw new Error(`HTTP error ${response.status}`);
				}
				return response.json();
			}),
		);
	}
	return requests.get(url);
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

async function setup() {
	const rootElem = document.getElementById("root");
	rootElem.replaceChildren();

	// Shows view container
	const showsView = document.createElement("section");
	showsView.className = "shows-view";
	showsView.setAttribute("aria-label", "Shows listing");

	const showsHeader = document.createElement("header");
	const showsTitle = document.createElement("h1");
	showsTitle.textContent = "TV Shows";

	const showSearchLabel = document.createElement("label");
	showSearchLabel.textContent = "Search shows";
	const showSearchInput = document.createElement("input");
	showSearchInput.type = "search";
	showSearchLabel.append(showSearchInput);

	const showsCount = document.createElement("p");
	showsCount.setAttribute("role", "status");

	showsHeader.append(showsTitle, showSearchLabel, showsCount);

	const showsStatusRoot = document.createElement("div");
	const showsGrid = document.createElement("div");
	showsGrid.className = "shows-list";
	showsView.append(showsHeader, showsStatusRoot, showsGrid);

	// Episodes view container
	const episodesView = document.createElement("section");
	episodesView.className = "episodes-view";
	episodesView.setAttribute("aria-label", "Episodes listing");
	episodesView.hidden = true;

	const episodesHeader = document.createElement("header");
	const backLink = document.createElement("button");
	backLink.type = "button";
	backLink.className = "back-to-shows-link";
	backLink.textContent = "← Back to all shows";

	const episodesTitle = document.createElement("h1");
	episodesTitle.textContent = "TV Show Episodes";

	const episodesCount = document.createElement("p");
	episodesCount.setAttribute("role", "status");

	const episodeControls = document.createElement("div");
	episodeControls.className = "episode-controls";

	const episodeSearchLabel = document.createElement("label");
	episodeSearchLabel.textContent = "Search episodes";
	const episodeSearchInput = document.createElement("input");
	episodeSearchInput.type = "search";
	episodeSearchLabel.append(episodeSearchInput);

	const episodeSelectLabel = document.createElement("label");
	episodeSelectLabel.textContent = "Jump to episode";
	const episodeSelect = document.createElement("select");
	const defaultEpisodeOption = document.createElement("option");
	defaultEpisodeOption.value = "";
	defaultEpisodeOption.textContent = "Choose an episode";
	episodeSelect.append(defaultEpisodeOption);
	episodeSelectLabel.append(episodeSelect);

	episodeControls.append(episodeSearchLabel, episodeSelectLabel);
	episodesHeader.append(
		backLink,
		episodesTitle,
		episodeControls,
		episodesCount,
	);

	const episodesStatusRoot = document.createElement("div");
	const episodesList = document.createElement("div");
	episodesList.className = "episodes-list";
	episodesView.append(episodesHeader, episodesStatusRoot, episodesList);

	rootElem.append(showsView, episodesView, createAttributionFooter());

	let showItems = [];
	let currentEpisodeItems = [];
	let activeRequestId = 0;

	function updateShowSearch() {
		let matchingCount = 0;
		for (const item of showItems) {
			const matches = matchesShowSearch(item, showSearchInput.value);
			item.card.hidden = !matches;
			if (matches) matchingCount++;
		}
		showsCount.textContent = `Displaying ${matchingCount} of ${showItems.length} show(s)`;
	}

	showSearchInput.addEventListener("input", updateShowSearch);

	function updateEpisodeSearch() {
		let matchingCount = 0;
		for (const {episode, card, summary} of currentEpisodeItems) {
			const matches = matchesEpisodeSearch(
				episode.name,
				summary,
				episodeSearchInput.value,
			);
			card.hidden = !matches;
			if (matches) matchingCount++;
		}
		episodesCount.textContent = `Displaying ${matchingCount} of ${currentEpisodeItems.length} episode(s)`;
	}

	episodeSearchInput.addEventListener("input", updateEpisodeSearch);

	episodeSelect.addEventListener("change", () => {
		const selected = currentEpisodeItems.find(
			({episode}) => String(episode.id) === episodeSelect.value,
		);
		if (!selected) return;
		episodeSearchInput.value = "";
		updateEpisodeSearch();
		selected.card.scrollIntoView({behavior: "smooth", block: "nearest"});
		episodeSelect.value = "";
	});

	function showShowsListing() {
		episodesView.hidden = true;
		showsView.hidden = false;
		updateShowSearch();
		window.scrollTo({top: 0, behavior: "smooth"});
	}

	backLink.addEventListener("click", showShowsListing);

	async function openShowEpisodes(show) {
		const requestId = ++activeRequestId;
		showsView.hidden = true;
		episodesView.hidden = false;
		window.scrollTo({top: 0, behavior: "smooth"});

		episodesTitle.textContent = `${show.name} — Episodes`;
		episodeSearchInput.value = "";
		episodeSelect.replaceChildren(defaultEpisodeOption);
		episodeSelect.value = "";
		episodesList.replaceChildren();
		currentEpisodeItems = [];
		episodesCount.textContent = "";
		renderStatusMessage(episodesStatusRoot, "Loading episodes, please wait...");

		try {
			const episodes = await fetchJson(`${SHOWS_URL}/${show.id}/episodes`);
			if (requestId !== activeRequestId) return;

			episodesStatusRoot.replaceChildren();
			currentEpisodeItems = episodes.map((episode) => {
				const card = createEpisodeCard(episode);
				const option = document.createElement("option");
				option.value = String(episode.id);
				option.textContent = `${formatEpisodeCode(episode.season, episode.number)} - ${episode.name}`;
				episodeSelect.append(option);
				episodesList.append(card);
				return {
					episode,
					card,
					summary: episode.summary ? getPlainSummary(episode.summary) : "",
				};
			});

			updateEpisodeSearch();
		} catch (error) {
			if (requestId !== activeRequestId) return;
			renderStatusMessage(
				episodesStatusRoot,
				"Episodes could not be loaded. Please try again later.",
				true,
			);
		}
	}

	renderStatusMessage(showsStatusRoot, "Loading shows, please wait...");

	try {
		const shows = await fetchJson(SHOWS_URL);
		shows.sort((a, b) =>
			a.name.localeCompare(b.name, undefined, {sensitivity: "base"}),
		);

		showsStatusRoot.replaceChildren();
		showsGrid.replaceChildren();

		showItems = shows.map((show) => {
			const plainSummary = getPlainSummary(show.summary);
			const card = createShowCard(show, plainSummary, openShowEpisodes);
			showsGrid.append(card);
			return {
				show,
				card,
				name: show.name || "",
				genresText: Array.isArray(show.genres) ? show.genres.join(" ") : "",
				summary: plainSummary,
			};
		});

		updateShowSearch();
	} catch (error) {
		renderStatusMessage(
			showsStatusRoot,
			"Shows could not be loaded. Please reload the page to try again.",
			true,
		);
	}
}

window.onload = setup;
