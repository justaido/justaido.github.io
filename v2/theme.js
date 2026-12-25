/* Loaded in <head> before the first paint, so the saved theme never flashes. Dark is the default. */
(() => {
  let theme = "dark";
  try { if (localStorage.getItem("v2-theme") === "light") theme = "light"; } catch (_) { /* storage blocked */ }
  window.setTheme = next => {
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]').content = next === "light" ? "#f5f5f7" : "#0b0b0c";
  };
  window.setTheme(theme);
})();
