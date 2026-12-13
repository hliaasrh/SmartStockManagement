/**
 * SmartStock - js/utils.js
 * Shared UI helpers: HTML escaping, password hashing, icon rendering, toasts, pop-ups, confirmation boxes, printing, form-field builder.
 */

// Escape text before putting it in HTML
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// SHA-256 hash of a password (Web Crypto)
async function hash(s) {
  try {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  } catch (e) {
    return s;
  }
}
// Fill every [data-ic] element with its icon
function icons() {
  document.querySelectorAll("[data-ic]").forEach((e) => {
    if (!e.firstChild) e.innerHTML = ic(e.dataset.ic);
  });
}
// Small success / error notification
function toast(t, bad) {
  const e = document.createElement("div");
  e.className = "toast" + (bad ? " bad" : "");
  e.innerHTML = ic(bad ? "warn" : "check") + "<span>" + esc(t) + "</span>";
  $("#toasts").appendChild(e);
  setTimeout(() => e.remove(), 2600);
}
// Open a pop-up box
function modal(h, cls = "") {
  $("#modalRoot").innerHTML = '<div class="modal"><div class="box ' + cls + '" role="dialog" aria-modal="true">' + h + "</div></div>";
}
// Close the pop-up box
const close = () => {
  $("#modalRoot").innerHTML = "";
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") close();
});
// Show an error pop-up and toast; returns false
function err(m) {
  modal("<h3>Something went wrong</h3><p>" + esc(m) + '</p><button class="btn" id="ok">OK</button>', "err");
  $("#ok").focus();
  $("#ok").onclick = close;
  toast(m, true);
  return false;
}
// Confirmation pop-up (delete, logout)
function ask(title, msg, label, fn, fill) {
  modal("<h3>" + title + "</h3><p>" + msg + '</p><div class="row"><button class="btn danger' + (fill ? " fill" : "") + '" id="cy">' + label + '</button><button class="btn alt" id="cn">Cancel</button></div>');
  $("#cn").onclick = close;
  $("#cy").onclick = () => {
    close();
    fn();
  };
}
// Put HTML in the print area and open the print dialog (Save as PDF)
const printHTML = (h) => {
  $("#printArea").innerHTML = h;
  window.print();
};
// Build a labelled input field
const F = (l, id, v = "", a = "") => '<label class="field">' + l + '<input id="' + id + '" value="' + esc(v) + '" ' + a + "></label>";
