/**
 * SmartStock - js/auth.js
 * Staff registration and login: password policy, live checklist, error messages, logout confirmation.
 */

// Show a message in the login/register message box
function amsg(m, ok) {
  $("#authMsg").innerHTML = m ? '<div class="errbox' + (ok ? " ok" : "") + '">' + ic(ok ? "check" : "warn") + "<span>" + esc(m) + "</span></div>" : "";
}
// Return a list of unmet password rules
function pwErrors(p) {
  const e = [];
  if (p.length < 8) e.push(M.p8);
  if (!/[A-Z]/.test(p)) e.push(M.pU);
  if (!/[a-z]/.test(p)) e.push(M.pL);
  if (!/[0-9]/.test(p)) e.push(M.pN);
  if (!/[!@#$]/.test(p)) e.push(M.pS);
  return e;
}
// Tick the live password checklist
function reqs() {
  const p = $("#p").value, t = { 8: p.length >= 8, U: /[A-Z]/.test(p), L: /[a-z]/.test(p), N: /[0-9]/.test(p), S: /[!@#$]/.test(p) };
  document.querySelectorAll("#reqs li").forEach((l) => l.classList.toggle("ok", t[l.dataset.r]));
}
$("#p").oninput = reqs;
// Switch between login and register
function setMode(m) {
  mode = m;
  const r = m === "register";
  $("#authTitle").textContent = r ? "Staff register" : "Staff login";
  $("#authSub").textContent = r ? "Create your SmartStock staff account." : "Welcome back. Sign in to manage your store.";
  $("#authBtn").textContent = r ? "Register" : "Login";
  $("#authAsk").textContent = r ? "Already registered?" : "New staff?";
  $("#authSwitch").textContent = r ? "Login" : "Register";
  $("#regOnly").classList.toggle("hide", !r);
  $("#p").autocomplete = r ? "new-password" : "current-password";
  $("#p").type = "password";
  $("#p2").type = "password";
  amsg("");
  reqs();
  updateDemoBox();
}
$("#authSwitch").onclick = () => setMode(mode === "login" ? "register" : "login");
$("#eye").onclick = () => {
  const t = $("#p").type === "password" ? "text" : "password";
  $("#p").type = t;
  $("#p2").type = t;
};
$("#authBtn").onclick = async () => {
  const id = $("#u").value.trim().toLowerCase(), p = $("#p").value;
  if (mode === "register") {
    const c = $("#p2").value;
    if (!id || !p || !c) return amsg(M.req);
    if (users[id]) return amsg(M.exists);
    const pe = pwErrors(p);
    if (pe.length) {
      modal("<h3>Password requirements not met</h3><ul>" + pe.map((x) => "<li>" + x + "</li>").join("") + '</ul><button class="btn" id="ok">OK</button>', "err");
      $("#ok").onclick = close;
      return amsg(pe[0]);
    }
    if (p !== c) return amsg(M.mismatch);
    users[id] = { h: await hash(p), admin: !realUserIds().length };
    store.set("bk_users", users);
    setMode("login");
    $("#u").value = id;
    $("#p").value = "";
    $("#p2").value = "";
    amsg(M.created, true);
    return;
  }
  if (!id) return amsg(M.noId);
  if (!p) return amsg(M.noPw);
  const rec = users[id], h = await hash(p);
  if (!rec || (typeof rec === "string" ? rec : rec.h) !== h) {
    fails++;
    return amsg(fails >= 3 ? M.invalid : M.wrong);
  }
  if (typeof rec === "string") users[id] = { h: rec, admin: realUserIds()[0] === id };
  fails = 0;
  store.set("bk_users", users);
  me = id;
  try {
    sessionStorage.setItem("bk_me", id);
  } catch (e) {
  }
  enter();
};
["u", "p", "p2"].forEach((i) => $("#" + i).addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("#authBtn").click();
}));
$("#logout").onclick = () => ask("Log out", M.outQ, "Log out", () => {
  me = null;
  try {
    sessionStorage.removeItem("bk_me");
  } catch (e) {
  }
  $("#p").value = "";
  $("#auth").classList.remove("hide");
  $("#app").classList.add("hide");
}, true);
// Open the app after a successful login
function enter() {
  $("#p").type = "password";
  $("#p2").type = "password";
  $("#who").textContent = me + (isAdmin() ? " (admin)" : "");
  $("#auth").classList.add("hide");
  $("#app").classList.remove("hide");
  amsg("");
  go("dash");
}

// ===== Testing / demo helpers (js/config.js > DEMO) =====
// Staff IDs of real accounts (the demo account is ignored, so the first real account is still the admin).
function realUserIds() {
  return Object.keys(users).filter((k) => !(users[k] && users[k].demo));
}
// Create the demo account once, only if it does not exist yet. It is never an admin.
async function ensureDemoAccount() {
  const h = await hash(DEMO.password);
  if (users[DEMO.id]) {
    // already exists: keep it (a real account is never overwritten); refresh the hash only if it is the demo account
    if (users[DEMO.id].demo && users[DEMO.id].h !== h) {
      users[DEMO.id].h = h;
      return store.set("bk_users", users);
    }
    return true;
  }
  users[DEMO.id] = { h: h, admin: false, demo: true };
  return store.set("bk_users", users);
}
// Label of the demo button follows the login / register mode
function updateDemoBox() {
  $("#demoBox").classList.toggle("hide", !DEMO.enabled);
  const r = mode === "register";
  $("#demoBtn").textContent = r ? "Fill Test Details" : "Test Account";
}
$("#demoBtn").onclick = async () => {
  if (!DEMO.enabled) return;
  if (mode === "register") {
    $("#u").value = DEMO.id;
    $("#p").value = DEMO.password;
    $("#p2").value = DEMO.password;
    $("#p").type = "text";
    $("#p2").type = "text";
    reqs();
    amsg("");
    toast(users[DEMO.id] ? M.demoExists : M.demoReg);
  } else {
    if (!(await ensureDemoAccount())) return err(M.updFail);
    $("#u").value = DEMO.id;
    $("#p").value = DEMO.password;
    $("#p").type = "text";
    amsg("");
    toast(M.demoLogin);
  }
};
updateDemoBox();
