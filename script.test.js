const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const showsUrl = "https://api.tvmaze.com/shows";
const shows = [
	{
		id: 1,
		name: "Alpha",
		image: {medium: "http://example.test/alpha.jpg"},
		summary: "<p>A space adventure</p>",
		genres: ["Drama", "Science-Fiction"],
		status: "Running",
		rating: {average: 8},
		runtime: 45,
	},
	{
		id: 2,
		name: "Bravo",
		image: null,
		summary: null,
		genres: [],
		status: null,
		rating: {average: null},
		runtime: null,
	},
];
const episodes = [
	{
		id: 10,
		name: "First",
		season: 1,
		number: 1,
		summary: "<p>The beginning</p>",
		image: {medium: "http://example.test/first.jpg"},
	},
	{id: 11, name: "The Ending", season: 1, number: 2, summary: null, image: null},
];
const response = (data) => ({ok: true, json: async () => data});

function createPage(fetch) {
	class Element {
		constructor(tagName) {
			this.tagName = tagName;
			this.children = [];
			this.listeners = {};
			this.attributes = {};
			this.value = "";
			this.hidden = false;
			this._text = "";
		}
		get classList() {
			return {
				contains: (name) => (this.className || "").split(/\s+/).includes(name),
			};
		}
		set textContent(value) {
			this._text = String(value);
			this.children = [];
		}
		get textContent() {
			return this._text + this.children.map((child) => child.textContent).join("");
		}
		append(...children) {
			this.children.push(...children);
		}
		replaceChildren(...children) {
			this._text = "";
			this.children = children;
		}
		setAttribute(name, value) {
			this.attributes[name] = String(value);
			if (name === "id") {
				this.id = String(value);
			}
		}
		addEventListener(name, callback) {
			this.listeners[name] = [...(this.listeners[name] || []), callback];
		}
		scrollIntoView() {
			this.scrolled = true;
		}
		focus() {}
	}

	const root = new Element("div");
	root.id = "root";
	const appStatus = new Element("p");
	appStatus.id = "app-status";
	appStatus.attributes.role = "status";
	appStatus.attributes["aria-live"] = "polite";
	appStatus._text = "Loading shows, please wait...";
	const all = (node) => [node, ...node.children.flatMap(all)];
	const document = {
		createElement: (tag) => new Element(tag),
		getElementById: (id) =>
			id === "app-status" ? appStatus : all(root).find((element) => element.id === id),
	};
	class DOMParser {
		parseFromString(html) {
			return {body: {textContent: html.replace(/<[^>]*>/g, "")}};
		}
	}
	const page = {document, fetch, window: {}, DOMParser};
	vm.runInNewContext(
		readFileSync(path.join(__dirname, "script.js"), "utf8"),
		page,
	);
	const find = (predicate) => all(root).filter(predicate);
	const descendants = (node) => all(node);
	const fire = (element, type) =>
		Promise.all(
			(element.listeners[type] || []).map((callback) =>
				callback({target: element, preventDefault() {}}),
			),
		);
	return {page, root, find, descendants, fire, document, appStatus};
}

test("lists show details and handles missing information", async () => {
	const requests = [];
	const {page, root, find} = createPage(async (url) => {
		requests.push(url);
		return response(shows);
	});
	await page.setup();
	assert.deepEqual(requests, [showsUrl]);
	assert.match(root.textContent, /Alpha/);
	assert.match(root.textContent, /space adventure/);
	assert.match(root.textContent, /Science-Fiction/);
	assert.match(root.textContent, /Running/);
	const details = find(
		(element) =>
			element.tagName === "p" && element.textContent.startsWith("Genres:"),
	)[0];
	assert.equal(
		details.textContent,
		"Genres: Drama, Science-Fiction | Status: Running | Rating: 8 | Runtime: 45 minutes",
	);
	assert.match(root.textContent, /Bravo/);
	assert.match(root.textContent, /not available/i);
	assert.equal(find((element) => element.tagName === "img")[0].src, "https://example.test/alpha.jpg");
});

