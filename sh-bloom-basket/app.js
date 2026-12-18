/* S.H Bloom & Basket Co: live bouquet builder. Prices come from her Instagram price list (Dec 2026). */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAIL = 'shbloomandbasketco@gmail.com';

const SIZES = [
  { id: 'small', name: 'Small', n: 5, price: 25 }, { id: 'medium', name: 'Medium', n: 8, price: 40 },
  { id: 'large', name: 'Large', n: 12, price: 60 }, { id: 'deluxe', name: 'Deluxe', n: 18, price: 90 },
  { id: 'custom', name: 'Custom', n: 24, label: '20+', price: 100, from: true }];
const PER_ROSE = 5, CUSTOM_MIN = 20, CUSTOM_MAX = 100, CUSTOM_STEP = 5; // big bouquets: $5 a rose, same as every size above
const COLORS = [['red', 'Red'], ['burgundy', 'Burgundy'], ['babypink', 'Baby pink'], ['peach', 'Peach'], ['yellow', 'Yellow'], ['green', 'Green'], ['babyblue', 'Baby blue'], ['royalblue', 'Royal blue'], ['lightpurple', 'Light purple'], ['darkpurple', 'Dark purple'], ['white', 'White']];
const WRAPS = [['blush', 'Blush'], ['white', 'White'], ['burgundy', 'Burgundy'], ['red', 'Red'], ['black', 'Black'], ['special', 'Special print']];
const BOWS = [['burgundy', 'Burgundy'], ['red', 'Red'], ['babypink', 'Baby pink'], ['white', 'White'], ['royalblue', 'Royal blue'], ['black', 'Black']];
const EXTRAS = [['diamonds', 'Diamonds in the roses', 5, 'crystal'], ['butterflies', 'Gold butterflies', 3, 'butterfly'], ['bear', 'Mini teddy bear', 8, 'bear'], ['card', 'Card with your message', 2, 'card'], ['box', 'Premium gift box', 6, 'giftbox']];
// each size holds a set number of items, and the max is enforced in the builder. Deluxe max = every item on the list
const BASKETS = [{ name: 'Small', min: 1, max: 4, price: 35 }, { name: 'Medium', min: 5, max: 7, price: 50 }, { name: 'Large', min: 8, max: 10, price: 75 }, { name: 'Deluxe', min: 11, max: 14, price: 100 }];
const bLabel = b => b.min <= 1 ? `Up to ${b.max} items` : `${b.min} to ${b.max} items`;
const STEPS = [['size', 'Size', 'rose-red-0'], ['roses', 'Colors', 'rose-babypink-1'], ['wrap', 'Wrap', 'wrap-blush-thumb'], ['bow', 'Bow', 'bow-burgundy'], ['extras', 'Extras', 'bear']];
const nm = (l, id) => l.find(x => x[0] === id)[1];

const S = { step: 'size', size: 'large', count: CUSTOM_MIN, colors: ['burgundy', 'babypink', 'red'], brush: 'red', paint: {}, wrap: 'blush', bow: 'burgundy', ex: {}, msg: '' };
let orderKind = 'bouquet';
const size = () => SIZES.find(s => s.id === S.size);
const roseCount = () => size().from ? S.count : size().n; // what she makes (the preview for big ones always shows 24)
const basePrice = () => size().from ? S.count * PER_ROSE : size().price;
const extrasPrice = () => EXTRAS.reduce((t, e) => t + (S.ex[e[0]] ? e[2] : 0), 0);
const total = () => basePrice() + extrasPrice();
const dollars = v => '$' + (Math.round(v * 100) / 100).toFixed(2).replace('.00', '');
const src = n => `img/${n}.webp`;

/* ---------- where each rose sits. Units are pixels of the wrap picture (1503 x 1868) ---------- */
const LAY = {
  5: { d: 420, scale: .74, rows: [[3, 500, 318, 46], [2, 760, 330, -10]] },
  8: { d: 372, scale: .8, rows: [[2, 360, 270, 12], [3, 565, 290, 0], [3, 790, 256, -70]] },
  12: { d: 345, scale: .85, rows: [[3, 345, 250, 44], [5, 575, 206, -22], [4, 790, 226, -84]] },
  18: { d: 310, scale: .89, rows: [[3, 265, 222, 40], [5, 430, 212, 40], [6, 632, 178, -58], [4, 815, 208, -82]] },
  24: { d: 284, scale: .91, rows: [[4, 235, 200, 46], [5, 380, 210, 44], [6, 540, 190, -10], [5, 705, 190, -70], [4, 845, 184, -80]] }
};
const CY = [.495, .489, .452, .409], CX = [.499, .449, .564, .463];
function spots(n) {
  const L = LAY[n], out = []; let k = 0;
  L.rows.forEach(([c, y, gap, dome], r) => { for (let i = 0; i < c; i++) { const u = i - (c - 1) / 2, v = u / Math.max(1, (c - 1) / 2);
    out.push({ x: 752 + u * gap, r, i, y: y + v * v * dome + ((k * 37) % 17) - 8, v: (k * 3 + r) % 4, rot: ((k * 53) % 27) - 13 }); k++; } });
  return out;
}
const colorAt = i => { if (S.paint[i]) return S.paint[i]; const p = spots(size().n)[i], n = S.colors.length; return S.colors[(p.i + p.r * (n === 3 ? 2 : 1)) % n]; };

const stage = $('#stage'), roses = $('.s-roses'), extras = $('.s-extras'), breath = $('.s-breath');
const A = (el, v) => { if (calm) { gsap.set(el, { scale: 1, opacity: 1, y: 0 }); } else gsap.fromTo(el, v[0], v[1]); };

