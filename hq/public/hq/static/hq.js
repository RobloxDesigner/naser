// Phone menu for the areas list.
(function () {
  var btn = document.querySelector("[data-menu]");
  var side = document.getElementById("side");
  if (!btn || !side) return;
  btn.addEventListener("click", function () {
    var open = side.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && side.classList.contains("open")) { side.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
  });
})();