test("filters shows by name, genre and summary without case sensitivity", async () => {
	const {page, document, find, fire} = createPage(async () => response(shows));
	await page.setup();
	const input = document.getElementById("show-search");
	for (const query of ["ALPHA", "science-fiction", "SPACE"]) {
		input.value = query;
		fire(input, "input");
		const cards = find((element) => element.classList.contains("show-card"));
		assert.equal(cards.length, 1);
		assert.match(cards[0].textContent, /Alpha/);
		assert.equal(document.getElementById("show-count").textContent, "Displaying 1/2 show(s)");
	}
	input.value = "not-a-show";
	fire(input, "input");
	assert.match(document.getElementById("shows-list").textContent, /no shows/i);
	assert.equal(document.getElementById("show-count").textContent, "Displaying 0/2 show(s)");
});

test("sorts show cards and selector options alphabetically without case sensitivity", async () => {
	const unsortedShows = [
		{...shows[0], id: 3, name: "Zulu"},
		{...shows[1], id: 4, name: "bravo"},
	];
	const {page, document, find} = createPage(async () => response(unsortedShows));
	await page.setup();
	assert.deepEqual(
		find((element) => element.classList.contains("show-card")).map(
			(card) => card.children.find((element) => element.tagName === "h3").textContent,
		),
		["bravo", "Zulu"],
	);
	assert.deepEqual(
		document.getElementById("show-selector").children.map((option) => option.textContent),
		["bravo", "Zulu"],
	);
});

test("clears the loading status after the show list loads", async () => {
	const {page, appStatus} = createPage(async () => response(shows));
	await page.setup();
	assert.equal(appStatus.textContent, "");
	assert.equal(appStatus.attributes.role, "status");
	assert.equal(appStatus.attributes["aria-live"], "polite");
});

test("handles empty summaries and TVmaze specials", async () => {
	const emptySummary = {
		...shows[1],
		id: 3,
		name: "Empty",
		summary: "<p> </p>",
	};
	const {page, document, find, fire} = createPage(async (url) =>
		response(url === showsUrl ? [emptySummary] : [
			{...episodes[0], number: null, id: 12, name: "Behind the Scenes", summary: null},
		]),
	);
	await page.setup();
	const emptyCard = find((element) =>
		element.classList.contains("show-card") &&
		element.textContent.includes("Empty"),
	)[0];
	const summary = emptyCard.children.find((element) => element.classList.contains("show-summary"));
	assert.ok(summary);
	assert.equal(summary.textContent, "Summary not available");

	await fire(find((element) => element.tagName === "button" && element.textContent === "Empty")[0], "click");
	const specialCard = document.getElementById("S01ESpecial-12");
	assert.ok(specialCard);
	assert.doesNotMatch(specialCard.textContent, /null/);
	assert.equal(specialCard.children.find((element) => element.classList.contains("episode-summary")).textContent, "Summary not available");
});

test("announces episode counts when they change", async () => {
	const {page, document, find, fire} = createPage(async (url) =>
		response(url === showsUrl ? shows : episodes),
	);
	await page.setup();
	const count = document.getElementById("episode-count");
	assert.equal(count.attributes["aria-live"], "polite");
	assert.equal(count.attributes["aria-atomic"], "true");
	await fire(find((element) => element.tagName === "button" && element.textContent === "Alpha")[0], "click");
	assert.equal(count.textContent, "Displaying 2/2 episode(s)");
	const search = document.getElementById("episode-search");
	search.value = "ending";
	fire(search, "input");
	assert.equal(count.textContent, "Displaying 1/2 episode(s)");
});