function drawRoses(fresh) {
  const n = size().n, L = LAY[n], P = spots(n);
  roses.innerHTML = '';
  P.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'r'; b.dataset.i = i;
    b.style.cssText = `left:${p.x / 15.03}%;top:${p.y / 19.6}%;width:${L.d * 1.14 / 15.03}%`;
    b.innerHTML = `<span style="display:block;rotate:${p.rot}deg"><img src="${src(`rose-${colorAt(i)}-${p.v}`)}" alt=""><img class="cr" src="${src('crystal')}" alt="" style="left:${CX[p.v] * 100}%;top:${CY[p.v] * 100}%" ${S.ex.diamonds ? '' : 'hidden'}></span>`;
    b.setAttribute('aria-label', `Rose ${i + 1}, ${nm(COLORS, colorAt(i))}. Tap to paint it ${nm(COLORS, S.brush)}`);
    roses.append(b);
  });
  stage.dataset.n = n;
  if (window.gsap) {
    gsap.to(stage, { scale: L.scale, duration: calm ? 0 : .7, ease: 'power3.out' });
    if (fresh) A($$('.r>span', roses), [{ scale: 0, y: -60 }, { scale: 1, y: 0, duration: .62, ease: 'back.out(1.5)', stagger: { each: Math.min(.05, .7 / n) } }]);
  }
}
function recolor(idx) {
  $$('.r', roses).forEach((b, i) => { if (idx !== undefined && idx !== i) return;
    const im = $('img', b), next = src(`rose-${colorAt(i)}-${spots(size().n)[i].v}`);
    b.setAttribute('aria-label', `Rose ${i + 1}, ${nm(COLORS, colorAt(i))}. Tap to paint it ${nm(COLORS, S.brush)}`);
    if ((b.dataset.want || im.getAttribute('src')) === next) return; b.dataset.want = next;
    const swap = () => { if (b.dataset.want !== next) return; im.src = next; if (!calm) gsap.fromTo(b.firstChild, { scale: .72 }, { scale: 1, duration: .5, ease: 'back.out(2.2)' }); };
    const pre = new Image(); pre.onload = pre.onerror = () => setTimeout(swap, calm || idx !== undefined ? 0 : i * 28); pre.src = next; });
}
function drawWrap(pop) { $('.s-back').src = src(`wrap-${S.wrap}-back`); $('.s-front').src = src(`wrap-${S.wrap}-front`); $('.s-fan').src = src(`wrap-${S.wrap}-fan`); if (pop && !calm) gsap.fromTo(stage, { rotation: -1.6 }, { rotation: 0, duration: .9, ease: 'elastic.out(1,.45)' }); }
function drawBow(pop) { const b = $('.s-bow'); b.src = src('bow-' + S.bow); if (pop && !calm) gsap.fromTo(b, { scale: .6, rotation: -6 }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(2)' }); }
function drawBreath() {
  breath.innerHTML = [[215, 470, 40, 1], [395, 250, 62, 1], [1290, 470, 40, -1], [1110, 250, 62, -1], [750, 150, 78, 1]].map(([x, y, r, f]) => `<img src="${src('breath')}" alt="" style="width:25%;left:${x / 15.03}%;top:${y / 19.6}%;transform:translate(-50%,-50%) scaleX(${f}) rotate(${r}deg)">`).join('');
}
function drawExtras(added) {
  const n = size().n, P = spots(n), flies = { 5: [0, 4], 8: [1, 3, 7], 12: [2, 3, 9], 18: [1, 4, 12, 16], 24: [2, 5, 13, 21] }[n];
  let h = '';
  const at = (k, x, y, w, inner) => `<div data-x="${k}" style="left:${x / 15.03}%;top:${y / 19.6}%;width:${w / 15.03}%">${inner}</div>`;
  if (S.ex.butterflies) flies.forEach((i, k) => { const p = P[i]; h += at('butterflies', p.x - 40 + k * 8, p.y - 250, 250, `<img src="${src('butterfly')}" alt="" style="rotate:${[-18, 24, -4, 34][k]}deg">`); });
  if (S.ex.card) h += at('card', 890, 800, 480, `<img src="${src('card')}" alt=""><span class="card-t">${S.msg.replace(/[<>&]/g, '') || 'Your message'}</span>`);
  if (S.ex.box) h += at('box', 1010, 1330, 560, `<img src="${src('giftbox')}" alt="">`);
  if (S.ex.bear) h += at('bear', -40, 1245, 460, `<img src="${src('bear')}" alt="">`);
  extras.innerHTML = h;
  $$('.cr', roses).forEach(c => c.hidden = !S.ex.diamonds);
  if (added && !calm) gsap.fromTo(added === 'diamonds' ? $$('.cr', roses) : $$(`[data-x="${added}"]`, extras), { scale: 0 }, { scale: 1, duration: .55, ease: 'back.out(2)', stagger: .03 });
}

/* ---------- panel ---------- */
const steps = $('.steps'), panel = $('#panel');
steps.innerHTML = STEPS.map(([id, t, im]) => `<button type="button" class="step" role="tab" data-s="${id}"><i><img src="${src(im)}" alt=""></i>${t}</button>`).join('');
const P = {
  size: () => `<h3>How many roses?</h3><p class="hint">${size().from ? `20 or more roses, at $${PER_ROSE} a rose.` : `Every size works out to $${PER_ROSE} a rose.`}</p><div class="sizes" role="radiogroup" aria-label="Size">${SIZES.map(s => `<button type="button" class="size" role="radio" aria-checked="${s.id === S.size}" data-size="${s.id}"><b>${s.label ? '20<small>+</small>' : s.n}</b><span>${s.name}</span><span>${s.from ? 'from ' : ''}$${s.price}</span></button>`).join('')}</div>
    ${size().from ? `<div class="count"><span>How many?</span><button type="button" data-cnt="-1" aria-label="${CUSTOM_STEP} fewer roses" ${S.count <= CUSTOM_MIN ? 'disabled' : ''}>&minus;</button><output aria-live="polite">${S.count} roses</output><button type="button" data-cnt="1" aria-label="${CUSTOM_STEP} more roses" ${S.count >= CUSTOM_MAX ? 'disabled' : ''}>+</button></div><p class="more">Need an exact number? Add it in the notes when you send your order.</p>` : ''}`,
  roses: () => { const k = S.colors.length, old = nm(COLORS, S.colors[0]).toLowerCase();
    return `<h3>Pick your colors</h3><p class="hint"><b>${k} of 3 colors.</b> ${k === 3 ? `A new pick swaps out ${old}.` : 'Mix up to three.'} Tap a picked one to take it out.</p><div class="sw">${COLORS.map(([c, t], i) => `<button type="button" data-c="${c}" aria-pressed="${S.colors.includes(c)}"><i><img src="${src(`rose-${c}-${i % 4}`)}" alt=""></i>${t}</button>`).join('')}</div>
    ${k > 1 ? `<div class="bears brush"><span>Tap a rose in the picture to make it</span>${S.colors.map(c => `<button type="button" data-brush="${c}" aria-label="${nm(COLORS, c)}" aria-pressed="${c === S.brush}"><img src="${src(`rose-${c}-0`)}" alt=""></button>`).join('')}</div>` : ''}`; },
  wrap: () => `<h3>Choose the wrap</h3><p class="hint">${S.wrap === 'special' ? 'Shown plain here. She\'ll send photos of the prints, like Coach.' : '<b>Printed wraps too, like Coach.</b> Pick Special print.'}</p><div class="sw mid" role="radiogroup" aria-label="Wrap">${WRAPS.map(([c, t]) => `<button type="button" role="radio" data-w="${c}" aria-checked="${c === S.wrap}"><i><img src="${src(`wrap-${c}-thumb`)}" alt=""></i>${t}</button>`).join('')}</div><p class="more">Want another color? Add it in the notes when you send your order.</p>`,
  bow: () => `<h3>Tie it with a bow</h3><p class="hint">Pick the ribbon color.</p><div class="sw mid" role="radiogroup" aria-label="Ribbon">${BOWS.map(([c, t]) => `<button type="button" role="radio" data-b="${c}" aria-checked="${c === S.bow}"><i><img src="${src('bow-' + c)}" alt=""></i>${t}</button>`).join('')}</div>`,
  extras: () => `<h3>Add something extra</h3><p class="hint">Optional, and it shows up right away.</p><div class="ex">${EXTRAS.map(([id, t, p, im]) => `<label><i><img src="${src(im)}" alt=""></i><span>${t}</span><span>+$${p}</span><input type="checkbox" data-e="${id}" ${S.ex[id] ? 'checked' : ''}></label>${id === 'card' && S.ex.card ? `<input class="msg" id="msg" maxlength="44" placeholder="Write your message" aria-label="Card message" value="${S.msg.replace(/"/g, '&quot;')}">` : ''}`).join('')}</div><p class="more">Extra ribbon and special accents start at $3. Add them in the notes when you send your order.</p>`
};
// the other rose colors (~700 KB) load only once someone opens Colors, not for every visitor
let warm = false; function warmRoses() { if (warm) return; warm = true; COLORS.forEach(([c]) => { if (!S.colors.includes(c)) for (let v = 0; v < 4; v++) new Image().src = src(`rose-${c}-${v}`); }); }
function paintPanel(focusSel) { panel.innerHTML = P[S.step](); $$('.step', steps).forEach(b => b.setAttribute('aria-selected', b.dataset.s === S.step)); if (focusSel) { const f = $(focusSel, panel); f && f.focus({ preventScroll: true }); } }
let shown = total();
function money() {
  const t = total(), f = size().from ? 'from ' : '', name = `${roseCount()} roses`;
  $('#t-name').textContent = name; if (barKind === 'bouquet') $('#bar-name').textContent = name;
  $('#t-dep').textContent = `50% deposit to start: ${f}${dollars(t / 2)}`;
  const put = v => { const p = `${f}<i class="cur">$</i>${Math.round(v)}`; $('#t-price').innerHTML = p; if (barKind === 'bouquet') $('#bar-price').innerHTML = p; };
  if (calm || !window.gsap) put(t); else { const o = { v: shown }; gsap.to(o, { v: t, duration: .45, onUpdate: () => put(o.v), onComplete: () => put(t) }); } shown = t;
}
steps.addEventListener('click', e => { const b = e.target.closest('.step'); if (!b) return; S.step = b.dataset.s; if (S.step === 'roses') warmRoses(); paintPanel(); underTabs(steps); });
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.size) { const was = size().n; S.size = d.size; if (size().n !== was) { S.paint = {}; drawRoses(true); drawExtras(); } paintPanel(`[data-size="${d.size}"]`); money(); }
  if (d.cnt) { S.count = Math.min(CUSTOM_MAX, Math.max(CUSTOM_MIN, S.count + d.cnt * CUSTOM_STEP)); paintPanel(`[data-cnt="${d.cnt}"]:not([disabled])`); money(); }
  if (d.c) { const i = S.colors.indexOf(d.c);
    if (i >= 0) { if (S.colors.length === 1) return; S.colors.splice(i, 1); } else { if (S.colors.length === 3) S.colors.shift(); S.colors.push(d.c); }
    if (i < 0) S.brush = d.c; else if (!S.colors.includes(S.brush)) S.brush = S.colors[S.colors.length - 1];
    // roses she painted by hand keep their color if it is still picked
    Object.keys(S.paint).forEach(k => { if (!S.colors.includes(S.paint[k])) delete S.paint[k]; });
    recolor(); if (i < 0 && SHB.burst) SHB.burst(d.c); paintPanel(`[data-c="${d.c}"]`); }
  if (d.brush) { S.brush = d.brush; recolor(); paintPanel(`[data-brush="${d.brush}"]`); }
  if (d.w) { S.wrap = d.w; drawWrap(true); paintPanel(`[data-w="${d.w}"]`); }
  if (d.b) { S.bow = d.b; drawBow(true); paintPanel(`[data-b="${d.b}"]`); }
});
panel.addEventListener('change', e => { const id = e.target.dataset.e; if (!id) return; S.ex[id] = e.target.checked; drawExtras(e.target.checked && id); if (id === 'card') paintPanel(e.target.checked ? '#msg' : '[data-e=card]'); money(); });
panel.addEventListener('input', e => { if (e.target.id !== 'msg') return; S.msg = e.target.value; const t = $('.card-t', extras); if (t) t.textContent = S.msg || 'Your message'; });
roses.addEventListener('click', e => { const b = e.target.closest('.r'); if (!b) return; const i = +b.dataset.i; S.paint[i] = S.brush; recolor(i); if (S.step !== 'roses') { S.step = 'roses'; warmRoses(); paintPanel(); } });

