import sys, asyncio
from playwright.async_api import async_playwright
# usage: qa.py base_url outdir [sections...]
SECS = ['.hx', '.bd', '.ks', '.hw', '.of', '.en']
async def main():
    base, out = sys.argv[1], sys.argv[2]
    widths = [int(w) for w in (sys.argv[3].split(',') if len(sys.argv) > 3 else ['1440', '390'])]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for w in widths:
            h = 900 if w > 700 else 844
            pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
            errs = []
            pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e)))
            pg.on("console", lambda m: errs.append("CONSOLE " + m.text) if m.type == "error" else None)
            pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 else None)
            await pg.goto(base); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=f"{out}/top-{w}.png")
            H = await pg.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < H:
                y += h * 0.5
                await pg.mouse.wheel(0, h * 0.5); await pg.wait_for_timeout(280)
            await pg.wait_for_timeout(2500)
            # phone: swipe the odd row so every card fires
            if w <= 700:
                await pg.evaluate("document.querySelectorAll('.ks__row').forEach(r=>r.scrollLeft=r.scrollWidth)")
                await pg.wait_for_timeout(2600)
                await pg.evaluate("document.querySelectorAll('.ks__row').forEach(r=>r.scrollLeft=0)")
            ov = await pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")
            await pg.add_style_tag(content='.bar,.sticky{visibility:hidden!important}')
            for s in SECS:
                el = await pg.query_selector(s)
                await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(700)
                await el.screenshot(path=f"{out}/{s[1:]}-{w}.png")
            print(w, "overflow" if ov[0] > ov[1] else "ok", ov, sorted(set(e for e in errs if '/img/cfg/' not in e))[:12])
            await pg.close()
        await b.close()
asyncio.run(main())
