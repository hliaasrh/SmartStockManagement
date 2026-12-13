/**
 * SmartStock - js/products.js
 * Products page: table, search and filters, add / edit / delete, stock in / out with validation.
 */

$("#pq").oninput = $("#pc").onchange = $("#ps").onchange = () => rProds();
// Render the products table with search and filters
function rProds() {
  const pc = $("#pc"), v = pc.value;
  pc.innerHTML = '<option value="">All categories</option>' + cats.map((c) => '<option value="' + c.id + '">' + esc(c.name) + "</option>").join("");
  pc.value = cats.some((c) => c.id === v) ? v : "";
  const q = $("#pq").value.toLowerCase(), s = $("#ps").value;
  const l = prods.filter((p) => (p.name + p.id).toLowerCase().includes(q) && (!pc.value || p.cat === pc.value) && (!s || (s === "ok" ? st(p) === "ok" : s === "low" ? p.qty < p.min : p.qty === 0)));
  $("#ptable").innerHTML = l.length ? "<table><thead><tr><th>ID</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Min</th><th>Status</th><th>Actions</th></tr></thead><tbody>" + l.map((p) => {
    const c = catOf(p.cat);
    return "<tr><td>" + esc(p.id) + "</td><td><b>" + esc(p.name) + "</b></td><td>" + (c ? esc(c.name) : "-") + "</td><td>" + p.price.toFixed(2) + "</td><td>" + p.qty + "</td><td>" + p.min + '</td><td><span class="b ' + st(p) + '">' + stTxt[st(p)] + '</span></td><td><div class="acts"><button class="btn sm" data-mv="' + esc(p.id) + '">Stock</button><button class="btn alt sm" data-ed="' + esc(p.id) + '">Edit</button>' + (isAdmin() ? '<button class="btn danger sm" data-dl="' + esc(p.id) + '">Delete</button>' : "") + "</div></td></tr>";
  }).join("") + "</tbody></table>" : '<div class="empty">No products found.</div>';
  document.querySelectorAll("[data-mv]").forEach((b) => b.onclick = () => moveModal(b.dataset.mv));
  document.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => {
    const p = prods.find((x) => x.id === b.dataset.ed);
    p ? prodModal(p) : err(M.nf);
  });
  document.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => {
    const p = prods.find((x) => x.id === b.dataset.dl);
    if (!p) return err(M.nf);
    ask("Delete product", M.delQ, "Delete", () => {
      prods = prods.filter((x) => x !== p);
      addLog(catOf(p.cat), p.name, "removed", p.qty, "Product deleted");
      persist() ? (toast("Product deleted"), refresh()) : err(M.updFail);
    });
  });
}
$("#addProd").onclick = () => prodModal(null);
// Add / edit product form with validation
function prodModal(p) {
  let n = prods.length + 1, id = p ? p.id : "";
  if (!p) while (prods.some((x) => x.id === "P" + String(n).padStart(3, "0"))) n++;
  if (!p) id = "P" + String(n).padStart(3, "0");
  modal("<h3>" + (p ? "Edit product" : "Add product") + '</h3><div class="two">' + F("Product ID", "fid", id, p ? "readonly" : "") + F("Product name", "fnm", p ? p.name : "", 'maxlength="40"') + '</div><label class="field">Category<select id="fct"><option value="">Select category</option>' + cats.map((c) => '<option value="' + c.id + '"' + (p && p.cat === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") + '</select></label><div class="two">' + F("Price", "fpr", p ? p.price : "", 'type="number" step="0.01" inputmode="decimal"') + F(p ? "Stock quantity" : "Starting stock", "fq", p ? p.qty : "", 'type="number" step="1" inputmode="numeric"') + "</div>" + F("Minimum stock (low stock alert)", "fmn", p ? p.min : "", 'type="number" step="1" inputmode="numeric"') + '<div class="row"><button class="btn" id="fok">' + (p ? "Save changes" : "Add product") + '</button><button class="btn alt" id="fx">Cancel</button></div>');
  $("#fnm").focus();
  $("#fx").onclick = close;
  $("#fok").onclick = () => {
    const id2 = $("#fid").value.trim(), nm = $("#fnm").value.trim(), ct = $("#fct").value, pr = $("#fpr").value.trim(), q = $("#fq").value.trim(), mn = $("#fmn").value.trim();
    if (!id2) return err(M.req);
    if (!nm) return err(M.noName);
    if (!p && prods.some((x) => x.id.toLowerCase() === id2.toLowerCase())) return err(M.idDup);
    if (!ct) return err(M.noCat);
    if (pr === "" || q === "" || mn === "") return err(M.req);
    if (Number(q) < 0 || Number(mn) < 0) return err(M.negStock);
    if (isNaN(+q) || !Number.isInteger(+q) || isNaN(+mn) || !Number.isInteger(+mn)) return err(M.badQty);
    if (isNaN(+pr) || +pr < 0) return err("Please enter a valid price.");
    if (p) {
      const t = prods.find((x) => x.id === p.id);
      if (!t) return err(M.nf);
      const old = t.qty;
      Object.assign(t, { name: nm, cat: ct, price: +pr, qty: +q, min: +mn });
      if (old !== t.qty) addLog(catOf(ct), nm, "set", t.qty, "Edited product");
      if (!persist()) return err(M.updFail);
      toast(M.updated);
    } else {
      prods.push({ id: id2, name: nm, cat: ct, price: +pr, qty: +q, min: +mn });
      if (+q) addLog(catOf(ct), nm, "in", +q, "Starting stock");
      if (!persist()) return err(M.updFail);
      toast(M.added);
    }
    close();
    refresh();
  };
}
// Stock in / stock out form with validation
function moveModal(id, type) {
  const p = prods.find((x) => x.id === id);
  if (!p) return err(M.nf);
  modal("<h3>" + esc(p.name) + "</h3><p>Current stock: " + p.qty + '</p><label class="field">Action<select id="mt"><option value="in">Stock in (received)</option><option value="out">Stock out (sold or removed)</option></select></label>' + F("Quantity", "mq", "", 'type="number" step="1" inputmode="numeric"') + '<label class="field">Reason<select id="mr"><option>Received delivery</option><option>Sold</option><option>Damaged</option><option>Expired</option><option>Returned</option><option>Other</option></select></label><div class="row"><button class="btn" id="mok">Record</button><button class="btn alt" id="mx">Cancel</button></div>');
  $("#mt").value = type || "in";
  $("#mq").focus();
  $("#mx").onclick = close;
  $("#mok").onclick = () => {
    const raw = $("#mq").value.trim(), t = $("#mt").value;
    if (raw === "" || isNaN(+raw) || !Number.isInteger(+raw)) return err(M.badQty);
    const n = +raw;
    if (n <= 0) return err(M.gt0);
    if (t === "out" && n > p.qty) return err(M.insuff);
    const old = p.qty, ol = log.slice();
    p.qty += t === "in" ? n : -n;
    addLog(catOf(p.cat), p.name, t, n, $("#mr").value);
    if (!persist()) {
      p.qty = old;
      log = ol;
      return err(M.updFail);
    }
    close();
    toast(t === "in" ? M.sIn : M.sOut);
    refresh();
  };
}
