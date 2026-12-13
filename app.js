/**
 * SmartStock - js/app.js
 * Start-up: decorative login icons, session restore, splash-screen fade-out. Loaded last.
 */

(function() {
  const a = $("#art");
  [["book", -40, -30, 220], ["pen", 70, 62, 170], ["paper", -30, 72, 200], ["ruler", 78, 8, 110], ["scissors", 52, 88, 120]].forEach((d) => {
    const e = document.createElement("div");
    e.className = "deco";
    e.style.cssText = "left:" + d[1] + "%;top:" + d[2] + "%;width:" + d[3] + "px;height:" + d[3] + "px";
    e.innerHTML = '<svg viewBox="0 0 24 24">' + P[d[0]] + "</svg>";
    a.appendChild(e);
  });
})();
icons();
try {
  const s = sessionStorage.getItem("bk_me");
  if (s && users[s]) {
    me = s;
    enter();
  }
} catch (e) {
}
setTimeout(() => {
  const s = $("#splash");
  if (s) {
    s.style.opacity = 0;
    setTimeout(() => s.remove(), 500);
  }
}, 900);
