"""SmartStock end-to-end tests (35 cases from Section 6 of the report).
Run:  pip install playwright && playwright install chromium && python3 tests/run_tests.py
Each line prints: id || description || input || expected || actual. Compare expected and actual.
"""
import asyncio,json
from playwright.async_api import async_playwright
from pathlib import Path
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()   # opens ../index.html
R=[]
def rec(i,desc,inp,exp,act):R.append((i,desc,inp,exp,act))
async def modal_txt(pg):
    t=await pg.inner_text('.box');return t.replace('\n',' | ')
async def amsg(pg):
    return (await pg.inner_text('#authMsg')).strip()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1200,'height':800})
        await pg.goto(URL);await pg.wait_for_timeout(1300)
        await pg.click('#authSwitch')
        async def reg(u,a,c):
            await pg.fill('#u',u);await pg.fill('#p',a);await pg.fill('#p2',c);await pg.click('#authBtn');await pg.wait_for_timeout(250)
        await reg('owner','abc','abc');pw=await modal_txt(pg);await pg.click('#ok')
        rec('R1','Register, weak password','ID owner, password abc','Popup lists unmet password rules',pw)
        await reg('owner','Stock#2026','Stock#2027');rec('R2','Register, mismatch','Passwords differ','Passwords do not match.',await amsg(pg))
        await reg('','','');rec('R3','Register, empty fields','All blank','Please fill in all required fields.',await amsg(pg))
        await reg('owner','Stock#2026','Stock#2026');rec('R4','Register valid','owner / Stock#2026','Account successfully created.',await amsg(pg))
        await pg.click('#authSwitch');await reg('owner','Stock#2026','Stock#2026');rec('R5','Register duplicate ID','owner again','Staff ID already exists.',await amsg(pg))
        await pg.click('#authSwitch') if await pg.is_visible('#regOnly')==False else None
        if await pg.is_visible('#regOnly'): await pg.click('#authSwitch')
        async def login(u,a):
            await pg.fill('#u',u);await pg.fill('#p',a);await pg.click('#authBtn');await pg.wait_for_timeout(250)
        await login('','x');rec('L1','Login, empty ID','blank ID','Please enter your Staff ID.',await amsg(pg))
        await login('owner','');rec('L2','Login, empty password','blank password','Please enter your password.',await amsg(pg))
        await login('owner','Wrong#123');rec('L3','Login, wrong password (attempt 1)','owner / Wrong#123','Staff ID or password is incorrect.',await amsg(pg))
        await login('owner','Wrong#123');await login('owner','Wrong#123');rec('L4','Login, wrong password (attempt 3)','3rd failed try','Invalid login credentials. Please try again.',await amsg(pg))
        await login('owner','Stock#2026');await pg.wait_for_timeout(500)
        rec('L5','Login valid','owner / Stock#2026','Dashboard opens',('Dashboard visible: '+str(await pg.is_visible('#v-dash'))+'; sidebar shows: '+(await pg.inner_text('#who'))))
        # summary
        await pg.click('[data-v="cats"]');await pg.click('#addCat');await pg.fill('#nn','Summary test');await pg.click('#nok');await pg.wait_for_timeout(300);await pg.click('[data-v="cats"]');await pg.click('.cat:has-text("Summary test")');await pg.wait_for_timeout(250);await pg.fill('#cur','134')
        cur=await pg.input_value('#cur')
        for m,exp in [('160','26 units needed to reach the minimum.'),('134','Minimum stock reached.'),('60','74 units above minimum.'),('133','1 unit above minimum.')]:
            await pg.fill('#min',m);t=(await pg.inner_text('#tot')).strip();cls=await pg.get_attribute('#lvl','class')
            rec('S'+m,'Stock Level Summary','Minimum '+m+', current '+cur,exp,t+' ('+('red' if 'low' in cls else 'green')+')')
        await pg.fill('#min','-5');rec('S-5','Stock Level Summary, negative','Minimum -5','No number shown',(await pg.inner_text('#tot')).strip())
        await pg.click('#sv');rec('S-5b','Save category with negative minimum','Minimum -5, Save','Stock quantity cannot be negative.',(await pg.inner_text('.box p')).strip());await pg.click('#ok')
        # products
        await pg.click('[data-v="prods"]');rows0=await pg.locator('#ptable tbody tr').count()
        async def addp(id_,nm,ct,pr,q,mn):
            await pg.click('#addProd');await pg.fill('#fid',id_);await pg.fill('#fnm',nm)
            if ct:await pg.select_option('#fct',ct)
            await pg.fill('#fpr',pr);await pg.fill('#fq',q);await pg.fill('#fmn',mn);await pg.click('#fok');await pg.wait_for_timeout(250)
        async def errtxt():
            t=(await pg.inner_text('.box p')).strip();await pg.click('#ok');return t
        await addp('P009','Marker Pen','writing','1.5','30','10');toast=(await pg.locator('.toast span').last.inner_text()).strip();rows1=await pg.locator('#ptable tbody tr').count()
        rec('P1','Add product valid','P009, Marker Pen, Writing Tools, 1.50, 30, min 10','Product added successfully!','"'+toast+'"; rows '+str(rows0)+' to '+str(rows1))
        await addp('P001','Dup','writing','1','5','1');rec('P2','Add product, duplicate ID','P001','Product ID already exists.',await errtxt())
        await addp('P010','   ','writing','1','5','1');rec('P3','Add product, empty name','Name blank','Product name cannot be empty.',await errtxt())
        await addp('P010','Pencil','','1','5','1');rec('P4','Add product, no category','Category not selected','Please select a product category.',await errtxt())
        await addp('P010','Pencil','writing','1','-5','1');rec('P5','Add product, negative stock','Stock -5','Stock quantity cannot be negative.',await errtxt())
        # stock moves
        async def mv(id_,t,q):
            await pg.click(f'[data-mv="{id_}"]');await pg.select_option('#mt',t);await pg.fill('#mq',q);await pg.click('#mok');await pg.wait_for_timeout(250)
        await mv('P008','out','5');rec('M1','Stock out more than available','Stapler has 0, remove 5','Insufficient stock.',await errtxt())
        await mv('P002','in','0');rec('M2','Stock in, zero','Quantity 0','Stock quantity must be greater than zero.',await errtxt())
        await mv('P002','in','');rec('M3','Stock in, blank','Quantity blank','Please enter a valid quantity.',await errtxt())
        await mv('P002','in','10');t1=(await pg.locator('.toast span').last.inner_text()).strip();q=await pg.eval_on_selector('#ptable tbody tr:nth-child(2)','r=>r.children[4].innerText+" ("+r.children[6].innerText+")"')
        rec('M4','Stock in valid','Gel Pen Set +10 (was 14)','Stock added successfully!; stock 24','"'+t1+'"; stock '+q)
        await mv('P002','out','4');t2=(await pg.locator('.toast span').last.inner_text()).strip();q=await pg.eval_on_selector('#ptable tbody tr:nth-child(2)','r=>r.children[4].innerText')
        rec('M5','Stock out valid','Gel Pen Set -4 (was 24)','Stock removed successfully!; stock 20','"'+t2+'"; stock '+q)
        # filter
        await pg.select_option('#ps','ok');n=await pg.locator('#ptable tbody tr').count();await pg.select_option('#ps','');
        rec('F1','Filter In stock','Status filter = In stock','Only in-stock products listed','Rows listed: '+str(n))
        await pg.fill('#pq','pen');n=await pg.locator('#ptable tbody tr').count();names=await pg.eval_on_selector_all('#ptable tbody tr','r=>r.map(x=>x.children[1].innerText)');await pg.fill('#pq','')
        rec('F2','Search','Search "pen"','Matching products only',str(n)+' rows: '+', '.join(names))
        # delete
        await pg.click('[data-dl="P009"]');c=(await pg.inner_text('.box p')).strip();await pg.click('#cn');still=await pg.locator('[data-dl="P009"]').count()
        await pg.click('[data-dl="P009"]');await pg.click('#cy');await pg.wait_for_timeout(250);gone=await pg.locator('[data-dl="P009"]').count()
        rec('D1','Delete product with confirmation','Delete P009: Cancel, then Delete','Asks first; Cancel keeps it; Delete removes it','"'+c+'" Cancel -> rows kept: '+str(still)+'; Delete -> rows left: '+str(gone))
        # history
        await pg.click('[data-v="hist"]');h=await pg.locator('#htable tbody tr').count();rec('H1','History log','View History after stock changes','Each change recorded',str(h)+' log rows')
        # persistence
        await pg.reload();await pg.wait_for_timeout(1500);vis=await pg.is_visible('#app');await pg.click('[data-v="prods"]');n=await pg.locator('#ptable tbody tr').count()
        rec('X1','Data persists after reload','Reload the page','Session and data retained','App visible: '+str(vis)+'; products listed: '+str(n))
        # logout
        await pg.click('#logout');c=(await pg.inner_text('.box p')).strip();await pg.click('#cy');await pg.wait_for_timeout(300)
        rec('O1','Logout confirmation','Click Logout, confirm','Asks first, then returns to login','"'+c+'" Login visible: '+str(await pg.is_visible('#auth')))
        # responsive
        for w in [1280,768,390]:
            await pg.set_viewport_size({'width':w,'height':800});await pg.fill('#u','owner');await pg.fill('#p','Stock#2026');await pg.click('#authBtn');await pg.wait_for_timeout(500)
            sw=await pg.evaluate('document.documentElement.scrollWidth');rec('V'+str(w),'Responsive layout',str(w)+'px wide','No horizontal page scroll','scrollWidth '+str(sw)+' (<= '+str(w)+': '+str(sw<=w)+')')
            await pg.click('#logout');await pg.click('#cy');await pg.wait_for_timeout(300)
        await b.close()
    for r in R:print(' || '.join(r))
asyncio.run(main())
