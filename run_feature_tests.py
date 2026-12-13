"""SmartStock feature tests: demo / test buttons and light-dark theme switch.
Run:  python3 tests/run_feature_tests.py     (needs: pip install playwright && playwright install chromium)
Prints PASS / FAIL lines, then a contrast scan of every page in both themes."""
import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
OUT = Path('/tmp')
R = []
def check(name, ok, info=''):
    R.append(ok); print(('PASS' if ok else 'FAIL'), '-', name, ('| ' + str(info)) if info != '' else '')

SCAN = """() => {
  const cv = document.createElement('canvas').getContext('2d');
  const rgba = v => { cv.fillStyle = '#000'; cv.fillStyle = v; const s = cv.fillStyle;
    if (s[0] === '#') return [parseInt(s.slice(1,3),16), parseInt(s.slice(3,5),16), parseInt(s.slice(5,7),16), 1];
    const m = s.match(/[\\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
  const lum = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const out = [];
  document.querySelectorAll('body *').forEach(el => {
    if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!own) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
    let bg = null, skip = false;
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.backgroundImage !== 'none') { skip = true; break; }
      const c = rgba(s.backgroundColor); if (c[3] >= .5) { bg = c; break; }
    }
    if (skip || !bg) return;
    const fg = rgba(cs.color), L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (ratio < 3) out.push(el.tagName.toLowerCase() + '.' + el.className + ' "' + el.textContent.trim().slice(0, 30) + '" ' + ratio.toFixed(2));
  });
  return out;
}"""

