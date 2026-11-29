(() => {
  "use strict";
  const editBar = document.querySelector(".edit-bar");
  if (editBar) editBar.hidden = new URLSearchParams(window.location.search).get("edit") !== "1";

  document.querySelectorAll("[data-open-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
      const dialog = document.getElementById(button.dataset.openDialog);
      if (dialog && !dialog.open) dialog.showModal();
    });
  });
  document.querySelectorAll(".info-dialog").forEach((dialog) => {
    dialog.querySelector("[data-close-dialog]").addEventListener("click", () => dialog.close());
    let backdropPress = false;
    const outside = (event) => {
      const box = dialog.getBoundingClientRect();
      return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    };
    dialog.addEventListener("pointerdown", (event) => { backdropPress = event.target === dialog && outside(event); });
    dialog.addEventListener("click", (event) => {
      if (backdropPress && event.target === dialog && outside(event)) dialog.close();
      backdropPress = false;
    });
    dialog.addEventListener("close", () => { backdropPress = false; });
  });
})();
