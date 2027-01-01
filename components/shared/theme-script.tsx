export const THEME_KEY = "theme";

// Runs before the page is drawn, so dark mode never flashes white first.
// Uses the saved choice, or the device setting until one is saved.
const script = `(function () {
  var key = ${JSON.stringify(THEME_KEY)};
  var device = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem(key); } catch (e) {}
    var dark = saved ? saved === "dark" : device.matches;
    document.documentElement.classList.toggle("dark", dark);
  }
  apply();
  device.addEventListener("change", apply);
  window.addEventListener("storage", function (e) {
    if (e.key === key) apply();
  });
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
