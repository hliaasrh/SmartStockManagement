/**
 * SmartStock - js/state.js
 * Application state and persistence: localStorage wrapper, categories / products / history / staff accounts, save and log helpers.
 */

const $ = (s) => document.querySelector(s);
// localStorage wrapper; never throws, set() returns true/false
const store = { get(k, d) {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return d;
  }
}, set(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (e) {
    return false;
  }
} };
// Application state: categories, products, history log, staff accounts, current user, current view, failed-login counter, form mode
let cats = store.get("sm2_cats", null) || SC, prods = store.get("sm2_prods", null) || SP, log = store.get("sm2_log", []), users = store.get("bk_users", {}), me = null, view = "dash", curCat = null, fails = 0, mode = "login";
// Save categories, products and log; returns false if saving failed
const persist = () => {
  // keep each category's saved minimum equal to the sum of its products' minimums
  cats.forEach((c) => {
    if (prods.some((p) => p.cat === c.id)) c.min = cmin(c);
  });
  return store.set("sm2_cats", cats) && store.set("sm2_prods", prods) && store.set("sm2_log", log);
};
// Add an entry to the stock history (newest first, max 500)
function addLog(c, item, type, qty, reason) {
  log.unshift({ t: (new Date()).toLocaleString(), u: me, c: c ? c.name : "-", i: item, type, qty, reason });
  log = log.slice(0, 500);
}
