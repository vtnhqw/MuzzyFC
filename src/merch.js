"use strict";

const dialog = document.getElementById("merch-dialog");
const preview = document.getElementById("merch-dialog-art");
let activeShirt;

// Leave vertical panning and pinch zoom to the browser.
function enableSwipe(surface, changeSide) {
  let start;
  let dragged = false;

  surface.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) {
      start = null;
      return;
    }
    dragged = false;
    start = event;
    surface.setPointerCapture(event.pointerId);
  });
  surface.addEventListener("pointercancel", () => { start = null; });
  surface.addEventListener("pointerup", (event) => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    dragged = Math.hypot(dx, dy) > 12;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      changeSide(Math.sign(dx));
    }
  });
  // A drag may also dispatch a click. Preserve keyboard activation.
  surface.addEventListener("click", (event) => {
    if (dragged && event.detail) event.stopImmediatePropagation();
  }, true);
}

document.querySelectorAll(".shirt").forEach((shirt) => {
  const controls = shirt.querySelectorAll(".view-switch button");
  const photo = shirt.querySelector(".shirt-photo");
  const images = photo.querySelectorAll("img");
  let side = 0;

  function showPreview() {
    const image = images[side].cloneNode();
    image.loading = "eager";
    preview.replaceChildren(image);
  }

  function showSide(index, direction) {
    if (index === side) return;
    side = index;
    controls.forEach((button, i) => {
      button.setAttribute("aria-pressed", i === side);
      images[i].hidden = i !== side;
    });
    images[side].style.setProperty("--slide-from", direction < 0 ? "6%" : "-6%");
    if (dialog.open) showPreview();
  }

  // With two sides, either swipe direction wraps to the other view.
  const flip = (direction) => showSide(1 - side, direction);
  controls.forEach((button, index) => {
    button.addEventListener("click", () => showSide(index, side - index));
  });

  enableSwipe(photo, flip);
  photo.addEventListener("click", () => {
    activeShirt = flip;
    showPreview();
    dialog.showModal();
  });
});

enableSwipe(preview, (direction) => activeShirt(direction));
dialog.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  activeShirt(event.key === "ArrowRight" ? -1 : 1);
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
window.addEventListener("hashchange", () => dialog.close());
