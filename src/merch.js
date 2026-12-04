"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const cards = [...document.querySelectorAll("[data-product-id]")];
  const filters = [...document.querySelectorAll("[data-merch-filter]")];
  const dialog = document.getElementById("merch-dialog");
  let opener = null;
  let dialogAnimation = null;
  let closing = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function closePreview() {
    if (!dialog.open || closing) return;
    if (dialogAnimation) dialogAnimation.cancel();
    if (reducedMotion.matches || typeof dialog.animate !== "function") {
      dialog.close();
      return;
    }
    closing = true;
    dialogAnimation = dialog.animate(
      {
        opacity: [1, 0],
        transform: ["translateY(0) scale(1)", "translateY(8px) scale(.985)"],
      },
      { duration: 160, easing: "ease-in" },
    );
    dialogAnimation.onfinish = () => {
      dialogAnimation = null;
      dialog.close();
    };
  }
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closePreview();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && dialogAnimation) {
      dialogAnimation.cancel();
      dialogAnimation = null;
      if (closing) dialog.close();
    }
  });

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.merchFilter;
      let count = 0;
      cards.forEach((card) => {
        card.hidden =
          category !== "all" && card.dataset.merchCategory !== category;
        if (!card.hidden) count++;
      });
      filters.forEach((filter) =>
        filter.setAttribute("aria-pressed", String(filter === button)),
      );
      document.getElementById("merch-count").textContent =
        `${count} ${count === 1 ? "concept" : "concepts"}`;
    });
  });

  document.querySelectorAll("[data-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = cards.find(
        (item) => item.dataset.productId === button.dataset.preview,
      );
      if (!card) return;
      opener = button;
      document.getElementById("merch-dialog-title").textContent =
        card.querySelector("h3").textContent;
      document.getElementById("merch-dialog-description").textContent =
        card.querySelector(".product-description").textContent;
      const image = card.querySelector("img").cloneNode(true);
      image.loading = "eager";
      document.getElementById("merch-dialog-art").replaceChildren(image);
      dialog.showModal();
      closing = false;
      if (!reducedMotion.matches && typeof dialog.animate === "function") {
        dialogAnimation = dialog.animate(
          {
            opacity: [0, 1],
            transform: [
              "translateY(12px) scale(.985)",
              "translateY(0) scale(1)",
            ],
          },
          { duration: 220, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
      }
      document.documentElement.classList.add("preview-open");
    });
  });
  dialog.querySelector(".dialog-close").addEventListener("click", closePreview);
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      closePreview();
  });
  dialog.addEventListener("close", () => {
    if (dialogAnimation) dialogAnimation.cancel();
    dialogAnimation = null;
    closing = false;
    document.documentElement.classList.remove("preview-open");
    if (location.hash === "#merch" && opener?.isConnected)
      opener.focus({ preventScroll: true });
    else document.getElementById("main-content").focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", () => {
    if (dialog.open) dialog.close();
  });

  // Scroll within Merch without changing the route hash or browser history.
  document
    .querySelector('a[href="#merch-collection"]')
    .addEventListener("click", (event) => {
      event.preventDefault();
      const section = document.getElementById("merch-collection");
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
      section.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    });
});
