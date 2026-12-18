const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(readFileSync("script.js", "utf8"), context);

test("search matches episode names and summaries without case sensitivity", () => {
  const matches = context.matchesEpisodeSearch;
  assert.equal(matches("Winter Is Coming", "A lord travels north.", "WINTER"), true);
  assert.equal(matches("Winter Is Coming", "A lord travels north.", "NORTH"), true);
  assert.equal(matches("Winter Is Coming", "A lord travels north.", "summer"), false);
});

test("an empty search matches every episode", () => {
  assert.equal(context.matchesEpisodeSearch("Winter Is Coming", "", ""), true);
});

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
      this._text = value;
      this.children = [];
    }

    get textContent() {
      return this._text + this.children.map((child) =>
        typeof child === "string" ? child : child.textContent,
      ).join("");
    }

    set innerHTML(value) {
      this.textContent = value.replace(/<[^>]*>/g, "");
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
  }

  const root = new Element("div");
  const document = {
    createElement: (tagName) => new Element(tagName),
    getElementById: () => root,
  };
  const page = { document, fetch, window: {} };
  vm.runInNewContext(readFileSync("script.js", "utf8"), page);
  const findAll = (tagName, parent = root) => [
    ...(parent.tagName === tagName ? [parent] : []),
    ...parent.children.flatMap((child) =>
      typeof child === "string" ? [] : findAll(tagName, child),
    ),
  ];
  return { page, root, findAll };
}

const showsUrl = "https://api.tvmaze.com/shows";
const episode = (id, name) => ({
  id, name, season: 1, number: 1, summary: `<p>${name} summary</p>`, image: null,
});
const response = (data) => ({ ok: true, json: async () => data });

test("sorts shows, switches episodes, and keeps search and episode selection working", async () => {
  const requests = [];
  const data = {
    [showsUrl]: [{ id: 82, name: "zulu" }, { id: 2, name: "Alpha" }],
    [`${showsUrl}/82/episodes`]: [episode(1, "First")],
    [`${showsUrl}/2/episodes`]: [episode(2, "Second"), episode(3, "Third")],
  };
  const { page, findAll } = createPage(async (url) => {
    requests.push(url);
    return response(data[url]);
  });

  await page.setup();
  let [showSelect] = findAll("select");
  assert.deepEqual(showSelect.children.slice(1).map((option) => option.textContent), ["Alpha", "zulu"]);

  showSelect.value = "2";
  await showSelect.listeners.change();
  let [, episodeSelect] = findAll("select");
  assert.match(episodeSelect.textContent, /Second/);
  assert.doesNotMatch(episodeSelect.textContent, /First/);
  const search = findAll("input")[0];
  search.value = "third";
  search.listeners.input();
  assert.equal(findAll("article")[0].hidden, true);
  assert.equal(findAll("article")[1].hidden, false);
  episodeSelect.value = "2";
  episodeSelect.listeners.change();
  assert.equal(search.value, "");
  assert.equal(findAll("article")[0].scrolled, true);

  showSelect.value = "82";
  await showSelect.listeners.change();
  showSelect.value = "2";
  await showSelect.listeners.change();
  assert.deepEqual(requests, [showsUrl, `${showsUrl}/82/episodes`, `${showsUrl}/2/episodes`]);
});

test("ignores an older response and shares an in-flight request when switching shows", async () => {
  let resolveSlow;
  const requests = [];
  const slow = new Promise((resolve) => { resolveSlow = resolve; });
  const { page, findAll, root } = createPage((url) => {
    requests.push(url);
    if (url === showsUrl) return Promise.resolve(response([{ id: 82, name: "Initial" }, { id: 2, name: "Slow" }]));
    if (url === `${showsUrl}/2/episodes`) return slow;
    return Promise.resolve(response([episode(1, "Initial episode")]));
  });
  await page.setup();
  const showSelect = findAll("select")[0];
  showSelect.value = "2";
  const first = showSelect.listeners.change();
  showSelect.value = "82";
  await showSelect.listeners.change();
  showSelect.value = "2";
  const second = showSelect.listeners.change();
  resolveSlow(response([episode(2, "Slow episode")]));
  await Promise.all([first, second]);
  assert.match(root.textContent, /Slow episode/);
  assert.doesNotMatch(root.textContent, /Initial episode/);
  assert.equal(requests.filter((url) => url === `${showsUrl}/2/episodes`).length, 1);
});

test("does not display an old response after the user selects another show", async () => {
  let resolveSlow;
  const slow = new Promise((resolve) => { resolveSlow = resolve; });
  const { page, findAll, root } = createPage((url) => {
    if (url === showsUrl) return Promise.resolve(response([{ id: 82, name: "Initial" }, { id: 2, name: "Slow" }]));
    if (url === `${showsUrl}/2/episodes`) return slow;
    return Promise.resolve(response([episode(1, "Initial episode")]));
  });
  await page.setup();
  const showSelect = findAll("select")[0];
  showSelect.value = "2";
  const pending = showSelect.listeners.change();
  showSelect.value = "82";
  await showSelect.listeners.change();
  resolveSlow(response([episode(2, "Slow episode")]));
  await pending;
  assert.match(root.textContent, /Initial episode/);
  assert.doesNotMatch(root.textContent, /Slow episode/);
});

test("shows loading and an accessible error when the show list fails", async () => {
  let rejectShows;
  const { page, root, findAll } = createPage(() => new Promise((resolve, reject) => {
    rejectShows = reject;
  }));
  const loading = page.setup();
  assert.match(root.textContent, /Loading shows/);
  rejectShows(new Error("Network error"));
  await loading;
  assert.match(root.textContent, /Shows could not be loaded/);
  assert.equal(findAll("p")[0].attributes.role, "alert");
});

test("shows a visible error without retrying a failed episode URL during the visit", async () => {
  const requests = [];
  const { page, findAll, root } = createPage(async (url) => {
    requests.push(url);
    if (url === showsUrl) return response([{ id: 82, name: "Initial" }, { id: 2, name: "Broken" }]);
    if (url === `${showsUrl}/2/episodes`) return { ok: false, status: 500 };
    return response([episode(1, "Initial episode")]);
  });
  await page.setup();
  const showSelect = findAll("select")[0];
  showSelect.value = "2";
  await showSelect.listeners.change();
  assert.match(root.textContent, /could not be loaded/i);
  showSelect.value = "82";
  await showSelect.listeners.change();
  showSelect.value = "2";
  await showSelect.listeners.change();
  assert.equal(requests.filter((url) => url === `${showsUrl}/2/episodes`).length, 1);
});
