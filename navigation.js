/**
 * SmartStock - js/navigation.js
 * Page navigation: shows one view at a time and re-renders it.
 */

// Show one view and render it
function go(v, arg) {
  view = v;
  if (v === "cat") curCat = arg;
  document.querySelectorAll(".view").forEach((e) => e.classList.toggle("hide", e.id !== "v-" + v));
  document.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === (v === "cat" ? "cats" : v)));
  ({ dash: rDash, prods: rProds, cats: rCats, cat: rCat, hist: rHist })[v]();
  icons();
  scrollTo(0, 0);
}
document.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => go(b.dataset.v));
// Re-render the current view
const refresh = () => go(view, curCat);
