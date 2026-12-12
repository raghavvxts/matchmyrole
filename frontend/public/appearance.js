// Apply the saved preference before the first paint, including in draft recovery.
(() => {
  const key = "matchmyrole.appearance";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  function apply(value) {
    const preference = ["light", "dark"].includes(value) ? value : "system";
    const theme = preference === "system" ? (system.matches ? "dark" : "light") : preference;
    root.dataset.appearance = preference;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#000000" : "#ffffff");
    document.querySelectorAll("[data-appearance-picker]").forEach(select => { select.value = preference; });
  }
  let initial;
  try { initial = localStorage.getItem(key); } catch {}
  apply(initial);
  system.addEventListener("change", () => apply(root.dataset.appearance));
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  document.addEventListener("change", event => {
    if (!event.target.matches?.("[data-appearance-picker]")) return;
    apply(event.target.value);
    try { localStorage.setItem(key, root.dataset.appearance); } catch {}
  });
})();
