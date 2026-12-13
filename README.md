# SmartStock - Stationery Inventory Management System

A browser-based inventory system for a stationery shop (course CSF21803, project area 9).
Plain HTML + CSS + JavaScript. No build step, no framework, no server needed.

## Run it
- **Locally:** double-click `index.html` (any modern browser).
- **Online (free):** upload this whole folder to Netlify Drop (app.netlify.com/drop), Cloudflare Pages, GitHub Pages or Firebase Hosting. You get an HTTPS link that phones can "Add to Home Screen" (needs HTTPS).
- The first staff member to register becomes the **admin** (only the admin can delete products and categories).

## Project structure
```
smartstock/
|-- index.html          Page markup: login, dashboard, products, categories, category details, history
|-- manifest.json       Web-app manifest (name, icons, colours, standalone mode)
|-- sw.js               Service worker (offline cache of the app files)
|-- css/
|   `-- style.css       All styles, in labelled sections (theme, buttons, fields, login, shell, pop-ups, print...)
|-- js/                 Loaded by index.html in THIS order (they share one global scope):
|   |-- config.js       1. Constants: icon paths, colours, messages (M), sample categories/products
|   |-- state.js        2. localStorage wrapper, app state (cats, prods, log, users), persist(), addLog()
|   |-- rules.js        3. Business rules: cstock(), st() status, lvl() Stock Level Summary, isAdmin()
|   |-- utils.js        4. UI helpers: esc(), hash(), toast(), modal(), err(), ask(), printHTML(), F()
|   |-- theme.js        5. Light / dark theme switch (saved in localStorage)
|   |-- auth.js         6. Register / login / logout, password policy, demo / test buttons
|   |-- navigation.js   7. go() shows one view; refresh()
|   |-- dashboard.js    8. Dashboard: cards, Low Stock Alert, donut + bar charts, restock list
|   |-- products.js     9. Products table, search/filters, add/edit/delete, stock in/out
|   |-- categories.js  10. Category cards, Category Details, Stock Level Summary, print record
|   |-- history.js     11. History table and printing
|   |-- pwa.js         12. Install button + service-worker registration
|   `-- app.js         13. Start-up: login decoration, session restore, splash fade-out
|-- images/             background.jpg (background photo), logo.png (logo)
|-- icons/              App icons: 192, 512, maskable 512, apple-touch 180, favicon 32
`-- tests/
    |-- run_tests.py            35 end-to-end test cases (Playwright)
    `-- run_feature_tests.py    25 checks: demo buttons, theme switch, contrast on every page
```

## Data model (saved in the browser's localStorage)
| Key | Content |
|---|---|
| `sm2_cats` | categories: `{id, name, color, icon, min, cur}` |
| `sm2_prods` | products: `{id, name, cat, price, qty, min}` (`cat` = category id) |
| `sm2_log` | history: `{t, u, c, i, type, qty, reason}` (newest first, max 500) |
| `bk_users` | staff: `{ staffId: {h: SHA-256 hash, admin: true/false} }` |
| `bk_me` (sessionStorage) | logged-in Staff ID for the current tab |
| `sm_theme` | `light` or `dark` (theme choice) |

## Key rules (js/rules.js)
- Product status: out if qty = 0; low if qty < min; otherwise in stock.
- Category current stock = sum of its products' quantities; category minimum = sum of its products' minimums. Both are calculated; Category Details shows only the (read-only) minimum for such a category, not the current stock. Only a category with no products uses hand-typed minimum and current stock.
- Category Stock Level Summary: if ANY product is below its own minimum, the category is red ("X units needed to reach the minimum.", X = total shortfall of those products) and the product names are listed. Otherwise: equal -> "Minimum stock reached." (green); above -> "X units above minimum." (green). Never shows a negative number. (rules.js: `cmin`, `lowProds`, `catLvl`, `lvl`)

## Testing / demo account
- On the **Login** page, **Test Account** fills Staff ID `106566` and password `AaBb!23AaBb!23`. It never logs in by itself: review the details, then click **Login**.
- On the **Register** page, **Fill Test Details** fills the same Staff ID `106566` and password `AaBb!23AaBb!23` (nothing random). Review or edit, then click **Register**. If that Staff ID is already registered, you will see "Staff ID already exists.": use Login > Test Account instead.
- The demo account is created only the first time it is needed (never twice) and is **not an admin**. It does not count as the first account, so your first real account is still the admin.
- Before real use, set `DEMO.enabled = false` in `js/config.js` to hide the button.

## Light / dark theme
- The sun / moon switch is at the top-right of the login page and in the sidebar (floating at the bottom-right on phones and tablets).
- Dark is the default. The choice is saved in localStorage (`sm_theme`) and does not follow the device setting.
- All colours are CSS variables in `css/style.css` (`:root` = light, `:root[data-theme=dark]` = dark). Change colours there.

## Test it
```
pip install playwright
playwright install chromium
python3 tests/run_tests.py
python3 tests/run_feature_tests.py
```
Prints each case as `id || description || input || expected || actual`.

## Change something
- Messages and sample data: `js/config.js`
- Colours and theme: variables at the top of `css/style.css`
- After editing any file, bump the `CACHE` name in `sw.js` (e.g. `smartstock-v8`) so installed apps refresh.

## Known limits
Data is stored per device (no shared database); login is checked in the browser, so it is not secure enough for production. See Section 7 of the project report.
