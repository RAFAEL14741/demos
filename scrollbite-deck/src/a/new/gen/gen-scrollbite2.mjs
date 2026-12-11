// ScrollBite deck photos batch 2 (Dec 11 2026, 22 shots from SHOTS.md), clone of fma-hero2-21.mjs: Nano Banana 2.1, count 2, 2K download per tile. argv: [keys comma list|all] [prompts.json]
import fs from 'fs'; import path from 'path';
import { connect, openProject, setSettings, send, lab, sleep, OUT } from './lib.mjs';
const LOGF = path.join(OUT, 'scrollbite2-run.log');
const L = (...a) => fs.appendFileSync(LOGF, new Date().toISOString().slice(11, 19) + ' ' + a.join(' ') + '\n');
const jobs = JSON.parse(fs.readFileSync(path.join(process.cwd(), process.argv[3] || 'scrollbite2-prompts.json'), 'utf8'));
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null;
const DIR = path.join(OUT, 'scrollbite2'); fs.mkdirSync(DIR, { recursive: true });
const tiles = p => p.evaluate(() => [...document.querySelectorAll('img')].map(i => i.getAttribute('src') || '')
  .filter(s => s.includes('/asb/') || s.includes('flow-content.google/image/')));
async function dl(p, size = '2K') {
  const b = p.context().browser();
  const cdp = await b.newBrowserCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DIR, eventsEnabled: true });
  const done = new Promise(res => { const n = {};
    cdp.on('Browser.downloadWillBegin', e => { n[e.guid] = e.suggestedFilename; });
    cdp.on('Browser.downloadProgress', e => { if (e.state === 'completed') res(n[e.guid]); if (e.state === 'canceled') res(null); }); });
  await lab(p, 'Download media').click(); await sleep(1000);
  await p.getByRole('menuitem', { name: new RegExp(size) }).first().click();
  const name = await Promise.race([done, sleep(120000).then(() => null)]);
  await cdp.detach().catch(() => {});
  return name;
}
const p = await connect();
let proj = null;
for (const j of jobs) {
  if (only && !only.includes(j.key)) continue;
  if (fs.existsSync(path.join(process.cwd(), 'STOP-scrollbite2'))) { L('STOP'); break; }
  try {
    if (p.url().includes('/edit/')) { await lab(p, 'Back button to go to previous page').click(); await sleep(2000); }
    if (!/\/project\//.test(p.url())) proj = await openProject(proj); await setSettings({ aspect: j.aspect, count: 2, model: '2.1' });
    const before = new Set(await tiles(p));
    await send(p, j.prompt); L('sent', j.key);
    let fresh = [], t0 = Date.now();
    while (Date.now() - t0 < 180000) {
      await sleep(3000);
      fresh = (await tiles(p)).filter(s => !before.has(s));
      const busy = await p.evaluate(() => /\b\d{1,3}%/.test(document.body.innerText));
      if (fresh.length >= 2 && !busy && Date.now() - t0 > 30000) break; // Dec 8: tiles appear as placeholders first
    }
    L(j.key, 'new tiles', fresh.length);
    for (let k = 0; k < fresh.length; k++) {
      if (p.url().includes('/edit/')) { await lab(p, 'Back button to go to previous page').click(); await sleep(2000); }
      await p.locator(`img[src="${fresh[k]}"]`).first().click();
      await p.waitForURL(/\/edit\//, { timeout: 15000 }); await sleep(1500);
      const name = await dl(p, '2K');
      if (!name) { L(j.key, k, 'download failed'); continue; }
      const dst = path.join(DIR, `${j.key}_t${j.try || 1}_${k + 1}${path.extname(name) || '.jpg'}`);
      fs.renameSync(path.join(DIR, name), dst); L(j.key, k, 'saved', dst);
    }
  } catch (e) { L(j.key, 'ERROR', String(e.message || e).slice(0, 200)); }
}
L('DONE project', proj);
process.exit(0);






