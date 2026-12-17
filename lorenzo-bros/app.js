/* Lorenzo & Bros: tap a room, the lights come on, the job goes on the estimate. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = () => innerWidth < 781;
const MAIL = 'LorenzoandBrosHomeImprovement@gmail.com';
// x, y, width, height of each room, in 1/1000 of the original picture
const ROOMS = [
  ['kitchen', 'Kitchen', [539, 401, 194, 248], ['Cabinets', 'Counters', 'Backsplash', 'Floor', 'Paint']],
  ['bath', 'Bathroom', [539, 157, 194, 242], ['Floor', 'Tile', 'Vanity', 'Plumbing', 'Paint']],
  ['living', 'Windows and walls', [283, 401, 244, 248], ['New windows', 'Drywall', 'Paint', 'Floor']],
  ['bed', 'Bedroom', [283, 157, 244, 242], ['Paint', 'Floor', 'Patch holes', 'Ceiling fan']],
  ['plumb', 'Plumbing', [289, 653, 214, 220], ['A leak', 'Pipes', 'Faucet or sink', 'Toilet']],
  ['elec', 'Electrical', [516, 653, 214, 220], ['Lights', 'Outlets', 'Ceiling fan', 'Panel']],
  ['deck', 'Deck', [747, 592, 208, 190], ['New deck', 'Loose boards', 'Railing', 'Stairs']],
  ['walk', 'Steps and walkway', [42, 592, 224, 190], ['Pavers', 'Front steps', 'Brick repair', 'Concrete']]];
const KK = 2.048, CW = 1884, CH = 1832, box = r => [(r[0] * KK - 82) / CW, (r[1] * KK - 112) / CH, r[2] * KK / CW, r[3] * KK / CH];
const room = id => ROOMS.find(r => r[0] === id), S = { at: null, done: new Set(), need: {}, extra: new Set(), look: '' };
const cam = $('#cam'), stage = $('#stage'), zones = $('#zones'), panel = $('#panel'), whole = $('#whole');
let ready = false;

zones.innerHTML = ROOMS.map(([id, t, r]) => { const [x, y, w, h] = box(r), hh = h * CH, ww = w * CW;
  return `<div aria-hidden="true" class="z${id === 'deck' || id === 'walk' ? ' out' : ''}" data-z="${id}"  style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;--tilt:${(Math.atan(.25 * ww / hh / 1.1) * 57.3).toFixed(1)}deg">${id === 'deck' || id === 'walk' ? `<span class="was" style="background-image:url(img/was-${id}.webp)"></span>` : ''}<span class="new" style="background-size:${100 / w}% ${100 / h}%;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></span><span class="pin"></span></div>`; }).join('');
const z = id => $(`[data-z="${id}"]`, zones);

/* ---------- dust: hangs in the light of the old rooms, flies when one gets fixed ---------- */
const cv = $('#dust'), g = cv.getContext('2d'); let W = 0, H = 0, bits = [], motes = [], seen = true;
const fit = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
new ResizeObserver(fit).observe(cam); fit(); new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(stage);
ROOMS.slice(0, 6).forEach(([id, , r], n) => { const [x, y, w, h] = box(r); for (let i = 0; i < 4; i++) motes.push({ id, x: x + w * Math.random(), y: y + h * Math.random(), b: [x, y, w, h], s: Math.random() * 6, v: .5 + Math.random() }); });
const ox = v => (v + .12) / 1.24, puff = (id, p) => { const [x, y, w, h] = box(room(id)[2]); for (let i = 0; i < 3; i++) { const v = Math.random(), px = x + w * Math.min(1, Math.max(0, p * 1.25 - .25 * v)); bits.push({ x: ox(px) * W, y: ox(y + h * v) * H, vx: (.2 + Math.random()) * 70, vy: -20 - Math.random() * 60, r: .8 + Math.random() * 2.2, t: 0, l: .6 + Math.random() * .7, c: Math.random() < .5 ? '255,246,226' : '214,178,128' }); } };
function tick(t, ms) {
  if (!seen) return; const dt = Math.min(.05, ms / 1000); g.clearRect(0, 0, W, H);
  for (const m of motes) { if (S.done.has(m.id)) continue; const [x, y, w, h] = m.b; m.y += dt * .006 * m.v; m.x += Math.sin(t * .6 + m.s) * dt * .006; if (m.y > y + h * .95) m.y = y + h * .06; if (m.x < x + w * .04) m.x = x + w * .95; if (m.x > x + w * .96) m.x = x + w * .05; g.fillStyle = `rgba(255,248,232,${.16 + .26 * Math.abs(Math.sin(t * .9 + m.s))})`; g.beginPath(); g.arc(ox(m.x) * W, ox(m.y) * H, .9 * (W / 900) + .35, 0, 7); g.fill(); }
  bits = bits.filter(b => b.t < b.l); for (const b of bits) { b.t += dt; b.vy += 190 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = `rgba(${b.c},${(1 - b.t / b.l) * .95})`; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
}
if (!calm) gsap.ticker.add(tick);

/* ---------- fixing a room ---------- */
function wipe(id, on, dur = 1.05, delay = 0) { const e = z(id); gsap.killTweensOf(e); if (calm) { e.style.setProperty('--p', on ? 1 : 0); return; }
  gsap.to(e, { '--p': on ? 1 : 0, duration: on ? dur : .55, delay, ease: on ? 'power2.inOut' : 'power2.out', onUpdate() { if (on) puff(id, +getComputedStyle(e).getPropertyValue('--p')); },
    onComplete() { if (on && id !== 'deck' && id !== 'walk') gsap.fromTo($('.new', e), { filter: 'brightness(1.28)' }, { filter: 'brightness(1)', duration: .7, clearProps: 'filter' }); } }); }
function look(id) { // move the camera to a room, or back to the whole house
  const on = !!id; stage.classList.toggle('zoomed', on); panel.classList.toggle('at', on); whole.hidden = !on; if (on && phone()) { const y = $('.intro').getBoundingClientRect().bottom + scrollY; if (scrollY < y - 4) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
  let o = { x: 0, y: 0, scale: 1 }; const SW = stage.clientWidth, SH = stage.clientHeight, side = !phone() && innerWidth < 1181;
  if (on) { const [x, y, w, h] = box(room(id)[2]), cw = cam.offsetWidth, ch = cam.offsetHeight, s = phone() ? Math.min(2.4, SW * .8 / (w * cw), SH * .74 / (h * ch)) : Math.min(2.3, SH * .6 / (h * ch), SW * .34 / (w * cw)), cx = cam.offsetLeft + cw / 2, cy = cam.offsetTop + ch / 2;
    o = { x: SW * (side ? .72 : .5) - cx - (x + w / 2 - .5) * cw * s, y: SH * (phone() ? .47 : .53) - cy - (y + h / 2 - .5) * ch * s, scale: s }; }
  gsap.to(cam, { ...o, duration: calm ? 0 : 1.15, ease: 'power3.inOut' }); gsap.to('.huge', { opacity: on ? .12 : 1, duration: .8 });
}
const glowUp = () => gsap.to('#fix', { '--lit': 1, duration: calm ? 0 : 1.4, delay: calm ? 0 : .5, ease: 'power2.out' });
function fix(id) { stop(); S.at = id; const fresh = !S.done.has(id); S.done.add(id); z(id).classList.add('on'); z(id).setAttribute('aria-pressed', 'true'); look(id); if (fresh) { wipe(id, true, 1.15, calm ? 0 : .6); glowUp(); } paint(); }
function undo(id) { S.done.delete(id); delete S.need[id]; z(id).classList.remove('on'); z(id).setAttribute('aria-pressed', 'false'); wipe(id, false); if (id === 'kitchen') S.look = ''; S.at = null; look(); glowUp(); paint(); }

whole.onclick = () => { S.at = null; look(); paint(); };

function paint() {
  const n = S.done.size + S.extra.size;
  $('#bar-t').textContent = n ? `${n} ${n === 1 ? 'job' : 'jobs'} on your list` : 'Takes 1 minute'; if (ready) { onScroll(); tiles(); }
}
panel.innerHTML = '<p>Kitchens, baths, floors, decks.<br>Philadelphia and 50 miles around.</p><button type="button" class="link" data-open>Get a free estimate</button>';
paint();

/* lights come on room by room, once */
const stop = () => {};
ROOMS.forEach((r, i) => wipe(r[0], true, .9, calm ? 0 : 1 + i * .22)); glowUp();

/* ---------- materials float around the house; the ones a room needs fly in when you fix it ---------- */
// name, x, y (share of the scene), size in px, depth, tilt, layer, phone x, y, size (0 = not on phones), rooms
const F = [['marble', .16, .4, 236, 1.4, -6, 1, .115, .36, 88, 'kitchen bath'], ['faucet', .84, .27, 168, 1.1, 8, 1, .9, .3, 56, 'kitchen bath plumb'], ['oak', .845, .66, 140, 1.8, 10, 1, 0, 0, 0, 'bed living deck'],
  ['roller', 0, 0, 200, .9, -14, 1, 0, 0, 0, 'bed living'], ['brick', 0, 0, 150, 1.2, 12, 1, 0, 0, 0, 'walk'], ['copper', 0, 0, 170, .9, 4, 1, 0, 0, 0, 'plumb'], ['lamp', 0, 0, 150, .8, 0, 1, 0, 0, 0, 'elec bed'], ['tile', 0, 0, 170, 1.4, 14, 1, 0, 0, 0, 'bath kitchen']];
const SLOT = [[.325, .24], [.675, .25], [.672, .78]], PSLOT = [[.1, .2], [.9, .22], [.9, .7]];
let mx = 0, my = 0, pmx = 0, pmy = 0;
const floats = F.map((f, i) => { const e = document.createElement('div'); e.className = 'f'; e.innerHTML = `<img data-src="img/f-${f[0]}.webp" alt="">`; (f[6] ? $('#ffront') : $('#fback')).append(e); return { f, e, x: .5, y: .5, s: 0, o: 0, t: i * 1.7 }; });
function drift(t, dt) {
  const P = phone(), SW = stage.clientWidth, SH = stage.clientHeight, side = !P && innerWidth < 1181, k = P ? 1 : Math.min(1.25, SW / 1440), slots = P ? PSLOT : SLOT; let n = 0; const ease = 1 - Math.exp(-dt * 3.4);
  pmx += (mx - pmx) * Math.min(1, dt * 3); pmy += (my - pmy) * Math.min(1, dt * 3);
  for (const o of floats) { const f = o.f, size = P ? f[9] || 70 : f[3] * k; const rest = P ? f[7] : f[1]; let x = rest, y = P ? f[8] : f[2], s = 1, a = 1; const mine = S.at && f[10].split(' ').includes(S.at);
    if (S.at) { if (mine && n < 3) { [x, y] = slots[n++]; if (side) x = .72 + (x - .5) * .75; s = P ? 1 : 1.12; } else { x = .5 + ((x || .5) - .5) * 1.7; y = .5 + ((y || .2) - .5) * 1.5; a = 0; s = .8; } } else if (!rest) { a = 0; x = .5; y = .1; } else if (side) { if (x < .4) a = 0; x = .4 + x * .6; s = .72; }
    o.x += (x - o.x) * ease; o.y += (y - o.y) * ease; o.s += (s - o.s) * ease; o.o += (a - o.o) * ease; o.e.style.width = size + 'px';
    if (a && !o.on) { o.on = 1; o.e.firstChild.src = o.e.firstChild.dataset.src; } if (!o.on) continue;
    const d = f[4], bob = Math.sin(t * .7 + o.t) * 9 * d, px = o.x * SW - size / 2 - pmx * 14 * d, py = o.y * SH - size / 2 + bob - pmy * 11 * d - (P ? 0 : scrollY * .16 * d);
    o.e.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${(f[5] + Math.sin(t * .5 + o.t * 2) * 5 + pmx * 3 * d).toFixed(2)}deg) scale(${o.s.toFixed(3)})`; o.e.style.opacity = o.o.toFixed(3); }
}
if (calm) { for (let i = 0; i < 90; i++) drift(0, .05); } else { gsap.ticker.add((t, ms) => { if (seen) drift(t, Math.min(.05, ms / 1000)); }); if (matchMedia('(hover:hover)').matches) $('#fix').addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }); }

/* ---------- design your kitchen: cabinet photo below, stone layer on top ---------- */
const CABS = [['navy', 'Navy'], ['green', 'Green'], ['white', 'White'], ['oak', 'Oak']], TOPS = [['marble', 'White marble'], ['black', 'Black marble'], ['warm', 'Warm stone']], K = { cab: 'navy', top: 'marble' }, kp = $('#kitpic');
const layer = (src, z, on) => { const i = new Image(); i.alt = ''; i.src = `img/${src}${phone() ? '-s' : ''}.webp`; i.style.zIndex = z; if (on) i.style.clipPath = 'inset(0 100% 0 0)'; kp.append(i); return i; };
let cabL = null, topL = null; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!cabL) cabL = layer('kit-' + K.cab, 1); } }, { rootMargin: phone() ? '250px' : '700px' }).observe(kp);
const named = () => { $('#kit-name').textContent = `${CABS.find(c => c[0] === K.cab)[1]} cabinets, ${TOPS.find(c => c[0] === K.top)[1].toLowerCase()}`; };
const opts = (el, list, key, pre) => { el.innerHTML = list.map(([id, t]) => `<button type="button" role="radio" aria-checked="${K[key] === id}" aria-label="${t}" title="${t}" data-v="${id}" style="background-image:url(img/s-${pre}${id}.webp)"></button>`).join(''); named(); };
const sweep = (i, from, to, done) => calm ? (i.style.clipPath = to, done && done()) : gsap.fromTo(i, { clipPath: from }, { clipPath: to, duration: .95, ease: 'power2.inOut', onComplete: done });
const HID = 'inset(0% 100% 0% 0%)', ALL = 'inset(0% 0% 0% 0%)', GONE = 'inset(0% 0% 0% 100%)';
function setCab(v) { if (v === K.cab) return; K.cab = v; const old = cabL, n = cabL = layer('kit-' + v, 1, 1); n.decode().catch(() => {}).then(() => sweep(n, HID, ALL, () => old && old.remove())); opts($('#pick-cab'), CABS, 'cab', ''); }
function setTop(v) { if (v === K.top) return; K.top = v; const old = topL, n = topL = v === 'marble' ? null : layer('top-' + v, 2, 1); (n ? n.decode().catch(() => {}) : Promise.resolve()).then(() => { if (n) sweep(n, HID, ALL); if (old) sweep(old, ALL, GONE, () => old.remove()); }); opts($('#pick-top'), TOPS, 'top', 't-'); }
opts($('#pick-cab'), CABS, 'cab', ''); opts($('#pick-top'), TOPS, 'top', 't-');
[['#pick-cab', setCab], ['#pick-top', setTop]].forEach(([q, set]) => $(q).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.v); $(`[data-v="${b.dataset.v}"]`, $(q)).focus({ preventScroll: true }); }));
const quiet = (id, on) => { if (on) S.done.add(id); else { S.done.delete(id); delete S.need[id]; } };
$('#kit-go').onclick = () => { S.look = `${CABS.find(c => c[0] === K.cab)[1].toLowerCase()} cabinets, ${TOPS.find(c => c[0] === K.top)[1].toLowerCase()} counters`; stop(); if (!S.done.has('kitchen')) quiet('kitchen', true); paint(); openDlg(); };

/* ---------- close-ups: each one goes on the estimate ---------- */
const TILES = [['paint', 'Painting'], ['floor', 'Floors'], ['plumb', 'Plumbing', 'plumb'], ['stone', 'Counters'], ['light', 'Electrical', 'elec'], ['deck', 'Decks', 'deck'], ['brick', 'Brick and masonry'], ['window', 'Windows']], rail = $('#rail');
rail.innerHTML = TILES.map(([id, t]) => `<button type="button" class="tile" data-t="${id}" aria-pressed="false"><img src="img/m-${id}.webp" loading="lazy" alt=""><span>${t}</span></button>`).join('');
function tiles() { TILES.forEach(([id, t, r]) => $(`[data-t="${id}"]`, rail).setAttribute('aria-pressed', r ? S.done.has(r) : S.extra.has(t))); }
rail.addEventListener('click', e => { const b = e.target.closest('.tile'); if (!b) return; stop(); const [, t, r] = TILES.find(x => x[0] === b.dataset.t); if (r) quiet(r, !S.done.has(r)); else S.extra.has(t) ? S.extra.delete(t) : S.extra.add(t); paint(); });

/* ---------- their real windows go in as you scroll ---------- */
const wp = $('#winpic');
const onScroll = () => { const r = wp.getBoundingClientRect(), vh = phone() ? innerHeight - 96 : innerHeight, w = Math.max(0, Math.min(1, phone() ? (vh - r.bottom) / Math.max(180, vh - r.height - innerHeight * .1) : (vh * .82 - r.top) / (r.height * .75))); wp.style.setProperty('--w', calm ? (w > .3 ? 1 : 0) : w.toFixed(3));
  if (!calm) { const kr = kp.parentNode.getBoundingClientRect(); if (kr.top < innerHeight && kr.bottom > 0) kp.style.transform = `translateY(${(kr.top / innerHeight * -5).toFixed(2)}%)`; $$('.tile', rail).forEach(e => { const q = e.getBoundingClientRect(); if (q.top < innerHeight && q.bottom > 0) e.firstChild.style.transform = `translateY(${((q.top + q.height / 2 - innerHeight / 2) / innerHeight * -14).toFixed(2)}%)`; }); }
  $('#bar').classList.toggle('up', (S.done.size + S.extra.size > 0 || scrollY > innerHeight * .25) && $('.end').getBoundingClientRect().top > innerHeight * .75); };
addEventListener('scroll', onScroll, { passive: true }); ready = true; onScroll();
// phones start with the light pictures, then swap to the sharp ones for zooming in
let sharp = false; const sharpen = () => { if (sharp || !phone()) return; sharp = true; const hi = ['old', 'new'].map(n => { const i = new Image(); i.src = `img/house-${n}.webp`; return i.decode(); }); Promise.all(hi).then(() => { $('.cam source').remove(); cam.classList.add('hi'); }).catch(() => {}); };
addEventListener('load', () => setTimeout(sharpen, 2500));

/* ---------- before and after ---------- */
const JOBS = [['kitchen', 'Kitchen', 'Limerick', 1.393, 'New counters and marble backsplash around the same stove'], ['room', 'Paint, floor, patched walls, ceiling fan', '', .555, 'A red room with a worn floor, then grey walls and a new floor'], ['bath', 'Bathroom floor', 'Olney', 1.395, 'Old brown bathroom floor, then new grey tile floor'], ['walk', 'Paver joints refilled', 'Montgomery County', 1.392, 'A paver walkway with open gaps, then filled']];
$('#grid').innerHTML = JOBS.map(([id, t, p, r, alt]) => `<div class="job"><div class="ba" style="--r:${r}"><img src="img/${id}-a.webp" loading="lazy" alt="${alt}"><img class="b" src="img/${id}-b.webp" loading="lazy" alt=""><input type="range" min="0" max="100" step=".1" value="50" aria-label="${t}: slide between before and after"><span class="h"></span></div><p><b>${t}</b>${p ? `<span>${p}</span>` : ''}</p></div>`).join('');
$$('.ba').forEach(b => { const i = $('input', b), set = v => { b.style.setProperty('--c', v + '%'); i.value = v; }; i.addEventListener('input', () => { gsap.killTweensOf(b); set(i.value); });
  const at = e => { const r = b.getBoundingClientRect(); gsap.killTweensOf(b); set(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100))); }; let down = false;
  b.addEventListener('pointerdown', e => { down = true; b.setPointerCapture(e.pointerId); at(e); e.preventDefault(); i.focus({ preventScroll: true }); }); b.addEventListener('pointermove', e => down && at(e)); ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => down = false));
  if (!calm) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const s = { v: 88 }; set(88); gsap.to(b, { duration: 1.5, ease: 'power2.inOut', onUpdate() { set(88 - 46 * this.ratio); } }); }, { threshold: .45 }).observe(b); });

/* ---------- map: miles east and north of City Hall ---------- */
const T = [['South Philly', -.3, -2.5, 1, 'e'], ['Olney', 2.3, 5.9, 1, 'e'], ['Limerick', -18.9, 19.2, 1, 'e'], ['Montgomery County', -9.2, 11.7, 1, 'w'], ['Allentown', -16.2, 44.8, 0, 'e'], ['Reading', -40.3, 26.4, 0, 'e'], ['West Chester', -23.3, .6, 0, 's'], ['Doylestown', 1.9, 24.7, 0, 'e'], ['Bristol', 16.6, 10.2, 0, 'e'], ['Quakertown', -9.3, 33.8, 0, 'e']];
const A = { e: [2.6, 1.2, 'start'], w: [-2.6, 1.2, 'end'], n: [0, -3, 'middle'], s: [0, 5.4, 'middle'] };
$('#map').innerHTML = '<defs><radialGradient id="mg"><stop offset="0" stop-color="#FFB45C" stop-opacity=".42"/><stop offset=".45" stop-color="#8A4A3A" stop-opacity=".22"/><stop offset="1" stop-color="#1B2B5C" stop-opacity=".3"/></radialGradient></defs>' + [50, 35, 20].map(r => `<circle class="r ${r === 50 ? 'r5' : ''}" r="${r}"/>`).join('') + [20, 35, 50].map(r => `<text class="mi" x="${(r - 1.2) * .707}" y="${(r - 1.2) * .707}" text-anchor="end">${r} mi</text>`).join('') + T.map(([n, x, y, j, a]) => `<circle cx="${x}" cy="${-y}" r="${j ? 1.55 : .8}" fill="${j ? '#FFC27D' : '#A3ADC4'}"/>${j ? `<circle cx="${x}" cy="${-y}" r="3.4" fill="#FFB45C" opacity=".28"/>` : ''}<text x="${x + A[a][0]}" y="${-y + A[a][1]}" text-anchor="${A[a][2]}">${n}</text>`).join('');

/* ---------- estimate ---------- */
const dlg = $('#dlg'), qb = $('#q-body');
const SVC = [['kitchen', 'Kitchen'], ['bath', 'Bathroom'], ['paint', 'Painting'], ['floor', 'Floors'], ['stone', 'Counters'], ['plumb', 'Plumbing'], ['light', 'Electrical'], ['window', 'Windows'], ['deck', 'Decks'], ['brick', 'Brick and masonry'], ['walk', 'Steps and walkway'], ['other', 'Something else']];
const MAP = { kitchen: 'kitchen', bath: 'bath', living: 'window', bed: 'paint', plumb: 'plumb', elec: 'light', deck: 'deck', walk: 'walk' }, TMAP = { paint: 'paint', floor: 'floor', stone: 'stone', brick: 'brick', window: 'window' };
const Q = [
  { id: 'size', h: 'How big is the job?', a: [['A small fix', 'A leak, a few boards, one wall'], ['One room', ''], ['A few rooms', ''], ['The whole house', '']] },
  { id: 'when', h: 'When do you want it done?', a: [['As soon as possible', ''], ['Within a month', ''], ['In 1 to 3 months', ''], ['Just getting prices', '']] },
  { id: 'own', h: 'Is it your place?', a: [['I own it', ''], ['I rent it', 'We may need to talk to the owner'], ['It is a business', '']] }];
const AN = { svc: new Set() }; let step = 0;
const STEPS = ['svc', ...Q.map(q => q.id), 'zip', 'you', 'done'];
const label = id => SVC.find(s => s[0] === id)[1];
function text() {
  const l = SVC.filter(s => AN.svc.has(s[0])).map(s => `• ${s[1]}${s[0] === 'kitchen' && S.look ? ` (${S.look})` : ''}`);
  return ['Hello Lorenzo & Bros,', '', 'I would like a free estimate for:', ...l, '', `Size: ${AN.size || '-'}`, `Timing: ${AN.when || '-'}`, `Property: ${AN.own || '-'}`, `ZIP: ${AN.zip || '-'}`, '', 'Thank you,', AN.name || '', AN.phone || '', AN.email || ''].join('\n').trim();
}
function show(focus = true) {
  const s = STEPS[step], n = STEPS.length - 1; $('#q-count').textContent = s === 'done' ? 'All set' : `Step ${step + 1} of ${n}`; $('#q-fill').style.width = `${Math.min(1, (step + (s === 'done' ? 0 : .35)) / n) * 100}%`;
  $('.q-back').hidden = step === 0 || s === 'done'; let html = '';
  if (s === 'svc') html = `<h3 tabindex="-1">What can we help with?</h3><p class="q-sub">Pick everything you need.</p><div class="cards">${SVC.map(([id, t]) => `<button type="button" class="card" data-s="${id}" aria-pressed="${AN.svc.has(id)}" style="background-image:url(img/q-${id}.webp)"><span>${t}</span></button>`).join('')}</div><div class="q-foot"><button type="button" class="next" data-next ${AN.svc.size ? '' : 'disabled'}>Continue</button></div>`;
  const q = Q.find(x => x.id === s);
  if (q) html = `<h3 tabindex="-1">${q.h}</h3><p class="q-sub">Tap one.</p><div class="opts">${q.a.map(([t, sm]) => `<button type="button" class="ans" data-a="${t}" aria-pressed="${AN[s] === t}"><span>${t}${sm ? `<small>${sm}</small>` : ''}</span></button>`).join('')}</div><div class="q-foot q-pfoot"><button type="button" class="q-prev" data-prev>Back</button></div>`;
  if (s === 'zip') html = `<h3 tabindex="-1">Where is the job?</h3><p class="q-sub">We work in Philadelphia and 50 miles around.</p><div class="fields"><label>ZIP code<input class="zip" id="q-zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="19120" value="${AN.zip || ''}"></label></div><div class="q-foot"><button type="button" class="next" data-next ${/^\d{5}$/.test(AN.zip || '') ? '' : 'disabled'}>Continue</button></div>`;
  if (s === 'you') html = `<h3 tabindex="-1">Where should we send your estimate?</h3><p class="q-sub">Last step. We only use this to reach you about this job.</p><div class="fields"><label>Your name<input id="q-name" autocomplete="name" value="${AN.name || ''}"></label><label>Phone<input id="q-phone" type="tel" inputmode="tel" autocomplete="tel" value="${AN.phone || ''}"></label><label>Email <em>Optional</em><input id="q-email" type="email" autocomplete="email" value="${AN.email || ''}"></label></div><div class="q-foot"><button type="button" class="next" data-next ${AN.name && (AN.phone || '').replace(/\D/g, '').length >= 10 ? '' : 'disabled'}>Get my free estimate</button></div>`;
  if (s === 'done') html = `<div class="done-mark"><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3 tabindex="-1">Thanks, ${(AN.name || '').split(' ')[0]}. One tap to send it.</h3><p class="q-sub">Here is your request.</p><ul class="sum"><li><span>Job</span><b>${SVC.filter(x => AN.svc.has(x[0])).map(x => x[1]).join(', ')}</b></li>${S.look && AN.svc.has('kitchen') ? `<li><span>Kitchen look</span><b>${S.look}</b></li>` : ''}<li><span>Size</span><b>${AN.size}</b></li><li><span>When</span><b>${AN.when}</b></li><li><span>ZIP</span><b>${AN.zip}</b></li></ul><div class="q-foot"><a class="next" id="send-ig" href="https://ig.me/m/lorenzobrosllc" target="_blank" rel="noopener">Send on Instagram</a><a class="next ghost" id="send-mail" href="mailto:${MAIL}?subject=${encodeURIComponent('Free estimate request - ' + AN.zip)}&body=${encodeURIComponent(text())}">Send by email</a><p class="note" id="note" role="status">On Instagram we copy your request, you paste it in the chat.</p></div>`;
  qb.innerHTML = `<div class="q-in">${html}</div>`; qb.firstChild.style.display = 'contents'; qb.scrollTop = 0; if (focus) $('h3', qb).focus({ preventScroll: true });
}
const go = d => { step = Math.max(0, Math.min(STEPS.length - 1, step + d)); show(); };
qb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const s = STEPS[step];
  if (b.dataset.s) { const id = b.dataset.s; AN.svc.has(id) ? AN.svc.delete(id) : AN.svc.add(id); b.setAttribute('aria-pressed', AN.svc.has(id)); $('[data-next]', qb).disabled = !AN.svc.size; }
  if (b.dataset.a) { AN[s] = b.dataset.a; $$('.ans', qb).forEach(x => x.setAttribute('aria-pressed', x === b)); setTimeout(() => go(1), calm ? 0 : 260); }
  if ('next' in b.dataset) go(1); if ('prev' in b.dataset) go(-1); });
