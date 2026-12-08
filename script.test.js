const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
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
	{id: 10, name: "First", season: 1, number: 1, summary: "<p>The beginning</p>", image: null},
	{id: 11, name: "Second", season: 1, number: 2, summary: "<p>The ending</p>", image: null},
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
			this.attributes[name] = value;
		}
		addEventListener(name, callback) {
			this.listeners[name] = callback;
		}
		scrollIntoView() {
			this.scrolled = true;
		}
		focus() {}
	}

	const root = new Element("div");
	root.id = "root";
	const all = (node) => [node, ...node.children.flatMap(all)];
	const document = {
		createElement: (tag) => new Element(tag),
		getElementById: (id) => all(root).find((element) => element.id === id),
	};
	class DOMParser {
		parseFromString(html) {
			return {body: {textContent: html.replace(/<[^>]*>/g, "")}};
		}
	}
	const page = {document, fetch, window: {}, DOMParser};
	vm.runInNewContext(readFileSync("script.js", "utf8"), page);
	const find = (predicate) => all(root).filter(predicate);
	const fire = (element, type) =>
		element.listeners[type]({target: element, preventDefault() {}});
	return {page, root, find, fire, document};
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
	assert.match(root.textContent, /8/);
	assert.match(root.textContent, /45/);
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
		const cards = find((element) => element.className === "show-card");
		assert.equal(cards.length, 1);
		assert.match(cards[0].textContent, /Alpha/);
	}
	input.value = "not-a-show";
	fire(input, "input");
	assert.match(document.getElementById("shows-list").textContent, /no shows/i);
});

test("opens episodes, keeps episode controls working, and returns to shows without refetching", async () => {
	const requests = [];
	const {page, root, document, find, fire} = createPage(async (url) => {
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
	fire(document.getElementById("back-to-shows"), "click");
	assert.equal(document.getElementById("shows-view").hidden, false);
	assert.equal(document.getElementById("episodes-view").hidden, true);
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
	const {page, root, find} = createPage(async () => ({ok: false, status: 500}));
	await page.setup();
	assert.match(root.textContent, /could not be loaded/i);
	assert.equal(find((element) => element.attributes.role === "alert").length, 1);
});

test("shows an error and does not refetch a failed episode URL during the visit", async () => {
	const requests = [];
	const {page, document, find, fire} = createPage(async (url) => {
		requests.push(url);
		return url === showsUrl ? response(shows) : {ok: false, status: 500};
	});
	await page.setup();
	const button = find((element) => element.tagName === "button" && element.textContent === "Alpha")[0];
	await fire(button, "click");
	assert.match(document.getElementById("episodes-view").textContent, /could not be loaded/i);
	assert.equal(find((element) => element.attributes.role === "alert").length, 1);
	fire(document.getElementById("back-to-shows"), "click");
	await fire(button, "click");
	assert.equal(requests.filter((url) => url === `${showsUrl}/1/episodes`).length, 1);
});