/* ---------- basket builder. Units are pixels of the basket picture (1752 wide) on a 1752 x 1760 stage ---------- */
// id, name, picture ratio w/h, height in the basket, 1 = tall things stand at the back
const ITEMS = [['roses', 'Ribbon roses', 1.323, 400, 0], ['bear', 'Teddy bear', .729, 570, 1], ['candle', 'Candle', .815, 320, 0], ['hearts', 'Heart chocolates', .998, 400, 0],
  ['golds', 'Gold chocolates', 1.22, 300, 0], ['gummies', 'Gummy candy', .504, 480, 1], ['chips', 'Chips and snacks', .754, 500, 1], ['perfume', 'Perfume', .542, 390, 0],
  ['cologne', 'Cologne', .643, 380, 0], ['lotion', 'Body lotion', .429, 470, 1], ['tumbler', 'Tumbler', .47, 600, 1], ['mug', 'Mug', .939, 310, 0], ['blanket', 'Cozy blanket', .472, 560, 1], ['balloon', 'Heart balloon', .471, 1040, 1]];
const SETS = [['For her', ['roses', 'bear', 'perfume', 'candle', 'lotion', 'hearts'], 'pink'], ['For him', ['bear', 'cologne', 'chips', 'tumbler', 'golds', 'balloon'], 'blue'], ['Sweet tooth', ['hearts', 'golds', 'gummies', 'chips', 'mug', 'bear'], 'brown'], ['Cozy', ['blanket', 'candle', 'mug', 'golds', 'bear', 'lotion'], 'cream']];
const BEARS = [['cream', 'Cream'], ['pink', 'Pink'], ['blue', 'Blue'], ['brown', 'Brown']];
const PAPERS = [['blush', 'Blush'], ['white', 'White'], ['red', 'Red'], ['burgundy', 'Burgundy'], ['babyblue', 'Baby blue'], ['black', 'Black']];
const BSCALE = [.84, .9, .95, 1];
const BSTEPS = [['size', 'Size', 'bk-blush-back'], ['fill', 'Fill it', 'i-candle'], ['paper', 'Paper', 'bk-red-back'], ['bow', 'Bow', 'bow-burgundy'], ['card', 'Card', 'card']];
const B = { step: 'fill', size: 1, has: ['roses', 'bear', 'candle', 'hearts', 'tumbler'], bear: 'cream', paper: 'blush', bow: 'burgundy', msg: '', more: '', want: null, note: null };
const bstage = $('#bstage'), bitems = $('#bitems'), bsteps = $('#bsteps'), bpanel = $('#bpanel'), bcard = $('#bcard');
const itemPic = id => src(id === 'bear' ? 'i-bear-' + B.bear : 'i-' + id), item = id => ITEMS.find(t => t[0] === id);
const rimY = x => 1230 - 125 * Math.pow((x - 890) / 560, 2);

