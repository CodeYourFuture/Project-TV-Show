window.BrowserCheckUtils = {
  waitFor(document, condition, description) {
    return new Promise((resolve, reject) => {
      const observer = new MutationObserver(check);
      const timeout = setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Timed out waiting for ${description}.`));
      }, 5000);

      function check() {
        const value = condition();
        if (value) {
          clearTimeout(timeout);
          observer.disconnect();
          resolve(value);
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

  requireCheck(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  },
};
