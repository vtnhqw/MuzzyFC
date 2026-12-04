"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelector(".back-to-top")?.addEventListener("click", () => {
    document.getElementById("main-content").focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  });

  document.querySelectorAll(".merch-faq details").forEach((details) => {
    const summary = details.querySelector("summary");
    let animation = null;
    let expanded = details.open;

    function settle() {
      animation = null;
      details.open = expanded;
      details.style.removeProperty("height");
      details.style.removeProperty("overflow");
    }

    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const startHeight = details.getBoundingClientRect().height;
      if (animation) animation.cancel();
      expanded = !expanded;
      details.dataset.expanded = String(expanded);

      if (reducedMotion.matches || typeof details.animate !== "function") {
        settle();
        return;
      }
      // Keep content rendered while closing, then restore native details state.
      details.open = true;
      details.style.removeProperty("height");
      const borders =
        parseFloat(getComputedStyle(details).borderTopWidth || 0) +
        parseFloat(getComputedStyle(details).borderBottomWidth || 0);
      const endHeight = expanded
        ? details.getBoundingClientRect().height
        : summary.getBoundingClientRect().height + borders;
      details.style.height = `${startHeight}px`;
      details.style.overflow = "hidden";
      const next = details.animate(
        { height: [`${startHeight}px`, `${endHeight}px`] },
        { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" },
      );
      animation = next;
      next.onfinish = () => {
        if (animation === next) settle();
      };
    });

    // Complete an in-flight transition immediately if the OS preference changes.
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches && animation) {
        animation.cancel();
        settle();
      }
    });
  });
});
