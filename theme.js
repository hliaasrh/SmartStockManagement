/**
 * SmartStock - js/theme.js
 * Light / dark theme manager. The theme is stored on <html data-theme="light|dark">, saved in
 * localStorage ("sm_theme") and never follows the device setting. Default: dark.
 * All colours come from CSS variables in css/style.css, so every page follows the theme.
 */
const THEME_KEY = "sm_theme";
// Saved choice, or dark when nothing has been saved yet
function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch (e) {
    return "dark";
  }
}
// Apply a theme and mark the matching sun / moon buttons as pressed
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === t)));
}
// Apply and remember the user's choice
function setTheme(t) {
  applyTheme(t);
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch (e) {
    /* storage blocked: the theme still changes for this visit */
  }
}
document.querySelectorAll("[data-theme-set]").forEach((b) => {
  b.onclick = () => setTheme(b.dataset.themeSet);
});
applyTheme(savedTheme());