test("opens episodes, keeps episode controls working, and returns to shows without refetching", async () => {
	const requests = [];
	const {page, root, document, find, descendants, fire} = createPage(async (url) => {
		requests.push(url);
		return response(url === showsUrl ? shows : episodes);
	});
	await page.setup();
	await fire(find((element) => element.tagName === "button" && element.textContent === "Alpha")[0], "click");
	assert.equal(document.getElementById("shows-view").hidden, true);
	assert.equal(document.getElementById("episodes-view").hidden, false);
	const search = document.getElementById("episode-search");
	search.value = "ending";
	fire(search, "input");
	assert.match(document.getElementById("episode-count").textContent, /1\/2/);
	const select = document.getElementById("episode-selector");
	select.value = "S01E01";
	fire(select, "change");
	assert.equal(search.value, "");
	assert.equal(document.getElementById("S01E01").scrolled, true);
	const secondEpisode = descendants(document.getElementById("S01E02"));
	assert.ok(secondEpisode.some((element) => element.textContent === "Image not available"));
	assert.ok(secondEpisode.some((element) => element.textContent === "Summary not available"));
	fire(document.getElementById("back-to-shows"), "click");
	assert.equal(document.getElementById("shows-view").hidden, false);
	assert.equal(document.getElementById("episodes-view").hidden, true);
	assert.equal(document.getElementById("back-to-shows").tagName, "button");
	await fire(find((element) => element.tagName === "button" && element.textContent === "Alpha")[0], "click");
	assert.deepEqual(requests, [showsUrl, `${showsUrl}/1/episodes`]);
	assert.match(root.textContent, /First/);
});

test("shares an in-flight episode request and ignores its result after returning", async () => {
	let resolveEpisodes;
	const requests = [];
	const pending = new Promise((resolve) => { resolveEpisodes = resolve; });
	const {page, document, find, fire} = createPage((url) => {
		requests.push(url);
		return url === showsUrl ? Promise.resolve(response(shows)) : pending;
	});
	await page.setup();
	const button = find((element) => element.tagName === "button" && element.textContent === "Alpha")[0];
	const first = fire(button, "click");
	fire(document.getElementById("back-to-shows"), "click");
	const second = fire(button, "click");
	resolveEpisodes(response(episodes));
	await Promise.all([first, second]);
	assert.equal(requests.filter((url) => url === `${showsUrl}/1/episodes`).length, 1);
	assert.match(document.getElementById("episodes-view").textContent, /First/);
});

test("does not display stale episodes when the user selects another show", async () => {
	let resolveFirst;
	const pending = new Promise((resolve) => { resolveFirst = resolve; });
	const {page, document, find, fire} = createPage((url) => {
		if (url === showsUrl) return Promise.resolve(response(shows));
		if (url === `${showsUrl}/1/episodes`) return pending;
		return Promise.resolve(response([{...episodes[0], name: "Bravo episode"}]));
	});
	await page.setup();
	const first = fire(find((element) => element.tagName === "button" && element.textContent === "Alpha")[0], "click");
	assert.equal(document.getElementById("episode-search").disabled, true);
	const select = document.getElementById("show-selector");
	select.value = "2";
	await fire(select, "change");
	resolveFirst(response(episodes));
	await first;
	assert.match(document.getElementById("episodes-view").textContent, /Bravo episode/);
	assert.doesNotMatch(document.getElementById("episodes-view").textContent, /First/);
	assert.equal(document.getElementById("episode-search").disabled, false);
});

test("shows an accessible error if the show list cannot load", async () => {
	const {page, appStatus} = createPage(async () => ({ok: false, status: 500}));
	await page.setup();
	assert.match(appStatus.textContent, /could not be loaded/i);
	assert.equal(appStatus.attributes.role, "alert");
	assert.equal(appStatus.attributes["aria-live"], "assertive");
});

