/**
 * SmartStock - js/history.js
 * History page: table of every stock change and printing.
 */

// History table HTML (also used for printing)
const hHTML = () => log.length ? "<table><thead><tr><th>Date</th><th>Staff ID</th><th>Category</th><th>Item</th><th>Action</th><th>Qty</th><th>Reason</th></tr></thead><tbody>" + log.map((l) => "<tr><td>" + esc(l.t) + "</td><td>" + esc(l.u) + "</td><td>" + esc(l.c) + "</td><td>" + esc(l.i) + '</td><td class="' + (l.type === "in" ? "in" : l.type === "out" ? "out" : "") + '">' + esc(l.type) + "</td><td>" + l.qty + "</td><td>" + esc(l.reason) + "</td></tr>").join("") + "</tbody></table>" : '<div class="empty">No stock changes yet.</div>';
// Render the History page
function rHist() {
  $("#htable").innerHTML = hHTML();
}
$("#printHist").onclick = () => printHTML("<h1>Stock history</h1>" + hHTML());
