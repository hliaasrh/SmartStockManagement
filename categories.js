/**
 * SmartStock - js/categories.js
 * Categories page and Category Details: cards, add / edit / delete, minimum stock, Stock Level Summary, printable record.
 */

$("#cq").oninput = rCats;
// Render the category cards
function rCats() {
  const q = $("#cq").value.toLowerCase(), l = cats.filter((c) => c.name.toLowerCase().includes(q));
  $("#cgrid").innerHTML = l.length ? l.map((c) => {
    const L = catLvl(c), s = cstock(c), low = L.k === "low", n = prods.filter((p) => p.cat === c.id).length;
    return '<button class="cat" style="--c:' + c.color + '" data-id="' + c.id + '"><span class="ico" style="--c:' + c.color + '">' + ic(c.icon) + "</span><h3>" + esc(c.name) + '</h3><span class="nums">Current ' + s + " / Minimum " + cmin(c) + " · " + n + ' products</span><span class="b ' + (low ? "low" : "ok") + '">' + (low ? "Restock " + L.need : "Stock OK") + "</span></button>";
  }).join("") : '<div class="empty">No categories found.</div>';
  document.querySelectorAll(".cat").forEach((b) => b.onclick = () => go("cat", b.dataset.id));
}
// Add / edit category form
function catModal(c) {
  modal("<h3>" + (c ? "Edit category" : "Add category") + "</h3>" + F("Category name", "nn", c ? c.name : "", 'maxlength="30"') + '<label class="field">Icon color<select id="nc">' + COLORS.map((x) => '<option value="' + x + '"' + (c && c.color === x ? " selected" : "") + ' style="color:' + x + '">' + x + "</option>").join("") + '</select></label><label class="field">Icon<select id="ni">' + Object.keys(ICN).map((k) => '<option value="' + k + '"' + ((c ? c.icon : "box") === k ? " selected" : "") + ">" + ICN[k] + "</option>").join("") + '</select></label><div class="row"><button class="btn" id="nok">' + (c ? "Save category" : "Add category") + '</button><button class="btn alt" id="nx">Cancel</button></div>');
  $("#nn").focus();
  $("#nx").onclick = close;
  $("#nok").onclick = () => {
    const n = $("#nn").value.trim();
    if (!n) return err(M.req);
    if (cats.some((x) => x !== c && x.name.toLowerCase() === n.toLowerCase())) return err("That category already exists.");
    if (c) Object.assign(c, { name: n, color: $("#nc").value, icon: $("#ni").value });
    else cats.push({ id: "c" + Date.now(), name: n, color: $("#nc").value, icon: $("#ni").value, min: 0, cur: 0 });
    if (!persist()) return err(M.updFail);
    close();
    toast("Category saved successfully!");
    c ? go("cat", c.id) : refresh();
  };
}
$("#addCat").onclick = () => catModal(null);
// Render Category Details with the Stock Level Summary
function rCat() {
  const c = catOf(curCat);
  if (!c) return go("cats");
  const l = prods.filter((p) => p.cat === c.id), has = l.length > 0;
  $("#v-cat").innerHTML = '<div class="pg"><button class="btn alt sm" id="bk">← Back to categories</button></div><div class="panelc" style="border-top:5px solid ' + c.color + ';max-width:640px;margin-bottom:18px"><div class="row" style="margin-bottom:18px"><span class="ico" style="--c:' + c.color + '">' + ic(c.icon) + '</span><h2 style="margin:0;flex:1;font-size:1.5rem">' + esc(c.name) + '</h2><button class="btn alt sm" id="ec">Edit category</button></div><div class="two"' + (has ? ' style="grid-template-columns:1fr"' : "") + '>' + F(has ? "Minimum stock (sum of product minimums)" : "Minimum stock (must keep at least)", "min", cmin(c), 'type="number" step="1" inputmode="numeric"' + (has ? " readonly" : "")) + (has ? '<input type="hidden" id="cur" value="' + cstock(c) + '">' : F("Current stock", "cur", cstock(c), 'type="number" step="1" inputmode="numeric"')) + '</div><div class="total" id="lvl"><span>Stock Level Summary</span><b id="tot"></b><span id="tn"></span></div><div class="row"><button class="btn" id="sv">Save changes</button><button class="btn alt" id="pr">Print record (PDF)</button>' + (isAdmin() ? '<button class="btn danger" id="dc">Delete category</button>' : "") + '</div></div><div class="panelc scroll" style="max-width:640px"><h3>Products in this category</h3>' + (has ? "<table><tr><th>ID</th><th>Product</th><th>Stock</th><th>Min</th><th>Status</th></tr>" + l.map((p) => "<tr><td>" + esc(p.id) + "</td><td>" + esc(p.name) + "</td><td>" + p.qty + "</td><td>" + p.min + '</td><td><span class="b ' + st(p) + '">' + stTxt[st(p)] + "</span></td></tr>").join("") + "</table>" : '<div class="empty">No products yet. Add some from the Products page.</div>') + "</div>";
  const calc = () => {
    const a = parseFloat($("#min").value), b = parseFloat($("#cur").value), box = $("#lvl");
    if (isNaN(a) || isNaN(b) || a < 0 || b < 0) {
      box.className = "total";
      $("#tot").textContent = "–";
      $("#tn").textContent = "";
      return;
    }
    const l2 = has ? catLvl(c) : lvl(a, b);
    box.className = "total " + l2.k;
    $("#tot").innerHTML = ic(l2.k === "low" ? "warn" : "check") + "<em>" + l2.t + "</em>";
    $("#tn").textContent = (has ? "" : "Current stock " + b + " · ") + "Minimum stock " + a + (has && l2.low.length ? " · Below minimum: " + l2.low.map((p) => p.name + " (" + p.qty + " of " + p.min + ")").join(", ") : "");
  };
  calc();
  $("#min").oninput = $("#cur").oninput = calc;
  $("#bk").onclick = () => go("cats");
  $("#ec").onclick = () => catModal(c);
  const read = () => {
    const a = $("#min").value.trim(), b = $("#cur").value.trim();
    if (a === "" || b === "") return err(M.badQty), null;
    if (Number(a) < 0 || Number(b) < 0) return err(M.negStock), null;
    if (isNaN(+a) || isNaN(+b) || !Number.isInteger(+a) || !Number.isInteger(+b)) return err(M.badQty), null;
    return [+a, +b];
  };
  $("#sv").onclick = () => {
    const v = read();
    if (!v) return;
    if (!has) c.min = v[0];
    if (!has && c.cur !== v[1]) {
      addLog(c, "(category total)", "set", v[1], "Manual update");
      c.cur = v[1];
    }
    persist() ? (calc(), toast("Category saved successfully!")) : err(M.updFail);
  };
  $("#pr").onclick = () => {
    const v = read();
    if (!v) return;
    if (!has) c.min = v[0];
    if (!has) c.cur = v[1];
    persist();
    printHTML("<h1>Stock record: " + esc(c.name) + "</h1><div>Printed " + (new Date()).toLocaleString() + " by " + esc(me) + "</div><table><tr><td><b>Minimum stock</b></td><td>" + v[0] + "</td></tr><tr><td><b>Current stock</b></td><td>" + v[1] + "</td></tr><tr><td><b>Stock Level Summary</b></td><td>" + (has ? catLvl(c) : lvl(v[0], v[1])).t + "</td></tr></table>" + (has ? "<table><tr><th>ID</th><th>Product</th><th>Price</th><th>Stock</th><th>Min</th></tr>" + l.map((p) => "<tr><td>" + esc(p.id) + "</td><td>" + esc(p.name) + "</td><td>" + p.price.toFixed(2) + "</td><td>" + p.qty + "</td><td>" + p.min + "</td></tr>").join("") + "</table>" : ""));
  };
  if ($("#dc")) $("#dc").onclick = () => ask("Delete category", "Delete “" + esc(c.name) + "” and all its products? This cannot be undone.", "Delete", () => {
    cats = cats.filter((x) => x !== c);
    prods = prods.filter((p) => p.cat !== c.id);
    persist() ? (toast("Category deleted"), go("cats")) : err(M.updFail);
  });
}
