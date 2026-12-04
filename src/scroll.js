"use strict";

// Run in the head, before the browser restores a previous scroll position.
(() => {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type !== "reload") return;

  const previous = history.scrollRestoration;
  history.scrollRestoration = "manual";
  window.addEventListener(
    "pageshow",
    () => {
      // Wait until the route and native fragment positioning have settled.
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        history.scrollRestoration = previous;
      });
    },
    { once: true },
  );
})();
