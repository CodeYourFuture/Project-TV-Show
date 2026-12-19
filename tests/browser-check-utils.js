function checkCondition(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

window.BrowserCheckUtils = {
  waitFor(document, condition, description) {
    return new Promise((resolve, reject) => {
      const observer = new MutationObserver(check);
      let settled = false;
      const timeout = setTimeout(() => finish(() => reject(new Error(`Timed out waiting for ${description}.`))), 5000);

      function finish(callback) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        observer.disconnect();
        callback();
      }

      function check() {
        if (settled) return;
        try {
          const value = condition();
          if (value) {
            finish(() => resolve(value));
          }
        } catch (error) {
          finish(() => reject(error));
        }
      }

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });
      check();
    });
  },

  requireCheck: checkCondition,

  loadApp(fetchSource, title) {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.title = title;
    const loaded = (async () => {
      const response = await fetch("../index.html");
      checkCondition(response.ok, `Could not load index.html (HTTP ${response.status}).`);
      const html = await response.text();
      checkCondition(html.includes("<head>"), "Could not find the page head to inject the fake fetch.");
      checkCondition(
        html.includes('href="style.css"') && html.includes('src="script.js"'),
        "Could not find the app stylesheet and script references.",
      );
      const appBase = new URL("../", window.location.href).href;
      const pageHtml = html
        .replace('href="style.css"', `href="${new URL("style.css", appBase).href}"`)
        .replace('src="script.js"', `src="${new URL("script.js", appBase).href}"`);
      const injected = pageHtml.replace(
        "<head>",
        `<head><base href="${appBase}" /><script>
          window.fetch = ${fetchSource};
        <\/script>`,
      );
      checkCondition(injected !== pageHtml, "Fake fetch was not injected into index.html.");

      const frameLoaded = new Promise((resolve, reject) => {
        frame.addEventListener("load", resolve, {once: true});
        frame.addEventListener("error", () => reject(new Error("The app iframe failed to load.")), {once: true});
      });
      frame.srcdoc = injected;
      document.body.append(frame);
      await frameLoaded;
      return frame.contentDocument;
    })();
    return {frame, loaded};
  },
};
