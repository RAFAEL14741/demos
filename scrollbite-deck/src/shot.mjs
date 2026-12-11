import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({args: [...chromium.args,'--allow-file-access-from-files'], executablePath: await chromium.executablePath(), headless: true});
for (const f of process.argv.slice(2)) {
  const p = await b.newPage(); await p.setViewport({width:1920,height:1080});
  await p.goto('file://'+f,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,300));
  await p.screenshot({path:f.replace('.html','.png')}); await p.close(); console.log('shot',f);
}
await b.close();
