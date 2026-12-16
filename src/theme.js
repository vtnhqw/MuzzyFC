"use strict";

// Restore the saved palette before the first paint.
(() => {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function apply(dark) {
    root.classList.toggle("dark", dark);
    themeColor.content = dark ? "#000000" : "#ffffff";
  }

  try {
    apply(localStorage.getItem("muzzy-theme") === "dark");
  } catch {
    // The theme switch also works when browser storage is disabled.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".theme-toggle");
    toggle.setAttribute("aria-pressed", root.classList.contains("dark"));
    toggle.addEventListener("click", () => {
      const dark = !root.classList.contains("dark");
      apply(dark);
      toggle.setAttribute("aria-pressed", dark);
      try {
        localStorage.setItem("muzzy-theme", dark ? "dark" : "light");
      } catch {
        // Keep the selected palette for this visit.
      }
    });
  });
})();