function layout() {
  const L = B.has.map(item), n = L.length, tall = L.filter(t => t[4]).sort((p, q) => q[3] - p[3]), low = L.filter(t => !t[4]);
  let rows;
  if (n <= 3) rows = [[...L].sort((p, q) => p[3] - q[3])];
  else { rows = [tall, low]; if (tall.length > 4) { const front = tall.filter(t => t[0] === 'bear' || t[0] === 'gummies' || t[0] === 'lotion'); rows = [tall.filter(t => !front.includes(t)), front, low]; } if (low.length > 4) rows.splice(-1, 1, low.slice(0, Math.floor(low.length / 2)), low.slice(Math.floor(low.length / 2))); rows = rows.filter(r => r.length); }
  const k = n > 10 ? .86 : n > 7 ? .93 : 1, out = [];
  rows.forEach((r, ri) => {
    // tallest in the middle, the balloon to the side so the bow never covers it
    const o = []; r.filter(t => t[0] !== 'balloon').forEach((t, i) => i % 2 ? o.unshift(t) : o.push(t)); const bl = r.find(t => t[0] === 'balloon'); if (bl) o.push(bl);
    const ws = o.map(t => t[2] * t[3] * k), sum = ws.reduce((p, q) => p + q, 0), room = 1120 - (rows.length - 1 - ri) * 50, gap = o.length > 1 ? Math.max(-1e3, Math.min(26, (room - sum) / (o.length - 1))) : 0;
    let x = 890 - (sum + gap * (o.length - 1)) / 2;
    o.forEach((t, i) => { const w = ws[i], cx = x + w / 2, up = (rows.length - 1 - ri) * (rows.length > 2 ? 120 : 130); x += w + gap;
      out.push({ id: t[0], w, x: cx, y: rimY(cx) + 78 - up, z: ri * 10 + i, rot: o.length > 1 ? (i - (o.length - 1) / 2) * (t[0] === 'balloon' ? 3 : 2.4) : 0 }); });
  });
  return out;
}
function drawBasket(added) {
  const P = layout(), seen = new Set();
  P.forEach(p => {
    let b = $(`[data-i="${p.id}"]`, bitems), fresh = !b;
    if (fresh) { b = document.createElement('button'); b.type = 'button'; b.dataset.i = p.id; b.className = 'bi'; b.innerHTML = '<span><img alt=""></span>'; bitems.append(b); }
    const im = $('img', b), s = itemPic(p.id); if (im.getAttribute('src') !== s) im.src = s;
    b.setAttribute('aria-label', `${item(p.id)[1]}. Tap to take it out`);
    b.style.cssText = `left:${p.x / 17.52}%;top:${p.y / 17.6}%;width:${p.w / 17.52}%;z-index:${p.z};rotate:${p.rot}deg`;
    if (fresh && added && !calm) gsap.fromTo(b.firstChild, { y: '-55%', scale: .7, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.5)', delay: added === true ? p.z * .03 : 0 });
    seen.add(p.id);
  });
  $$('.bi', bitems).forEach(b => { if (!seen.has(b.dataset.i)) b.remove(); });
  bstage.style.scale = BSCALE[B.size];
  $('.b-back').src = src(`bk-${B.paper}-back`); $('.b-front').src = src(`bk-${B.paper}-front`); $('.b-bow').src = src('bow-' + B.bow);
  bcard.hidden = !B.msg.trim(); $('.card-t', bcard).textContent = B.msg;
}
bsteps.innerHTML = BSTEPS.map(([id, t, im]) => `<button type="button" class="step" role="tab" data-s="${id}"><i><img src="${src(im)}" alt=""></i>${t}</button>`).join('');
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fitFor = n => Math.max(0, BASKETS.findIndex(b => n <= b.max));
const items = n => `${n} ${n === 1 ? 'item' : 'items'}`;
const list = ids => { const l = ids.map(id => item(id)[1].toLowerCase()); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]; };
const sizeBtn = (k, t) => `<button type="button" class="lnk" data-k="${k}">${t || `${BASKETS[k].name}, $${BASKETS[k].price}`}</button>`;
// the live counter, plus what to do when it is full, too empty, or just changed
function bhint() {
  const n = B.has.length, b = BASKETS[B.size], nm1 = b.name.toLowerCase();
  if (B.note) return `${B.note.text}${B.note.undo ? ' <button type="button" class="lnk" data-undo="1">Undo</button>' : ''}`;
  if (B.want) return `<b>Your ${nm1} basket is full</b> (${n} of ${b.max}). Go up to ${sizeBtn(B.size + 1)} to add ${item(B.want)[1].toLowerCase()}, or tap one you picked to take it out.`;
  if (!n) return `Tap anything to drop it in. A ${nm1} basket fits ${bLabel(b).toLowerCase()}.`;
  const c = `<b class="cnt">${n} of ${b.max} items</b>`;
  if (n < b.min) { const k = fitFor(n); return `${c} ${b.name} baskets are made for ${b.min} to ${b.max}. Add ${b.min - n} more, or switch to ${sizeBtn(k)}.`; }
  return `${c} in your ${nm1} basket. ${n === b.max ? 'It\'s full.' : `Room for ${b.max - n} more.`}`;
}
const isSet = k => { const l = SETS[k][1]; return l.length === B.has.length && l.every(id => B.has.includes(id)); };
const BP = {
  size: () => `<h3>How big?</h3><p class="hint" id="bhint">${bhint()}</p><div class="sizes" role="radiogroup" aria-label="Basket size">${BASKETS.map((b, k) => `<button type="button" class="size b-size" role="radio" aria-checked="${k === B.size}" data-k="${k}"><b>${b.name}</b><span>${bLabel(b)}</span><span>$${b.price}</span></button>`).join('')}</div><p class="more">Bigger baskets fit more inside. The price is for the basket, the paper, the bow and everything you pick.</p>`,
  fill: () => `<h3>What goes inside?</h3><p class="hint" id="bhint">${bhint()}</p><div class="chips" role="group" aria-label="Start with an idea">${SETS.map(([t, l], k) => `<button type="button" data-set="${k}" aria-pressed="${isSet(k)}">${t}</button>`).join('')}</div>
    <div class="sw fill${B.has.length >= BASKETS[B.size].max ? ' full' : ''}">${ITEMS.map(([id, t]) => `<button type="button" data-add="${id}" aria-pressed="${B.has.includes(id)}"><i><img src="${itemPic(id)}" alt=""></i>${t}</button>`).join('')}</div>
    ${B.has.includes('bear') ? `<div class="bears"><span>Bear color</span>${BEARS.map(([c, t]) => `<button type="button" data-bear="${c}" aria-label="${t} bear" aria-pressed="${c === B.bear}"><img src="${src('i-bear-' + c)}" alt=""></button>`).join('')}</div>` : ''}
    <input class="msg" id="bmore" maxlength="90" placeholder="Want something else? Type it here" aria-label="Something else you want inside" value="${esc(B.more)}">`,
  paper: () => `<h3>Pick the paper</h3><p class="hint">It lines the basket and folds over the edge.</p><div class="sw mid" role="radiogroup" aria-label="Paper">${PAPERS.map(([c, t]) => `<button type="button" role="radio" data-p="${c}" aria-checked="${c === B.paper}"><i><img src="${src(`bk-${c}-back`)}" alt=""></i>${t}</button>`).join('')}</div>`,
  bow: () => `<h3>Tie it with a bow</h3><p class="hint">It goes on top of the handle.</p><div class="sw mid" role="radiogroup" aria-label="Bow">${BOWS.map(([c, t]) => `<button type="button" role="radio" data-b="${c}" aria-checked="${c === B.bow}"><i><img src="${src('bow-' + c)}" alt=""></i>${t}</button>`).join('')}</div>`,
  card: () => `<h3>Add a card</h3><p class="hint">Type it and it shows up on the basket. It's included.</p><input class="msg" id="bmsg" maxlength="44" placeholder="Write your message" aria-label="Card message" value="${esc(B.msg)}"><div class="chips wrap">${['Happy birthday', 'I love you', 'Thank you', 'Get well soon', 'Congratulations'].map(t => `<button type="button" data-say="${t}" aria-pressed="${B.msg === t}">${t}</button>`).join('')}</div>`
};
function paintB(focusSel) { const y = bpanel.scrollTop; bpanel.innerHTML = BP[B.step](); bpanel.scrollTop = y; $$('.step', bsteps).forEach(b => b.setAttribute('aria-selected', b.dataset.s === B.step)); if (focusSel) { const f = $(focusSel, bpanel); f && f.focus({ preventScroll: true }); } bmoney(); }
let barKind = 'bouquet';
function bmoney() {
  const b = BASKETS[B.size], html = `<i class="cur">$</i>${b.price}`, name = `${b.name} basket, ${B.has.length} of ${b.max} items`;
  $('#bt-name').textContent = name; $('#bt-price').innerHTML = html; $('#bt-dep').textContent = `50% deposit to start: ${dollars(b.price / 2)}`;
  if (barKind === 'basket') { $('#bar-name').textContent = name; $('#bar-price').innerHTML = html; }
}
// full basket: shake the counter, and on phones (where the panel top is scrolled away) show the same prompt above the order bar
const toast = $('#btoast'); let toastT;
function nudge() {
  const c = $('#bhint', bpanel); if (c && !calm && window.gsap) gsap.fromTo(c, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1.2,.3)' });
  const b = BASKETS[B.size], up = BASKETS[B.size + 1]; if (!up) return;
  toast.innerHTML = `<span><b>${b.name} basket is full</b> (${b.max} of ${b.max}).</span><button type="button" data-k="${B.size + 1}">Go up to ${up.name}, $${up.price}</button>`;
  toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => toast.hidden = true, 6000);
}
toast.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (!k) return; toast.hidden = true; setSize(+k.dataset.k); paintB('[data-add]'); });
// add or take out one item. A full basket never takes more: it asks to size up instead
function toggle(id) {
  const i = B.has.indexOf(id); B.note = null; toast.hidden = true;
  if (i >= 0) { B.has.splice(i, 1); B.want = null; drawBasket(); return; }
  if (B.has.length >= BASKETS[B.size].max) { B.want = id; return 'full'; }
  B.want = null; B.has.push(id); drawBasket(id);
}
// change size. Going smaller than what is picked takes out the last things added, with an Undo
function setSize(k) {
  toast.hidden = true; if (k === B.size) return; const prev = { size: B.size, has: [...B.has] }, max = BASKETS[k].max; B.size = k; B.note = null;
  if (B.want && B.has.length < max) { B.has.push(B.want); B.want = null; } else B.want = null;
  if (B.has.length > max) { const out = B.has.splice(max); B.note = { text: `Took out ${list(out)} to fit a ${BASKETS[k].name.toLowerCase()} basket.`, undo: prev }; }
  drawBasket(true);
}
// phone: after a tab tap, scroll so the preview is pinned and the first option sits right under the tabs
function underTabs(t) { if (innerWidth > 780) return; const y = $('.panel', t.parentNode).getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(t).top) - t.offsetHeight; if (Math.abs(y - scrollY) > 4) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
bsteps.addEventListener('click', e => { const b = e.target.closest('.step'); if (!b) return; B.step = b.dataset.s; paintB(); underTabs(bsteps); });
bpanel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.k) { setSize(+d.k); paintB(B.step === 'size' ? `[data-k="${d.k}"]` : '[data-add]'); }
  if (d.undo && B.note && B.note.undo) { B.size = B.note.undo.size; B.has = B.note.undo.has; B.note = null; drawBasket(true); paintB(B.step === 'size' ? `[data-k="${B.size}"]` : '[data-add]'); }
  if (d.add) { const r = toggle(d.add); paintB(`[data-add="${d.add}"]`); if (r === 'full') nudge(); }
  if (d.set) { const s = SETS[d.set], k = fitFor(s[1].length); B.has = [...s[1]]; B.bear = s[2]; B.want = null; B.note = null;
    if (k > B.size) { B.size = k; B.note = { text: `<b>${s[0]}</b> has ${items(s[1].length)}, so it moved up to a ${BASKETS[k].name.toLowerCase()} basket ($${BASKETS[k].price}).` }; }
    $$('.bi', bitems).forEach(x => x.remove()); drawBasket(true); paintB(`[data-set="${d.set}"]`); }
  if (d.bear) { B.bear = d.bear; drawBasket(); paintB(`[data-bear="${d.bear}"]`); }
  if (d.p) { B.paper = d.p; drawBasket(); paintB(`[data-p="${d.p}"]`); }
  if (d.b) { B.bow = d.b; drawBasket(); if (!calm) gsap.fromTo('.b-bow', { scale: .6, rotation: -6 }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(2)' }); if (SHB.burstBasket) SHB.burstBasket(); paintB(`[data-b="${d.b}"]`); }
  if (d.say) { B.msg = d.say; drawBasket(); paintB(`[data-say="${d.say}"]`); }
});
bpanel.addEventListener('input', e => { if (e.target.id === 'bmsg') { B.msg = e.target.value; drawBasket(); } if (e.target.id === 'bmore') B.more = e.target.value; });
bitems.addEventListener('click', e => { const b = e.target.closest('.bi'); if (!b) return; toggle(b.dataset.i); paintB(); });
drawBasket(); paintB();