test("shows an error and does not refetch a failed episode URL during the visit", async () => {
	const requests = [];
	const {page, document, find, fire, appStatus} = createPage(async (url) => {
		requests.push(url);
		return url === showsUrl ? response(shows) : {ok: false, status: 500};
	});
	await page.setup();
	const button = find((element) => element.tagName === "button" && element.textContent === "Alpha")[0];
	await fire(button, "click");
	assert.match(appStatus.textContent, /could not be loaded/i);
	assert.equal(appStatus.attributes.role, "alert");
	fire(document.getElementById("back-to-shows"), "click");
	await fire(button, "click");
	assert.equal(requests.filter((url) => url === `${showsUrl}/1/episodes`).length, 1);
});

function createBrowserChecks(fetch) {
	const observer = {};
	const timers = new Set();
	const frame = {
		hidden: false,
		listeners: {},
		addEventListener(name, callback) {
			this.listeners[name] = callback;
		},
	};
	const document = {
		documentElement: {},
		body: {
			append(element) {
				assert.equal(element, frame);
				element.contentDocument = {ready: true};
				element.listeners.load();
			},
		},
		createElement(tag) {
			assert.equal(tag, "iframe");
			return frame;
		},
	};
	class MutationObserver {
		constructor(callback) {
			observer.callback = callback;
		}
		observe() {}
		disconnect() { observer.disconnected = true; }
	}
	const context = {
		window: {location: {href: "http://localhost/tests/level-100.html"}},
		document,
		MutationObserver,
		URL,
		fetch,
		setTimeout(callback) { timers.add(callback); return callback; },
		clearTimeout(callback) { timers.delete(callback); },
	};
	vm.runInNewContext(
		readFileSync(path.join(__dirname, "tests", "browser-check-utils.js"), "utf8"),
		context,
	);
	return {utils: context.window.BrowserCheckUtils, observer, timers, frame, document};
}

test("browser helper reports condition errors immediately and disconnects", async () => {
	const {utils, observer, timers, document} = createBrowserChecks();
	const error = new Error("The status element is missing");
	await assert.rejects(utils.waitFor(document, () => { throw error; }, "the status"), (actual) => actual === error);
	assert.equal(observer.disconnected, true);
	assert.equal(timers.size, 0);
});

test("browser helper reports errors from later condition checks without throwing in the observer", async () => {
	const {utils, observer, timers, document} = createBrowserChecks();
	let ready = false;
	const error = new Error("The status element is missing");
	const waiting = utils.waitFor(document, () => {
		if (ready) throw error;
		return false;
	}, "the status");
	ready = true;
	assert.doesNotThrow(() => observer.callback());
	await assert.rejects(waiting, (actual) => actual === error);
	assert.equal(observer.disconnected, true);
	assert.equal(timers.size, 0);
});

test("browser helper loads a titled fixture with injected fetch and absolute app assets", async () => {
	const {utils, frame} = createBrowserChecks(async (url) => {
		assert.equal(url, "../index.html");
		return {ok: true, text: async () => '<html><head><link href="style.css"><script src="script.js"></script></head></html>'};
	});
	const app = utils.loadApp("() => Promise.resolve({ok: true})", "Level 300: Network failure");
	assert.equal(app.frame, frame);
	assert.equal(frame.title, "Level 300: Network failure");
	assert.equal(frame.hidden, true);
	const page = await app.loaded;
	assert.equal(page.ready, true);
	assert.match(frame.srcdoc, /<base href="http:\/\/localhost\/" \/>/);
	assert.match(frame.srcdoc, /href="http:\/\/localhost\/style\.css"/);
	assert.match(frame.srcdoc, /src="http:\/\/localhost\/script\.js"/);
	assert.match(frame.srcdoc, /window\.fetch = \(\) => Promise\.resolve\(\{ok: true\}\);/);
});

test("browser helper reports missing injection points instead of running the real fetch", async () => {
	const {utils} = createBrowserChecks(async () => ({
		ok: true, text: async () => '<html><body></body></html>',
	}));
	const app = utils.loadApp("() => Promise.resolve({ok: true})", "Fixture");
	await assert.rejects(app.loaded, /Could not find the page head/);
});
