import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for w,h in [(1440,900),(390,844)]:
      pg=await b.new_page(viewport={"width":w,"height":h})
      errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      await pg.goto("http://localhost:8765/"); await pg.wait_for_timeout(1500)
      top=await pg.evaluate("document.querySelector('.bd').offsetTop")
      await pg.evaluate(f"window.scrollTo(0,{top + (520 if w>700 else 700)})"); await pg.wait_for_timeout(1200)
      for sel in ['[data-v="galley"]','[data-v="slab"]','[data-v="sage"]']:
        await pg.click(sel); await pg.wait_for_timeout(450)
      await pg.screenshot(path=f"shots/bd-click-{w}.png")
      info=await pg.evaluate("[document.querySelector('.bd__img.is-on').getAttribute('src'),document.querySelector('.bd__spec').textContent,document.querySelector('.bd__send').href]")
      print(w,info,errs)
      # ending
      await pg.evaluate("document.querySelector('.en').scrollIntoView()"); await pg.wait_for_timeout(2400)
      await pg.screenshot(path=f"shots/en-view-{w}.png")
    await b.close()
asyncio.run(main())
