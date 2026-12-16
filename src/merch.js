"use strict";

const dialog = document.getElementById("merch-dialog");
const cards = document.querySelectorAll("[data-merch-category]");
const filters = document.querySelectorAll("[data-merch-filter]");

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.merchFilter;
    let count = 0;
    cards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.merchCategory !== category;
      if (!card.hidden) count++;
    });
    filters.forEach((item) => item.setAttribute("aria-pressed", item === button));
    document.getElementById("merch-count").textContent =
      `${count} ${count === 1 ? "concept" : "concepts"}`;
  });
});

cards.forEach((card) => {
  card.querySelector("button").addEventListener("click", () => {
    const image = card.querySelector("img").cloneNode();
    image.loading = "eager";
    if (image.srcset) image.sizes = "min(90vw, 480px)";
    document.getElementById("merch-dialog-art").replaceChildren(image);
    document.getElementById("merch-dialog-title").textContent = card.querySelector("h3").textContent;
    document.getElementById("merch-dialog-description").textContent = card.querySelector("p").textContent;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

// Backdrop clicks target the dialog itself. Keep clicks on its contents local.
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
window.addEventListener("hashchange", () => dialog.close());
