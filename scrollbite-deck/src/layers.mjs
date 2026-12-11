// Decompose a 1920x1080 HTML slide into ordered layers: isolated PNG pictures, native shapes, text boxes.
// usage: node layers.mjs /tmp/sb4/s04.html /tmp/sb5/s04
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [,, html, out] = process.argv;
fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({args: [...chromium.args, '--allow-file-access-from-files'], executablePath: await chromium.executablePath(), headless: true});
const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
await p.goto('file://' + html, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, 400));
await p.screenshot({path: out + '/full.png'});

const plan = await p.evaluate(() => {
  const root = document.querySelector('.s');
  const parse = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); return {r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1}; };
  const effOp = el => { let o = 1, e = el; while (e && e !== document.documentElement) { o *= +getComputedStyle(e).opacity; e = e.parentElement; } return o; };
  const all = [root, ...root.querySelectorAll('*')].filter(e => !['SCRIPT', 'STYLE', 'BR'].includes(e.tagName));
  all.forEach((e, i) => e.dataset.li = i);
  const inSvg = e => e.tagName !== 'svg' && e.closest('svg');
  const pseudo = (e, w) => { const s = getComputedStyle(e, w); return s.content && s.content !== 'none' && s.content !== 'normal' && s.display !== 'none'; };
  const isDecoText = (el) => {
    const cs = getComputedStyle(el); const c = parse(cs.color);
    const stroke = parseFloat(cs.webkitTextStrokeWidth || 0) > 0;
    const clipTxt = (cs.webkitBackgroundClip || cs.backgroundClip) === 'text';
    return (stroke && c.a < 0.2) || clipTxt || c.a * effOp(el) < 0.3 || /ghost/.test(el.className);
  };
  const layers = []; const decoEls = new Set();
  // text nodes
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const groups = new Map(); let n;
  while ((n = tw.nextNode())) {
    if (!n.textContent.trim()) continue;
    const par = n.parentElement; if (!par || par.closest('svg') || ['SCRIPT', 'STYLE'].includes(par.tagName)) continue;
    const vis = getComputedStyle(par); if (vis.visibility === 'hidden' || vis.display === 'none') continue;
    if (isDecoText(par) || (!/[A-Za-z0-9$%]/.test(par.textContent) && getComputedStyle(par).display !== 'inline')) { decoEls.add(par); continue; }
    let blk = par; while (blk !== root && getComputedStyle(blk).display === 'inline') blk = blk.parentElement;
    if (!groups.has(blk)) groups.set(blk, []); groups.get(blk).push(n);
  }
  // paint layers
  const nodes = [];
  for (const el of all) {
    if (inSvg(el)) continue;
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < .5 || r.height < .5) continue;
    if (effOp(el) < 0.01) continue;
    const bg = parse(cs.backgroundColor);
    const bws = ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(cs['border' + s + 'Width']));
    const bcs = ['Top', 'Right', 'Bottom', 'Left'].map(s => cs['border' + s + 'Color']);
    const hasBorder = bws.some((w, i) => w > 0 && parse(bcs[i]).a > 0 && cs['border' + ['Top', 'Right', 'Bottom', 'Left'][i] + 'Style'] !== 'none');
    const tag = el.tagName.toLowerCase();
    const media = ['img', 'svg', 'canvas', 'video'].includes(tag);
    const ps = pseudo(el, '::before') || pseudo(el, '::after');
    const paint = media || bg.a > 0 || cs.backgroundImage !== 'none' || hasBorder || cs.boxShadow !== 'none' || cs.backdropFilter !== 'none' || ps || decoEls.has(el) || (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0);
    if (!paint && !groups.has(el)) continue;
    const node = {li: +el.dataset.li, x: r.left, y: r.top, w: r.width, h: r.height, paint, text: groups.has(el)};
    if (paint) {
      const rad = parseFloat(cs.borderTopLeftRadius) || 0;
      const uniform = bws.every(w => w === bws[0]) && bcs.every(c => c === bcs[0]);
      const simple = !media && cs.backgroundImage === 'none' && cs.boxShadow === 'none' && cs.backdropFilter === 'none' && !ps && cs.filter === 'none' && (cs.transform === 'none' || /^matrix\(1, 0, 0, 1,/.test(cs.transform)) && cs.clipPath === 'none' && !decoEls.has(el) && (!hasBorder || uniform) && el !== root;
      const circle = Math.abs(r.width - r.height) < 1.5 && rad >= r.width / 2 - 1;
      const op = effOp(el);
      if (simple && (rad < 4 || circle)) {
        node.kind = 'shape'; node.shape = circle ? 'ELLIPSE' : 'RECTANGLE';
        node.fill = {...bg, a: bg.a * op};
        if (hasBorder) { const c = parse(bcs[0]); node.border = {...c, a: c.a * op, w: bws[0]}; }
      } else if (el === root && cs.backgroundImage === 'none' && !ps) {
        node.kind = 'pagebg'; node.fill = bg;
      } else {
        node.kind = 'pic'; node.backdrop = cs.backdropFilter !== 'none'; node.keepText = decoEls.has(el) || ![...el.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()); node.media = media;
        node.rad = rad;
        let m = 0; if (cs.boxShadow !== 'none' || cs.filter.includes('drop-shadow')) m = 90;
        node.cx = Math.max(0, r.left - m); node.cy = Math.max(0, r.top - m);
        node.cw = Math.min(1920, r.right + m) - node.cx; node.ch = Math.min(1080, r.bottom + m) - node.cy;
      }
    }
    nodes.push(node);
  }
  // paint order via hit testing
  const st = document.createElement('style'); st.textContent = '*{pointer-events:auto !important} *::before,*::after{pointer-events:none !important}'; document.head.appendChild(st);
  const idx = new Map(nodes.map((nd, i) => [nd.li, i]));
  const above = nodes.map(() => new Set());
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], c = nodes[j];
    const x0 = Math.max(a.x, c.x), y0 = Math.max(a.y, c.y), x1 = Math.min(a.x + a.w, c.x + c.w), y1 = Math.min(a.y + a.h, c.y + c.h);
    if (x1 - x0 < 1 || y1 - y0 < 1) continue;
    const pts = [[(x0 + x1) / 2, (y0 + y1) / 2], [x0 + 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2], [x1 - 2, y0 + 2]];
    for (const [px, py] of pts) {
      if (px < 0 || py < 0 || px >= 1920 || py >= 1080) continue;
      const stack = document.elementsFromPoint(px, py).map(e => e.dataset && e.dataset.li !== undefined ? +e.dataset.li : -1);
      const ia = stack.indexOf(a.li), ic = stack.indexOf(c.li);
      if (ia >= 0 && ic >= 0) { if (ia < ic) above[i].add(j); else above[j].add(i); break; } // above[i] = nodes that i is above
    }
  }
  st.remove();
  // order: node j before i if i above j. Kahn with doc-index priority
  const below = nodes.map((_, i) => [...above[i]]); // i must come after these
  const done = new Array(nodes.length).fill(false); const order = [];
  while (order.length < nodes.length) {
    let pick = -1;
    for (let i = 0; i < nodes.length; i++) if (!done[i] && below[i].every(k => done[k])) { if (pick < 0 || nodes[i].li < nodes[pick].li) pick = i; }
    if (pick < 0) { for (let i = 0; i < nodes.length; i++) if (!done[i] && (pick < 0 || nodes[i].li < nodes[pick].li)) pick = i; }
    done[pick] = true; order.push(pick);
  }
  // text groups
  const texts = new Map();
  for (const [blk, tns] of groups) {
    const bcs = getComputedStyle(blk); const runs = []; let rect = null; let lastTop = null; let lastBottom = null; let lastRight = 0; let maxH = 0;
    for (const tn of tns) {
      const pe = tn.parentElement; const cs = getComputedStyle(pe);
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      // effective color: blend alpha over nearest solid bg
      const c = parse(cs.color); const a = Math.min(1, c.a * effOp(pe));
      let bgc = {r: 10, g: 10, b: 10}; let e = pe; while (e) { const q = parse(getComputedStyle(e).backgroundColor); if (q.a > 0.5) { bgc = q; break; } e = e.parentElement; }
      const col = {r: c.r * a + bgc.r * (1 - a), g: c.g * a + bgc.g * (1 - a), b: c.b * a + bgc.b * (1 - a)};
      const tt = cs.textTransform; const s = tn.textContent; let txt = '';
      for (let k = 0; k < s.length; k++) {
        const rg = document.createRange(); rg.setStart(tn, k); rg.setEnd(tn, k + 1);
        const rr = [...rg.getClientRects()].filter(q => q.width > 0 || q.height > 0);
        let ch = s[k]; if (/\s/.test(ch)) ch = ' ';
        if (!rr.length) continue;
        const q = rr[0];
        if (ch !== ' ' || q.width > 0.1) {
          const fs0 = parseFloat(cs.fontSize);
          const prevCh = txt.length ? txt[txt.length - 1] : (runs.length ? runs[runs.length - 1].t.slice(-1) : '');
          const nl = lastTop !== null && ch !== ' ' && (q.top > lastBottom - 2 || (q.left < lastRight - 0.5 * fs0 && q.top > lastTop + 0.25 * q.height));
          if (nl) { // new line
            if (txt.endsWith(' ')) txt = txt.slice(0, -1);
            else if (!txt.length && runs.length && runs[runs.length - 1].t.endsWith(' ')) runs[runs.length - 1].t = runs[runs.length - 1].t.slice(0, -1);
            txt += '\n';
          } else if (lastTop !== null && ch !== ' ' && q.left - lastRight > 0.25 * fs0 && prevCh && !/[ \n]/.test(prevCh)) txt += ' ';
          if (ch === ' ' && (txt.endsWith(' ') || txt.endsWith('\n') || (!txt && (!runs.length || /[ \n]$/.test(runs[runs.length - 1].t))))) continue;
          txt += tt === 'uppercase' ? ch.toUpperCase() : tt === 'lowercase' ? ch.toLowerCase() : ch;
          if (ch !== ' ') { lastTop = q.top; lastBottom = q.bottom; lastRight = q.right; maxH = Math.max(maxH, q.height);
            rect = rect ? {l: Math.min(rect.l, q.left), t: Math.min(rect.t, q.top), r: Math.max(rect.r, q.right), b: Math.max(rect.b, q.bottom)} : {l: q.left, t: q.top, r: q.right, b: q.bottom}; }
        }
      }
      if (txt) runs.push({t: txt, fam, w: +cs.fontWeight, size: parseFloat(cs.fontSize), col, it: cs.fontStyle === 'italic', ul: cs.textDecorationLine.includes('underline'), lh: cs.lineHeight, ls: parseFloat(cs.letterSpacing) || 0});
    }
    if (!rect || !runs.length) continue;
    runs[runs.length - 1].t = runs[runs.length - 1].t.replace(/\s+$/, ''); if (runs[0]) runs[0].t = runs[0].t.replace(/^\s+/, '');
    const big = runs.reduce((m, r) => r.size > m.size ? r : m, runs[0]);
    const lhpx = big.lh === 'normal' ? null : parseFloat(big.lh);
    texts.set(+blk.dataset.li, {x: rect.l, y: rect.t, w: rect.r - rect.l, h: rect.b - rect.t, align: bcs.textAlign, runs, lhpx, chH: maxH, size: big.size});
  }
  const outL = []; const byLi = li => document.querySelector(`[data-li="${li}"]`);
  const pend = new Map();
  for (const nd of nodes) if (nd.text && texts.has(nd.li)) { const be = byLi(nd.li); pend.set(nd.li, nodes.filter(m => m.paint && m.li !== nd.li && be.contains(byLi(m.li))).map(m => m.li)); }
  const waiting = new Set();
  for (const i of order) {
    const nd = nodes[i];
    if (nd.paint) outL.push(nd);
    if (nd.text && texts.has(nd.li)) { if (pend.get(nd.li).length) waiting.add(nd.li); else outL.push({kind: 'text', li: nd.li, ...texts.get(nd.li)}); }
    for (const bl of [...waiting]) { const r = pend.get(bl).filter(x => x !== nd.li || !nd.paint); pend.set(bl, r); if (!r.length) { waiting.delete(bl); outL.push({kind: 'text', li: bl, ...texts.get(bl)}); } }
  }
  for (const bl of waiting) outL.push({kind: 'text', li: bl, ...texts.get(bl)});
  return outL;
});

