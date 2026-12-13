/**
 * SmartStock - js/rules.js
 * Business rules: category stock total, product status, Stock Level Summary, admin check, category lookup.
 */

// Current stock of a category = sum of its products (manual value if it has none)
const cstock = (c) => {
  const l = prods.filter((p) => p.cat === c.id);
  return l.length ? l.reduce((s, p) => s + p.qty, 0) : c.cur;
};
// Product status: 'out' if qty is 0, 'low' if below minimum, else 'ok'
const st = (p) => p.qty === 0 ? "out" : p.qty < p.min ? "low" : "ok";
// Display text for each status
const stTxt = { ok: "In stock", low: "Low stock", out: "Out of stock" };
// Stock Level Summary: compares current stock with minimum, never returns a negative number
const lvl = (m, c) => {
  const d = c - m;
  return d < 0 ? { k: "low", t: -d + (d === -1 ? " unit" : " units") + " needed to reach the minimum." } : d === 0 ? { k: "ok", t: "Minimum stock reached." } : { k: "ok", t: d + (d === 1 ? " unit" : " units") + " above minimum." };
};
// Minimum stock of a category = sum of its products' minimums (the typed value only when it has no products)
const cmin = (c) => {
  const l = prods.filter((p) => p.cat === c.id);
  return l.length ? l.reduce((s, p) => s + p.min, 0) : c.min;
};
// Products of a category that are below their own minimum
const lowProds = (c) => prods.filter((p) => p.cat === c.id && p.qty < p.min);
// Stock Level Summary of a category. If ANY product is below its own minimum the whole category is red,
// so a high total can never hide one product that needs restocking. Otherwise totals are compared (see lvl).
const catLvl = (c) => {
  const low = lowProds(c);
  if (low.length) {
    const need = low.reduce((s, p) => s + (p.min - p.qty), 0);
    return { k: "low", t: need + (need === 1 ? " unit" : " units") + " needed to reach the minimum.", need, low };
  }
  const r = lvl(cmin(c), cstock(c));
  return { k: r.k, t: r.t, need: r.k === "low" ? cmin(c) - cstock(c) : 0, low };
};
// True if the logged-in staff member is the admin
const isAdmin = () => users[me] && users[me].admin;
// Find a category by id
const catOf = (id) => cats.find((c) => c.id === id);
