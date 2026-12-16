"use strict";

const dialog = document.getElementById("merch-dialog");

document.querySelectorAll(".shirt").forEach((shirt) => {
  const controls = shirt.querySelectorAll(".view-switch button");
  const photo = shirt.querySelector(".shirt-photo");
  const images = photo.querySelectorAll("img");

  controls.forEach((button, index) => {
    button.addEventListener("click", () => {
      controls.forEach((control, i) => {
        control.setAttribute("aria-pressed", i === index);
        images[i].hidden = i !== index;
      });
    });
  });

  photo.addEventListener("click", () => {
    const image = photo.querySelector("img:not([hidden])").cloneNode();
    image.loading = "eager";
    document.getElementById("merch-dialog-art").replaceChildren(image);
    dialog.showModal();
  });
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
window.addEventListener("hashchange", () => dialog.close());