/* ---------- order ---------- */
const dlg = $('#dlg');
function mix() { const c = {}; for (let i = 0; i < size().n; i++) { const k = colorAt(i); c[k] = (c[k] || 0) + 1; } return Object.entries(c).sort((a, b) => b[1] - a[1]); }
function lines() {
  if (orderKind === 'basket') { const b = BASKETS[B.size], n = B.has.length, l = B.has.map(id => id === 'bear' ? `${B.bear} teddy bear` : item(id)[1].toLowerCase()), low = (t, k) => nm(t, k).toLowerCase();
    return [[`${b.name} gift basket, ${bLabel(b).toLowerCase()}`, '$' + b.price], [n ? `Inside (${n}): ${l.join(', ')}` : 'Inside: nothing picked yet', ''], ...(B.more.trim() ? [[`Also: ${B.more.trim()}`, '']] : []), [`${nm(PAPERS, B.paper)} paper, ${low(BOWS, B.bow)} bow`, ''], ...(B.msg.trim() ? [[`Card: "${B.msg.trim()}"`, '']] : [])]; }
  const s = size(), cols = s.from ? S.colors.map(c => nm(COLORS, c).toLowerCase()).join(', ') + ', mixed' : mix().map(([c, n]) => `${n} ${nm(COLORS, c).toLowerCase()}`).join(', ');
  return [[`${s.name} bouquet, ${roseCount()} roses`, `${s.from ? 'from ' : ''}$${basePrice()}`], [`Colors: ${cols}`, ''], [S.wrap === 'special' ? `Special print wrap (like Coach), ${nm(BOWS, S.bow).toLowerCase()} bow. Please send me photos of the prints and the price.` : `${nm(WRAPS, S.wrap)} wrap, ${nm(BOWS, S.bow).toLowerCase()} bow`, ''],
    ...EXTRAS.filter(e => S.ex[e[0]]).map(e => [e[1] + (e[0] === 'card' && S.msg.trim() ? `: "${S.msg.trim()}"` : ''), '+$' + e[2]])];
}
const amount = () => orderKind === 'basket' ? BASKETS[B.size].price : total(), from = () => orderKind !== 'basket' && size().from ? 'from ' : '';
const sum = () => `${from()}$${amount()}`;
function text() {
  const n = $('#f-name').value.trim(), d = $('#f-date').value, x = $('#f-notes').value.trim();
  const when = d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  return [`Hi! I'd like to order from your website:`, ...lines().map(l => `- ${l[0]}${/\$/.test(l[1]) ? ` (${l[1]})` : ''}`),
    `Total: ${sum()} (50% deposit: ${from()}${dollars(amount() / 2)})`, when && `Needed by: ${when}`, `Getting it: ${$('[name=get]:checked').value}`, n && `Name: ${n}`, x && `Notes: ${x}`].filter(Boolean).join('\n');
}
const mail = () => { $('#send-sms').href = `sms:+12675368998?&body=${encodeURIComponent(text())}`; $('#send-mail').href = `mailto:${MAIL}?subject=${encodeURIComponent(orderKind === 'basket' ? 'Gift basket order' : 'Bouquet order')}&body=${encodeURIComponent(text())}`; };
const NOTE = $('#dlg-note').textContent;
function open(kind) {
  orderKind = kind; $('#dlg-list').innerHTML = ''; lines().forEach(l => { const li = document.createElement('li'); l.forEach(t => { const s = document.createElement('span'); s.textContent = t; li.append(s); }); $('#dlg-list').append(li); });
  $('#dlg-total').innerHTML = sum().replace('$', '<i class="cur">$</i>'); $('#dlg-dep').textContent = `50% deposit to start: ${from()}${dollars(amount() / 2)}`;
  $('#dlg-note').textContent = NOTE; $('#dlg-copy').hidden = true;
  const t = new Date(); $('#f-date').min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; mail(); dlg.showModal();
}
$('#order').onclick = () => open('bouquet'); $('#bar-order').onclick = () => open(barKind); $('#order-basket').onclick = () => open('basket');
$('#f-name').oninput = $('#f-date').oninput = $('#f-date').onchange = $('#f-notes').oninput = mail; $$('[name=get]').forEach(r => r.onchange = mail);
$('#send-mail').addEventListener('click', mail); $('#send-sms').addEventListener('click', mail);
// close only on the dark backdrop (taps on the dialog's own padding used to close it) or the X; Enter in a field no longer closes it
dlg.addEventListener('click', e => { if (e.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
$('form', dlg).addEventListener('submit', e => e.preventDefault()); $('.x', dlg).onclick = () => dlg.close();
$('#send-ig').onclick = () => {
  const t = text();
  const ok = () => $('#dlg-note').textContent = 'Copied! In her Instagram chat, tap the message box, tap Paste, then send.';
  // copy failed: show the text so they can copy it by hand
  const manual = () => { const a = $('#dlg-copy'); a.value = t; a.hidden = false; a.focus(); a.select(); $('#dlg-note').textContent = 'Your browser blocked copying. Copy the text above, or use email instead.'; };
  const old = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; dlg.append(a); a.select(); a.setSelectionRange(0, t.length); let y = false; try { y = document.execCommand('copy'); } catch (e) { } a.remove(); y ? ok() : manual(); };
  navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old();
};

/* what motion.js needs to know */
window.SHB = { colors: () => S.colors, basketColors: () => ({ red: ['red', 'burgundy'], white: ['white', 'babypink'], royalblue: ['babyblue', 'royalblue'], babypink: ['babypink', 'white'], black: ['burgundy', 'red'] }[B.bow] || ['burgundy', 'babypink']) };

/* ---------- first paint + motion ---------- */
drawBreath(); drawWrap(); drawBow(); drawRoses(false); drawExtras(); paintPanel(); money();
$('#t-price').innerHTML = $('#bar-price').innerHTML = `<i class="cur">$</i>${total()}`;


const small = innerWidth < 781;
const spot = [[7, 20, 92, 0], [23, 9, 62, 3], [78, 12, 100, 4], [91, 34, 70, 1], [15, 52, 74, 6], [77, 50, 58, 7], [31, 78, 66, 9]], front = [[31, 88, 130, 2], [66, 78, 110, 10], [95, 8, 150, 11]];
// phone: petals only beside the bouquet, never on the word or the text block
const spotM = [[3, 30, 70, 0], [88, 31, 60, 3], [4, 57, 62, 6], [86, 55, 74, 7], [72, 41, 46, 9]], frontM = [[93, 45, 120, 11], [-7, 47, 96, 2]];
[[small ? spotM : spot, '.petals:not(.petals-front)', 0], [small ? frontM : front, '.petals-front', 1]].forEach(([l, sel, f]) => { $(sel).innerHTML = l.map(([x, y, w, k], i) => `<span data-d="${f ? 1.8 : .5 + (i % 3) * .3}" style="left:${x}%;top:${y}%;width:${small ? w * .55 : w}px;${f ? 'filter:blur(3px)' : ''}"><img src="${src('petal-' + k)}" alt="" style="rotate:${i * 47}deg"></span>`).join(''); });

if (!calm) {
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.from('.hero-bouquet', { y: 140, rotation: -5, opacity: 0, duration: 1.3, ease: 'power3.out' });
  gsap.from('.petals span', { y: -260, opacity: 0, duration: 1.8, ease: 'power2.out', stagger: .06 });
  $$('.petals img').forEach((p, i) => gsap.to(p, { y: i % 2 ? 22 : -22, rotation: '+=' + (i % 2 ? 24 : -20), duration: 3.4 + i * .3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
  const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-word', { yPercent: 26, ease: 'none', scrollTrigger: st });
  if (!small) gsap.to('.hero-bouquet', { rotation: 4, scale: .94, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { ...st } });
  $$('.petals span').forEach(s => gsap.to(s, { yPercent: 0, top: '+=' + s.dataset.d * 14 + '%', ease: 'none', scrollTrigger: { ...st } }));
  if (matchMedia('(hover:hover)').matches) { const q = $$('.petals').map(p => [gsap.quickTo(p, 'x', { duration: .9 }), gsap.quickTo(p, 'y', { duration: .9 })]); $('.hero').addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; q.forEach(([a, b], i) => { a(x * (i ? -70 : -26)); b(y * (i ? -50 : -18)); }); }); }
  ScrollTrigger.create({ trigger: '.stage', start: 'top 78%', once: true, onEnter: () => { A($$('.r>span', roses), [{ scale: 0, y: -70 }, { scale: 1, y: 0, duration: .65, ease: 'back.out(1.5)', stagger: .055 }]); gsap.from('.s-bow', { scale: 0, duration: .7, delay: .75, ease: 'back.out(2)' }); } });
  gsap.from('.make-row figcaption', { opacity: 0, y: 26, duration: .7, stagger: .25, scrollTrigger: { trigger: '.make-row', start: 'top 45%' } });
  ScrollTrigger.create({ trigger: bstage, start: 'top 78%', once: true, onEnter: () => { gsap.fromTo($$('.bi>span', bitems), { y: '-45%', scale: .7, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .65, ease: 'back.out(1.4)', stagger: .09 }); gsap.from('.b-bow', { scale: 0, duration: .7, delay: .6, ease: 'back.out(2)' }); } });
  // wait for the lazy ribbon image: GSAP reads the CSS translate (-58/-62% of its height) once, and a 0px-tall image locked it at 0
  const rib = $('.foot-ribbon'), ribGo = () => gsap.fromTo(rib, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  if (rib.complete && rib.naturalHeight) ribGo(); else rib.addEventListener('load', ribGo, { once: true });
}
const inView = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id));
  if (inView.size) { barKind = inView.has('bgrid') ? 'basket' : 'bouquet'; barKind === 'basket' ? bmoney() : money(); } $('#bar').classList.toggle('on', inView.size > 0); }, { rootMargin: '-45% 0px -45% 0px' });
