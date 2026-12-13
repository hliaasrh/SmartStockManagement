/**
 * SmartStock - js/pwa.js
 * Progressive Web App support: install button and service-worker registration.
 */

// Saved install prompt
let dip = null;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  dip = e;
  $("#install").classList.remove("hide");
});
$("#install").onclick = async () => {
  if (!dip) return;
  dip.prompt();
  await dip.userChoice;
  dip = null;
  $("#install").classList.add("hide");
};
addEventListener("appinstalled", () => $("#install").classList.add("hide"));
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {
}));
