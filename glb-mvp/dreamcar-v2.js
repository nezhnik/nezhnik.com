(() => {
  "use strict";
  // Keep author tools out of the public visitor flow; ?edit=1 restores them.
  const editBar = document.querySelector(".edit-bar");
  if (editBar) editBar.hidden = new URLSearchParams(window.location.search).get("edit") !== "1";
})();