// isolated renders
const pics = plan.filter(l => l.kind === 'pic');
for (const l of pics) {
  await p.evaluate((l, plan) => {
    document.querySelectorAll('[data-iso],[data-behind]').forEach(e => { delete e.dataset.iso; delete e.dataset.behind; });
    const el = document.querySelector(`[data-li="${l.li}"]`); el.dataset.iso = 1;
    let st = document.getElementById('isost'); if (!st) { st = document.createElement('style'); st.id = 'isost'; document.head.appendChild(st); }
    const root = document.querySelector('.s');
    let css = `html,body{background:transparent !important} .s *{visibility:hidden !important} [data-iso],[data-behind]{visibility:visible !important} [data-iso] *{visibility:hidden !important}`;
    if (l.media) css += ` [data-iso] *{visibility:visible !important}`;
    if (!l.keepText && !l.media) css += ` [data-iso]{-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke-width:0 !important}`;
    css += ` [data-behind]{-webkit-text-fill-color:transparent !important;text-shadow:none !important}`;
    if (l.backdrop) {
      const me = plan.indexOf(plan.find(q => q.li === l.li && q.kind === 'pic'));
      for (const q of plan.slice(0, me)) { if (q.kind !== 'pic' && q.kind !== 'shape') continue; const e = document.querySelector(`[data-li="${q.li}"]`); if (e && !el.contains(e) && !e.contains(el)) e.dataset.behind = 1; }
      css += ` [data-behind] [data-behind]{visibility:visible !important}`;
    } else if (el !== root) css += ` .s{background:none !important}`;
    st.textContent = css;
  }, l, plan);
  await new Promise(r => setTimeout(r, 30));
  await p.screenshot({path: `${out}/L${l.li}.png`, omitBackground: true, clip: {x: l.cx, y: l.cy, width: l.cw, height: l.ch}});
  l.file = `L${l.li}.png`;
}
fs.writeFileSync(out + '/plan.json', JSON.stringify(plan, null, 1));
console.log(out, 'layers', plan.length, 'pics', pics.length, 'shapes', plan.filter(l => l.kind === 'shape').length, 'texts', plan.filter(l => l.kind === 'text').length);
await b.close();