qb.addEventListener('input', e => { const t = e.target, nx = $('[data-next]', qb);
  if (t.id === 'q-zip') { t.value = t.value.replace(/\D/g, ''); AN.zip = t.value; nx.disabled = !/^\d{5}$/.test(AN.zip); }
  if (t.id === 'q-name' || t.id === 'q-phone' || t.id === 'q-email') { AN[t.id.slice(2)] = t.value.trim(); nx.disabled = !(AN.name && (AN.phone || '').replace(/\D/g, '').length >= 10); } });
qb.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const nx = $('[data-next]', qb); if (nx && !nx.disabled) { e.preventDefault(); nx.click(); } } });
dlg.addEventListener('close', () => document.documentElement.classList.remove('q-open'));
$('.q-back').onclick = () => go(-1); $('[data-close]', dlg).onclick = () => dlg.close();
const openDlg = () => { S.done.forEach(id => MAP[id] && AN.svc.add(MAP[id])); S.extra.forEach(t => { const x = SVC.find(s => s[1] === t || (t === 'Decks' && s[0] === 'deck')); x && AN.svc.add(x[0]); });
  if (STEPS[step] === 'done') step = 0; show(false); document.documentElement.classList.add('q-open'); dlg.showModal(); $('h3', qb).focus({ preventScroll: true }); };
qb.addEventListener('click', e => { if (!e.target.closest('#send-ig')) return; const t = text(), ok = () => $('#note').textContent = 'Request copied. Paste it in the Instagram chat that just opened.';
  const old = () => { const a = document.createElement('textarea'); a.value = t; dlg.append(a); a.select(); let y = false; try { y = document.execCommand('copy'); } catch { } a.remove(); y ? ok() : $('#note').textContent = 'Could not copy here. Use Send by email instead.'; };
  navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old(); });
document.addEventListener('click', e => { if (e.target.closest('[data-open]')) openDlg(); });
new IntersectionObserver(([e]) => e.isIntersecting && $('#end').classList.add('on'), { threshold: .3 }).observe($('#end'));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