$$('.build-grid').forEach(g => io.observe(g));

/* ---------- "have a picture?" : skip the builder, send a reference photo ---------- */
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $('#picture').classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe($('#picture'));
const idlg = $('#idea');
function itext() {
  const k = $('[name=ikind]:checked', idlg).value, n = $('#i-name').value.trim(), d = $('#i-date').value, bud = $('#i-budget').value.trim(), x = $('#i-notes').value.trim();
  const when = d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  return [`Hi! I'd like a ${k} like the picture I'm sending.`, bud && `Budget: ${/^\d/.test(bud) ? '$' + bud : bud}`, when && `Needed by: ${when}`, n && `Name: ${n}`, x && `Notes: ${x}`].filter(Boolean).join('\n');
}
const ilinks = () => { const t = itext(); $('#i-sms').href = `sms:+12675368998?&body=${encodeURIComponent(t)}`; $('#i-mail').href = `mailto:${MAIL}?subject=${encodeURIComponent('Idea for a ' + $('[name=ikind]:checked', idlg).value)}&body=${encodeURIComponent(t + '\n\n(Picture attached)')}`; };
$$('[data-idea]').forEach(b => b.onclick = () => { $(`[name=ikind][value="${b.dataset.idea === 'basket' ? 'gift basket' : 'bouquet'}"]`, idlg).checked = true; $('#i-note').textContent = "She'll reply with the price and when it can be ready."; $('#i-copy').hidden = true;
  const t = new Date(); $('#i-date').min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; ilinks(); idlg.showModal(); });
idlg.addEventListener('input', ilinks); idlg.addEventListener('change', ilinks); $('#i-sms').addEventListener('click', ilinks); $('#i-mail').addEventListener('click', ilinks);
$('form', idlg).addEventListener('submit', e => e.preventDefault()); $('.x', idlg).onclick = () => idlg.close();
idlg.addEventListener('click', e => { if (e.target !== idlg) return; const r = idlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) idlg.close(); });
$('#i-ig').onclick = () => {
  const t = itext(), ok = () => $('#i-note').textContent = 'Copied! In her Instagram chat: tap Paste, add your picture, then send.';
  const manual = () => { const a = $('#i-copy'); a.value = t; a.hidden = false; a.focus(); a.select(); $('#i-note').textContent = 'Your browser blocked copying. Copy the text above, or text her instead.'; };
  const old = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; idlg.append(a); a.select(); a.setSelectionRange(0, t.length); let y = false; try { y = document.execCommand('copy'); } catch (e) { } a.remove(); y ? ok() : manual(); };
  navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old();
};
})();