async def fresh(b, scheme='light', w=1200, h=800):
    c = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=scheme)
    p = await c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    await p.goto(URL); await p.wait_for_timeout(1300); return c, p, errs

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        # ---- THEME: default is dark whatever the device setting is
        for scheme in ['light', 'dark']:
            c, p, errs = await fresh(b, scheme)
            th = await p.get_attribute('html', 'data-theme'); ls = await p.evaluate("localStorage.getItem('sm_theme')")
            check(f'Default theme is dark when device is set to {scheme}', th == 'dark' and ls is None, f'data-theme={th}')
            if scheme == 'light':
                await p.click('.floating [data-theme-set="light"]'); await p.wait_for_timeout(200)
                th = await p.get_attribute('html', 'data-theme'); bg = await p.evaluate("getComputedStyle(document.body).backgroundColor")
                check('Light button switches instantly (no reload)', th == 'light' and bg == 'rgb(246, 241, 234)', bg)
                check('Choice saved in localStorage', await p.evaluate("localStorage.getItem('sm_theme')") == 'light')
                await p.reload(); await p.wait_for_timeout(800)
                check('Light theme kept after reload', await p.get_attribute('html', 'data-theme') == 'light')
                await p.click('.floating [data-theme-set="dark"]'); await p.wait_for_timeout(200)
                bg = await p.evaluate("getComputedStyle(document.body).backgroundColor")
                check('Dark button switches back instantly', await p.get_attribute('html', 'data-theme') == 'dark' and bg == 'rgb(18, 24, 19)', bg)
                pressed = await p.eval_on_selector_all('.floating [data-theme-set]', 'bs=>bs.map(b=>b.getAttribute("aria-pressed"))')
                check('Active button is marked (light=false, dark=true)', pressed == ['false', 'true'], pressed)
            await c.close()
        # ---- DEMO LOGIN
        c, p, errs = await fresh(b)
        lab = await p.inner_text('#demoBtn'); tag = await p.inner_text('.demo-tag')
        check('Login page has labelled demo button', lab == 'Test Account' and 'demo' in tag.lower(), f'{lab} / {tag}')
        for _ in range(3): await p.click('#demoBtn')
        u = await p.input_value('#u'); pw_ = await p.input_value('#p')
        users = await p.evaluate("JSON.parse(localStorage.getItem('bk_users')||'{}')")
        check('Test Account fills Staff ID and password', u == '106566' and pw_ == 'AaBb!23AaBb!23', f'{u} / {pw_}')
        check('Does not log in automatically', await p.is_hidden('#app') and await p.is_visible('#auth'))
        check('Demo account created once, not admin (3 clicks -> 1 account)', list(users) == ['106566'] and users['106566']['admin'] is False, list(users))
        await p.click('#authBtn'); await p.wait_for_timeout(600)
        check('Login works with filled demo credentials', await p.is_visible('#app'), await p.inner_text('#who'))
        await p.click('#logout'); await p.click('#cy'); await p.wait_for_timeout(300)
        # ---- DEMO REGISTER (fresh browser, fixed details, nothing random)
        await c.close(); c, p, errs = await fresh(b)
        await p.click('#authSwitch')
        lab = await p.inner_text('#demoBtn'); check('Register page button reads Fill Test Details', lab == 'Fill Test Details', lab)
        for i in range(2):
            await p.click('#demoBtn')
            vals = [await p.input_value('#u'), await p.input_value('#p'), await p.input_value('#p2')]
            check(f'Fill Test Details gives the same fixed details (click {i+1})', vals == ['106566', 'AaBb!23AaBb!23', 'AaBb!23AaBb!23'], vals)
        ticks = await p.eval_on_selector_all('#reqs li', 'ls=>ls.every(l=>l.classList.contains("ok"))')
        check('Password checklist ticks for the test password', ticks)
        check('Not registered until the button is clicked', '106566' not in json.dumps(await p.evaluate("JSON.parse(localStorage.getItem('bk_users')||'{}')")))
        await p.click('#authBtn'); await p.wait_for_timeout(400)
        check('Register succeeds with the test details', 'Account successfully created.' in await p.inner_text('#authMsg'))
        await p.fill('#p', 'AaBb!23AaBb!23'); await p.click('#authBtn'); await p.wait_for_timeout(600)
        who = await p.inner_text('#who'); check('Can log in with the registered test details', who.startswith('106566'), who)
        await p.click('#logout'); await p.click('#cy'); await p.wait_for_timeout(300)
        await p.click('#authSwitch'); await p.click('#demoBtn'); await p.wait_for_timeout(150)
        toast = await p.locator('.toast span').last.inner_text()
        check('If already registered, a clear hint is shown', 'already registered' in toast, toast)
        await p.click('#authBtn'); await p.wait_for_timeout(300)
        check('Registering the same ID again is refused', 'Staff ID already exists.' in await p.inner_text('#authMsg'))
        # demo account does not take the admin place of the first real account
        await c.close(); c, p, errs = await fresh(b)
        await p.click('#demoBtn'); await p.click('#authSwitch')
        for sel, v in [('#u', 'owner'), ('#p', 'Stock#2026'), ('#p2', 'Stock#2026')]: await p.fill(sel, v)
        await p.click('#authBtn'); await p.wait_for_timeout(400); await p.fill('#p', 'Stock#2026'); await p.click('#authBtn'); await p.wait_for_timeout(600)
        who = await p.inner_text('#who'); check('First real account is still the admin (demo does not count)', '(admin)' in who, who)
        check('No page errors', not errs, errs); await c.close()
        # ---- CATEGORY MINIMUM IS SYNCED WITH PRODUCT MINIMUMS
        await c.close(); c, p, errs = await fresh(b)
        await p.click('#authSwitch'); await p.click('#demoBtn'); await p.click('#authBtn'); await p.wait_for_timeout(400)
        await p.fill('#p', 'AaBb!23AaBb!23'); await p.click('#authBtn'); await p.wait_for_timeout(700)
        async def open_cat(name):
            await p.click('[data-v="cats"]'); await p.click(f'.cat:has-text("{name}")'); await p.wait_for_timeout(250)
        async def summary(): return (await p.inner_text('#tot')).strip(), await p.get_attribute('#lvl', 'class'), (await p.inner_text('#tn')).strip()
        await open_cat('Books')
        mn = await p.input_value('#min'); ro = await p.eval_on_selector('#min', 'e=>e.readOnly')
        check('Category minimum = sum of product minimums (25 + 10), read-only', mn == '35' and ro, f'min={mn} readonly={ro}')
        shown = await p.locator('#v-cat label:has-text("Current stock")').count(); panel = await p.inner_text('#v-cat .panelc')
        check('Current stock (sum of products) is not displayed for a category with products', shown == 0 and 'Current stock' not in panel, f'labels={shown}')
        t, cls, sub = await summary()
        check('One product below its minimum makes the category red', 'low' in cls and t == '2 units needed to reach the minimum.', f'{t} | {sub}')
        check('Summary names the product that is below minimum', 'Hardcover Diary (8 of 10)' in sub, sub)
        await p.click('[data-v="cats"]'); badge = await p.inner_text('.cat:has-text("Books") .b')
        check('Category card agrees (Restock 2)', badge == 'Restock 2', badge)
        await p.click('[data-v="prods"]'); await p.click('[data-mv="P004"]'); await p.select_option('#mt', 'in'); await p.fill('#mq', '2'); await p.click('#mok'); await p.wait_for_timeout(300)
        await open_cat('Books'); t, cls, sub = await summary()
        check('After restocking the product, category turns green', 'ok' in cls and t == '35 units above minimum.', f'{t}')
        await p.click('[data-v="prods"]'); await p.click('[data-ed="P003"]'); await p.fill('#fmn', '70'); await p.click('#fok'); await p.wait_for_timeout(300)
        await open_cat('Books'); mn = await p.input_value('#min'); t, cls, sub = await summary()
        check('Changing a product minimum changes the category minimum and status', mn == '80' and 'low' in cls and t == '10 units needed to reach the minimum.', f'min={mn} {t}')
        await p.click('[data-v="cats"]'); await p.click('#addCat'); await p.fill('#nn', 'Empty cat'); await p.click('#nok'); await p.wait_for_timeout(300)
        await p.click('.cat:has-text("Empty cat")'); await p.wait_for_timeout(250)
        check('Category without products still shows its Current stock box', await p.locator('#v-cat label:has-text("Current stock")').count() == 1)
        ro = await p.eval_on_selector('#min', 'e=>e.readOnly'); await p.fill('#min', '5'); t, cls, sub = await summary()
        check('Category without products: minimum can still be typed', not ro and t == '5 units needed to reach the minimum.', f'{t}')
        check('No page errors (sync tests)', not errs, errs); await c.close()
        # ---- THEME on every page + contrast scan
        scan_report = {}
        for theme in ['dark', 'light']:
            c, p, errs = await fresh(b, 'dark' if theme == 'light' else 'light')
            await p.click(f'.floating [data-theme-set="{theme}"]')
            async def snap(name, scan=True):
                await p.wait_for_timeout(250); await p.screenshot(path=str(OUT / f'th_{theme}_{name}.png'))
                if scan: scan_report[f'{theme}/{name}'] = await p.evaluate(SCAN)
            await snap('login')
            await p.click('#authSwitch'); await p.click('#demoBtn'); await snap('register')
            await p.click('#authBtn'); await p.wait_for_timeout(400); await p.fill('#p', 'AaBb!23AaBb!23'); await p.click('#authBtn'); await p.wait_for_timeout(800)
            check(f'[{theme}] theme kept after login', await p.get_attribute('html', 'data-theme') == theme)
            await snap('dashboard')
            await p.click('[data-v="prods"]'); await snap('products')
            await p.click('#addProd'); await snap('modal-add-product'); await p.click('#fx')
            await p.click('[data-mv="P002"]'); await snap('modal-stock'); await p.click('#mx')
            await p.click('[data-mv="P008"]'); await p.select_option('#mt', 'out'); await p.fill('#mq', '5'); await p.click('#mok'); await snap('modal-error'); await p.click('#ok')
            await p.click('[data-dl="P002"]'); await snap('modal-confirm'); await p.click('#cn')
            await p.click('[data-v="cats"]'); await snap('categories')
            await p.click('.cat >> nth=0'); await snap('category-details')
            await p.click('[data-v="hist"]'); await snap('history')
            await p.set_viewport_size({'width': 390, 'height': 800}); await p.click('[data-v="dash"]'); await snap('mobile-dashboard')
            await p.click('#logout'); await p.click('#cy'); await snap('mobile-login')
            check(f'[{theme}] no page errors on any page', not errs, errs); await c.close()
        await b.close()
    print('\n--- Contrast scan (text/background ratio below 3:1) ---')
    bad = {k: v for k, v in scan_report.items() if v}
    print('pages scanned:', len(scan_report), '| pages with low-contrast text:', len(bad))
    for k, v in bad.items(): print(' ', k, v[:6])
    print(f'\n{sum(R)}/{len(R)} checks passed')
asyncio.run(main())
