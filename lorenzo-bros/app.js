/* Lorenzo & Bros: the lights come on in the house, you pick the jobs, the jobs go on one estimate. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = () => innerWidth < 781;
const MAIL = 'LorenzoandBrosHomeImprovement@gmail.com', IG = 'lorenzobrosllc';
// TODO(owner): Lorenzo's phone, digits only like '2155550123'. Once it's here the 'Text us' button and the phone 'Call' button turn on by themselves.
const PHONE = '';
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- one list of services, used by the cards on the page, the quiz and the message ---------- */
const SVC = [['kitchen', 'Kitchen'], ['bath', 'Bathroom'], ['paint', 'Painting'], ['floor', 'Floors'], ['stone', 'Counters'], ['plumb', 'Plumbing'], ['light', 'Electrical'], ['window', 'Windows'], ['deck', 'Decks'], ['brick', 'Brick and masonry'], ['walk', 'Steps and walkway'], ['other', 'Something else']];
const name = id => SVC.find(s => s[0] === id)[1];
// everything the person picked, wherever they picked it (kitchen picker, service cards, quiz)
const pick = new Set(), AN = {}; let kitLook = '';

// x, y, width, height of each room, in 1/1000 of the original picture
const ROOMS = [['kitchen', [539, 401, 194, 248]], ['bath', [539, 157, 194, 242]], ['living', [283, 401, 244, 248]], ['bed', [283, 157, 244, 242]], ['plumb', [289, 653, 214, 220]], ['elec', [516, 653, 214, 220]], ['deck', [747, 592, 208, 190]], ['walk', [42, 592, 224, 190]]];
const KK = 2.048, CW = 1884, CH = 1832, box = r => [(r[0] * KK - 82) / CW, (r[1] * KK - 112) / CH, r[2] * KK / CW, r[3] * KK / CH];
const room = id => ROOMS.find(r => r[0] === id);
const cam = $('#cam'), stage = $('#stage'), zones = $('#zones');

zones.innerHTML = ROOMS.map(([id, r]) => { const [x, y, w, h] = box(r), hh = h * CH, ww = w * CW, out = id === 'deck' || id === 'walk';
  return `<div aria-hidden="true" class="z${out ? ' out' : ''}" data-z="${id}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;--tilt:${(Math.atan(.25 * ww / hh / 1.1) * 57.3).toFixed(1)}deg">${out ? `<span class="was" style="background-image:url(img/was-${id}.webp)"></span>` : ''}<span class="new" style="background-size:${100 / w}% ${100 / h}%;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></span></div>`; }).join('');
const z = id => $(`[data-z="${id}"]`, zones);

/* ---------- dust: hangs in the light of the rooms, flies when a light comes on ---------- */
const cv = $('#dust'), g = cv.getContext('2d'); let W = 0, H = 0, bits = [], motes = [], seen = true;
const fit = () => { $$('.z', zones).forEach(e => e.style.setProperty('--zw', e.offsetWidth + 'px')); const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
new ResizeObserver(fit).observe(cam); fit(); new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(stage);
ROOMS.slice(0, 6).forEach(([id, r]) => { const [x, y, w, h] = box(r); for (let i = 0; i < 4; i++) motes.push({ x: x + w * Math.random(), y: y + h * Math.random(), b: [x, y, w, h], s: Math.random() * 6, v: .5 + Math.random() }); });
const ox = v => (v + .12) / 1.24, puff = (id, p) => { const [x, y, w, h] = box(room(id)[1]); for (let i = 0; i < 3; i++) { const v = Math.random(), px = x + w * Math.min(1, Math.max(0, p * 1.25 - .25 * v)); bits.push({ x: ox(px) * W, y: ox(y + h * v) * H, vx: (.2 + Math.random()) * 70, vy: -20 - Math.random() * 60, r: .8 + Math.random() * 2.2, t: 0, l: .6 + Math.random() * .7, c: Math.random() < .5 ? '255,246,226' : '214,178,128' }); } };
function tick(t, ms) {
  if (!seen) return; const dt = Math.min(.05, ms / 1000); g.clearRect(0, 0, W, H);
  for (const m of motes) { const [x, y, w, h] = m.b; m.y += dt * .006 * m.v; m.x += Math.sin(t * .6 + m.s) * dt * .006; if (m.y > y + h * .95) m.y = y + h * .06; if (m.x < x + w * .04) m.x = x + w * .95; if (m.x > x + w * .96) m.x = x + w * .05; g.fillStyle = `rgba(255,248,232,${.16 + .26 * Math.abs(Math.sin(t * .9 + m.s))})`; g.beginPath(); g.arc(ox(m.x) * W, ox(m.y) * H, .9 * (W / 900) + .35, 0, 7); g.fill(); }
  bits = bits.filter(b => b.t < b.l); for (const b of bits) { b.t += dt; b.vy += 190 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = `rgba(${b.c},${(1 - b.t / b.l) * .95})`; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
}
if (!calm) gsap.ticker.add(tick);

/* ---------- the lights come on room by room, once (the hero is a still product shot: nothing to tap) ---------- */
function wipe(id, dur, delay) { const e = z(id); if (calm) { e.style.setProperty('--p', 1); return; }
  gsap.to(e, { '--p': 1, duration: dur, delay, ease: 'power2.inOut', onUpdate() { puff(id, +getComputedStyle(e).getPropertyValue('--p')); },
    onComplete() { if (id !== 'deck' && id !== 'walk') gsap.fromTo($('.new', e), { filter: 'brightness(1.28)' }, { filter: 'brightness(1)', duration: .7, clearProps: 'filter' }); } }); }
ROOMS.forEach((r, i) => wipe(r[0], .9, calm ? 0 : 1 + i * .22));
gsap.to('#fix', { '--lit': 1, duration: calm ? 0 : 1.4, delay: calm ? 0 : .5, ease: 'power2.out' });

/* ---------- materials float around the house ---------- */
// name, x, y (share of the scene), size in px, depth, tilt, phone x, y, size (0 = not shown)
const F = [['marble', .16, .4, 236, 1.4, -6, .115, .36, 88], ['faucet', .84, .27, 168, 1.1, 8, .9, .3, 56], ['oak', .845, .66, 140, 1.8, 10, 0, 0, 0]];
let mx = 0, my = 0, pmx = 0, pmy = 0;
const floats = F.map((f, i) => { const e = document.createElement('div'); e.className = 'f'; e.innerHTML = `<img data-src="img/f-${f[0]}.webp" alt="">`; $('#ffront').append(e); return { f, e, x: .5, y: .5, s: 0, o: 0, t: i * 1.7 }; });
function drift(t, dt) {
  const P = phone(), SW = stage.clientWidth, SH = stage.clientHeight, side = !P && innerWidth < 1181, k = P ? 1 : Math.min(1.25, SW / 1440), ease = 1 - Math.exp(-dt * 3.4);
  pmx += (mx - pmx) * Math.min(1, dt * 3); pmy += (my - pmy) * Math.min(1, dt * 3);
  for (const o of floats) { const f = o.f, size = P ? f[8] || 70 : f[3] * k, rest = P ? f[6] : f[1]; let x = rest, y = P ? f[7] : f[2], s = 1, a = 1;
    if (!rest) { a = 0; x = .5; y = .1; } else if (side) { if (x < .4) a = 0; x = .4 + x * .6; s = .72; }
    o.x += (x - o.x) * ease; o.y += (y - o.y) * ease; o.s += (s - o.s) * ease; o.o += (a - o.o) * ease; o.e.style.width = size + 'px';
    if (a && !o.on) { o.on = 1; o.e.firstChild.src = o.e.firstChild.dataset.src; } if (!o.on) continue;
    const d = f[4], bob = Math.sin(t * .7 + o.t) * 9 * d, px = o.x * SW - size / 2 - pmx * 14 * d, py = o.y * SH - size / 2 + bob - pmy * 11 * d - (P ? 0 : scrollY * .16 * d);
    o.e.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${(f[5] + Math.sin(t * .5 + o.t * 2) * 5 + pmx * 3 * d).toFixed(2)}deg) scale(${o.s.toFixed(3)})`; o.e.style.opacity = o.o.toFixed(3); }
}
if (calm) { for (let i = 0; i < 90; i++) drift(0, .05); } else { gsap.ticker.add((t, ms) => { if (seen) drift(t, Math.min(.05, ms / 1000)); }); if (matchMedia('(hover:hover)').matches) $('#fix').addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }); }

/* ---------- design your kitchen: cabinet photo below, stone layer on top ---------- */
const CABS = [['navy', 'Navy'], ['green', 'Green'], ['white', 'White'], ['oak', 'Oak']], TOPS = [['marble', 'White marble'], ['black', 'Black marble'], ['warm', 'Warm stone']], K = { cab: 'navy', top: 'marble' }, kp = $('#kitpic');
const lookName = () => `${CABS.find(c => c[0] === K.cab)[1]} cabinets, ${TOPS.find(c => c[0] === K.top)[1].toLowerCase()} counters`;
const layer = (src, zi, on) => { const i = new Image(); i.alt = ''; i.src = `img/${src}${phone() ? '-s' : ''}.webp`; i.style.zIndex = zi; if (on) i.style.clipPath = 'inset(0 100% 0 0)'; kp.append(i); return i; };
let cabL = null, topL = null; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!cabL) cabL = layer('kit-' + K.cab, 1); } }, { rootMargin: phone() ? '250px' : '700px' }).observe(kp);
const named = () => { $('#kit-name').textContent = lookName(); };
const opts = (el, list, key, pre) => { el.innerHTML = list.map(([id, t]) => `<button type="button" role="radio" aria-checked="${K[key] === id}" aria-label="${t}" title="${t}" data-v="${id}" style="background-image:url(img/s-${pre}${id}.webp)"></button>`).join(''); named(); };
const sweep = (i, from, to, done) => calm ? (i.style.clipPath = to, done && done()) : gsap.fromTo(i, { clipPath: from }, { clipPath: to, duration: .95, ease: 'power2.inOut', onComplete: done });
const HID = 'inset(0% 100% 0% 0%)', ALL = 'inset(0% 0% 0% 0%)', GONE = 'inset(0% 0% 0% 100%)';
function setCab(v) { if (v === K.cab) return; K.cab = v; const old = cabL, n = cabL = layer('kit-' + v, 1, 1); n.decode().catch(() => {}).then(() => sweep(n, HID, ALL, () => old && old.remove())); opts($('#pick-cab'), CABS, 'cab', ''); }
function setTop(v) { if (v === K.top) return; K.top = v; const old = topL, n = topL = v === 'marble' ? null : layer('top-' + v, 2, 1); (n ? n.decode().catch(() => {}) : Promise.resolve()).then(() => { if (n) sweep(n, HID, ALL); if (old) sweep(old, ALL, GONE, () => old.remove()); }); opts($('#pick-top'), TOPS, 'top', 't-'); }
opts($('#pick-cab'), CABS, 'cab', ''); opts($('#pick-top'), TOPS, 'top', 't-');
[['#pick-cab', setCab], ['#pick-top', setTop]].forEach(([q, set]) => $(q).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.v); $(`[data-v="${b.dataset.v}"]`, $(q)).focus({ preventScroll: true }); }));
// the look they are looking at goes on the estimate, with the kitchen
$('#kit-go').onclick = () => { kitLook = lookName().toLowerCase(); pick.add('kitchen'); paint(); openDlg(true); };

/* ---------- service cards: each tap puts the job on the estimate (same ids and names as the quiz) ---------- */
const TILES = ['paint', 'floor', 'plumb', 'stone', 'light', 'deck', 'brick', 'window'], rail = $('#rail');
rail.innerHTML = TILES.map(id => `<button type="button" class="tile" data-t="${id}" aria-pressed="false"><img src="img/m-${id}.webp" width="820" height="820" loading="lazy" decoding="async" alt=""><span>${name(id)}</span></button>`).join('');
rail.addEventListener('click', e => { const b = e.target.closest('.tile'); if (!b) return; const id = b.dataset.t; pick.has(id) ? pick.delete(id) : pick.add(id); paint(); });
$('#all-go').onclick = () => openDlg(pick.size > 0);

let ready = false;
function paint() {
  const n = pick.size;
  $('#bar-t').textContent = n ? `${n} ${n === 1 ? 'job' : 'jobs'} on your estimate` : 'Takes 1 minute';
  $('#all-go').textContent = n ? `Get a free estimate for ${n === 1 ? 'this' : `these ${n}`}` : 'Get a free estimate';
  TILES.forEach(id => $(`[data-t="${id}"]`, rail).setAttribute('aria-pressed', pick.has(id)));
  if (ready) onScroll();
}
paint();

/* ---------- their real windows go in as you scroll ---------- */
const wp = $('#winpic');
const onScroll = () => { const r = wp.getBoundingClientRect(), vh = phone() ? innerHeight - 96 : innerHeight, w = Math.max(0, Math.min(1, phone() ? (vh - r.bottom) / Math.max(180, vh - r.height - innerHeight * .1) : (vh * .82 - r.top) / (r.height * .75))); wp.style.setProperty('--w', calm ? (w > .3 ? 1 : 0) : w.toFixed(3));
  if (!calm) { const kr = kp.parentNode.getBoundingClientRect(); if (kr.top < innerHeight && kr.bottom > 0) kp.style.transform = `translateY(${(kr.top / innerHeight * -5).toFixed(2)}%)`; $$('.tile', rail).forEach(e => { const q = e.getBoundingClientRect(); if (q.top < innerHeight && q.bottom > 0) e.firstChild.style.transform = `translateY(${((q.top + q.height / 2 - innerHeight / 2) / innerHeight * -14).toFixed(2)}%)`; }); }
  $('#bar').classList.toggle('up', (pick.size > 0 || scrollY > innerHeight * .25) && $('.end').getBoundingClientRect().top > innerHeight * .75); };
addEventListener('scroll', onScroll, { passive: true }); ready = true; onScroll();

/* ---------- before and after ---------- */
const JOBS = [['kitchen', 'Kitchen', 'Limerick', 1.393, 'New counters and marble backsplash around the same stove'], ['room', 'Paint, floor, patched walls, ceiling fan', '', .555, 'A red room with a worn floor, then grey walls and a new floor'], ['bath', 'Bathroom floor', 'Olney', 1.395, 'Old brown bathroom floor, then new grey tile floor'], ['walk', 'Paver joints refilled', 'Montgomery County', 1.392, 'A paver walkway with open gaps, then filled']];
$('#grid').innerHTML = JOBS.map(([id, t, p, r, alt]) => `<div class="job"><div class="ba" style="--r:${r}"><img src="img/${id}-a.webp" loading="lazy" decoding="async" alt="${alt}"><img class="b" src="img/${id}-b.webp" loading="lazy" decoding="async" alt=""><input type="range" min="0" max="100" step=".1" value="50" aria-label="${t}: slide between before and after"><span class="h"></span></div><p><b>${t}</b>${p ? `<span>${p}</span>` : ''}</p></div>`).join('');
$$('.ba').forEach(b => { const i = $('input', b), set = v => { b.style.setProperty('--c', v + '%'); i.value = v; }; i.addEventListener('input', () => { gsap.killTweensOf(b); set(i.value); });
  const at = e => { const r = b.getBoundingClientRect(); gsap.killTweensOf(b); set(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100))); }; let down = false;
  b.addEventListener('pointerdown', e => { down = true; b.setPointerCapture(e.pointerId); at(e); e.preventDefault(); i.focus({ preventScroll: true }); }); b.addEventListener('pointermove', e => down && at(e)); ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => down = false));
  if (!calm) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); set(88); gsap.to(b, { duration: 1.5, ease: 'power2.inOut', onUpdate() { set(88 - 46 * this.ratio); } }); }, { threshold: .45 }).observe(b); });

/* ---------- map: miles east and north of City Hall ---------- */
const T = [['South Philly', -.3, -2.5, 1, 'e'], ['Olney', 2.3, 5.9, 1, 'e'], ['Limerick', -18.9, 19.2, 1, 'e'], ['Montgomery County', -9.2, 11.7, 1, 'w'], ['Allentown', -16.2, 44.8, 0, 'e'], ['Reading', -40.3, 26.4, 0, 'e'], ['West Chester', -23.3, .6, 0, 's'], ['Doylestown', 1.9, 24.7, 0, 'e'], ['Bristol', 16.6, 10.2, 0, 'e'], ['Quakertown', -9.3, 33.8, 0, 'e']];
const A = { e: [2.6, 1.2, 'start'], w: [-2.6, 1.2, 'end'], n: [0, -3, 'middle'], s: [0, 5.4, 'middle'] };
$('#map').innerHTML = '<defs><radialGradient id="mg"><stop offset="0" stop-color="#FFB45C" stop-opacity=".42"/><stop offset=".45" stop-color="#8A4A3A" stop-opacity=".22"/><stop offset="1" stop-color="#1B2B5C" stop-opacity=".3"/></radialGradient></defs>' + [50, 35, 20].map(r => `<circle class="r ${r === 50 ? 'r5' : ''}" r="${r}"/>`).join('') + [20, 35, 50].map(r => `<text class="mi" x="${(r - 1.2) * .707}" y="${(r - 1.2) * .707}" text-anchor="end">${r} mi</text>`).join('') + T.map(([n, x, y, j, a]) => `<circle cx="${x}" cy="${-y}" r="${j ? 1.55 : .8}" fill="${j ? '#FFC27D' : '#A3ADC4'}"/>${j ? `<circle cx="${x}" cy="${-y}" r="3.4" fill="#FFB45C" opacity=".28"/>` : ''}<text x="${x + A[a][0]}" y="${-y + A[a][1]}" text-anchor="${A[a][2]}">${n}</text>`).join('');

/* ---------- estimate: 6 questions, then check and send ---------- */
const dlg = $('#dlg'), qb = $('#q-body');
const Q = [
  { id: 'size', h: 'How big is the job?', a: [['A small fix', 'A leak, a few boards, one wall'], ['One room', ''], ['A few rooms', ''], ['The whole house', '']] },
  { id: 'when', h: 'When do you want it done?', a: [['As soon as possible', ''], ['Within a month', ''], ['In 1 to 3 months', ''], ['Just getting prices', '']] },
  { id: 'own', h: 'Is it your place?', a: [['I own it', ''], ['I rent it', 'We may need to talk to the owner'], ['It is a business', '']] }];
const STEPS = ['svc', ...Q.map(q => q.id), 'zip', 'you', 'done']; let step = 0;
const digits = v => (v || '').replace(/\D/g, ''), tenDigits = v => { const d = digits(v); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };
const fmtPhone = v => { const d = tenDigits(v); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : (v || '').trim(); };
// ZIPs inside about 50 miles of Philadelphia: South Jersey, Bucks to Berks, Lehigh Valley, northern Delaware
const near = zip => { const p = +zip.slice(0, 3); return (p >= 80 && p <= 86) || (p >= 180 && p <= 181) || (p >= 189 && p <= 198); };
const jobs = () => SVC.filter(s => pick.has(s[0])).map(s => s[1] + (s[0] === 'kitchen' && kitLook ? ` (${kitLook})` : ''));
function text() { // the message the owner gets: what, how big, when, where, who to call
  const j = jobs();
  return ['Hi Lorenzo & Bros, I would like a free estimate.', '',
    ...(j.length > 1 ? ['Jobs:', ...j.map(x => `• ${x}`)] : [`Job: ${j[0] || '-'}`]),
    `Size: ${AN.size || '-'}`, `When: ${AN.when || '-'}`, `Property: ${AN.own || '-'}`, `ZIP: ${AN.zip || '-'}${AN.zip && !near(AN.zip) ? ' (outside the usual area)' : ''}`,
    ...(AN.note ? [`Notes: ${AN.note}`] : []), '',
    `Name: ${AN.name || '-'}`, `Phone: ${fmtPhone(AN.phone) || '-'}`, ...(AN.email ? [`Email: ${AN.email}`] : []), '', 'Sent from the Lorenzo & Bros website'].join('\n');
}
const err = (msg, el) => { const e = $('.err', qb); e.textContent = msg; e.hidden = !msg; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
function check() { // returns true when the step can move on; shows a plain message when it can't
  const s = STEPS[step]; $$('[aria-invalid]', qb).forEach(x => x.removeAttribute('aria-invalid'));
  if (s === 'svc' && !pick.size) return err('Pick at least one. Not sure? Pick "Something else".'), false;
  if (s === 'zip' && !/^\d{5}$/.test(AN.zip || '')) return err('Type the 5-digit ZIP code where the job is.', $('#q-zip')), false;
  if (s === 'you') {
    if ((AN.name || '').length < 2) return err('Type your name so we know who to ask for.', $('#q-name')), false;
    if (tenDigits(AN.phone).length !== 10) return err('Type a 10-digit phone number, like 215 555 0123.', $('#q-phone')), false;
    if (AN.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(AN.email)) return err('That email looks off. Fix it or leave it empty.', $('#q-email')), false;
  }
  return true;
}
const zipNote = () => { const n = $('#zip-note'); if (n) n.hidden = !(/^\d{5}$/.test(AN.zip || '') && !near(AN.zip)); };
function show(focus = true) {
  const s = STEPS[step], N = STEPS.length; $('#q-count').textContent = s === 'done' ? 'Last step: send it' : `Step ${step + 1} of ${N}`; $('#q-fill').style.width = `${(step + 1) / N * 100}%`;
  $('.q-back').hidden = step === 0; let html = '';
  const foot = (label, back) => `<p class="err" role="alert" hidden></p><div class="q-foot">${back ? `<button type="button" class="q-prev" data-prev>Back</button>` : `<button type="button" class="next" data-next>${label}</button>`}</div>`;
  if (s === 'svc') html = `<h3 tabindex="-1">What can we help with?</h3><p class="q-sub">Pick everything you need.</p><div class="cards">${SVC.map(([id, t]) => `<button type="button" class="card" data-s="${id}" aria-pressed="${pick.has(id)}" style="background-image:url(img/q-${id}.webp)"><span>${t}${id === 'kitchen' && kitLook ? `<small>${esc(kitLook)}</small>` : ''}</span></button>`).join('')}</div>${foot('Continue')}`;
  const q = Q.find(x => x.id === s);
  if (q) html = `<h3 tabindex="-1">${q.h}</h3><p class="q-sub">Tap one.</p><div class="opts">${q.a.map(([t, sm]) => `<button type="button" class="ans" data-a="${t}" aria-pressed="${AN[s] === t}"><span>${t}${sm ? `<small>${sm}</small>` : ''}</span></button>`).join('')}</div>${foot('', true).replace('q-foot', 'q-foot q-pfoot')}`;
  if (s === 'zip') html = `<h3 tabindex="-1">Where is the job?</h3><p class="q-sub">We work in Philadelphia and 50 miles around.</p><div class="fields"><label>ZIP code<input class="zip" id="q-zip" inputmode="numeric" pattern="[0-9]*" autocomplete="postal-code" maxlength="10" placeholder="19120" value="${esc(AN.zip)}" aria-describedby="zip-note"></label><p class="hint" id="zip-note" hidden>That looks outside our usual area. Send it anyway and we will tell you if we can come.</p></div>${foot('Continue')}`;
  if (s === 'you') html = `<h3 tabindex="-1">How do we reach you?</h3><p class="q-sub">We call or text to set up a time to see the job. Nothing else.</p><div class="fields"><label>Your name<input id="q-name" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="${esc(AN.name)}"></label><label>Phone<input id="q-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(215) 555-0123" enterkeyhint="next" value="${esc(AN.phone)}"></label><label>Email <em>Optional</em><input id="q-email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(AN.email)}"></label><label>Anything we should know? <em>Optional</em><textarea id="q-note" rows="2" maxlength="400" placeholder="Example: the sink leaks under the cabinet">${esc(AN.note)}</textarea></label></div>${foot('Review my request')}`;
  if (s === 'done') { const sub = `Free estimate request: ${SVC.filter(x => pick.has(x[0])).map(x => x[1]).join(', ')} (${AN.zip})`;
    const row = (k, v) => v ? `<li><span>${k}</span><b>${esc(v)}</b></li>` : '';
    html = `<h3 tabindex="-1">Check it, then send it</h3><p class="q-sub">Nothing is sent until you tap a button below.</p><ul class="sum">${row('Job', SVC.filter(x => pick.has(x[0])).map(x => x[1]).join(', '))}${pick.has('kitchen') ? row('Kitchen look', kitLook) : ''}${row('Size', AN.size)}${row('When', AN.when)}${row('Property', AN.own)}${row('ZIP', AN.zip + (near(AN.zip) ? '' : ' (outside usual area)'))}${row('Notes', AN.note)}${row('Name', AN.name)}${row('Phone', fmtPhone(AN.phone))}${row('Email', AN.email)}</ul>
      <div class="q-foot q-static">${PHONE ? `<a class="next" id="send-sms" href="sms:+1${PHONE}?&body=${encodeURIComponent(text())}">Text us the request</a>` : ''}<a class="next${PHONE ? ' ghost' : ''}" id="send-ig" href="https://ig.me/m/${IG}" target="_blank" rel="noopener">Send on Instagram</a><a class="next ghost" id="send-mail" href="mailto:${MAIL}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(text().replace(/\n/g, '\r\n'))}">Send by email</a><p class="note" id="note" role="status">Instagram: we copy your request, you paste it in the chat.</p></div>`; }
  qb.innerHTML = `<div class="q-in">${html}</div>`; qb.firstChild.style.display = 'contents'; qb.scrollTop = 0; zipNote(); if (focus) $('h3', qb).focus({ preventScroll: true });
}
const go = d => { if (d > 0 && !check()) return; step = Math.max(0, Math.min(STEPS.length - 1, step + d)); show(); };
qb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = STEPS[step];
  if (b.dataset.s) { const id = b.dataset.s; pick.has(id) ? pick.delete(id) : pick.add(id); b.setAttribute('aria-pressed', pick.has(id)); err(''); paint(); }
  if (b.dataset.a) { AN[s] = b.dataset.a; $$('.ans', qb).forEach(x => x.setAttribute('aria-pressed', x === b)); const at = step; setTimeout(() => { if (step === at && dlg.open) go(1); }, calm ? 0 : 260); }
  if ('next' in b.dataset) go(1); if ('prev' in b.dataset) go(-1); });
qb.addEventListener('input', e => { const t = e.target;
  if (t.id === 'q-zip') { const d = digits(t.value).slice(0, 5); if (t.value !== d) t.value = d; AN.zip = d; zipNote(); }
  if (['q-name', 'q-phone', 'q-email', 'q-note'].includes(t.id)) AN[t.id.slice(2)] = t.value.trim();
  if (t.getAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); err(''); } });
qb.addEventListener('focusout', e => { if (e.target.id === 'q-phone' && tenDigits(e.target.value).length === 10) e.target.value = AN.phone = fmtPhone(e.target.value); });
qb.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; e.preventDefault(); const f = $$('input,textarea', qb), i = f.indexOf(e.target);
  if (i < f.length - 1 && STEPS[step] === 'you') f[i + 1].focus(); else { const nx = $('[data-next]', qb); nx && nx.click(); } });
dlg.addEventListener('close', () => document.documentElement.classList.remove('q-open'));
$('.q-back').onclick = () => go(-1); $('[data-close]', dlg).onclick = () => dlg.close();
// toStart: opened from a place that just added jobs, so show the list first
function openDlg(toStart) { if (toStart || !pick.size) step = 0; show(false); document.documentElement.classList.add('q-open'); if (!dlg.open) dlg.showModal(); $('h3', qb).focus({ preventScroll: true }); }

/* ---------- sending ---------- */
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 6000); };
function copyOld(t) { // older browsers and iPhones that refuse the clipboard API
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; dlg.append(a); a.focus(); a.select(); a.setSelectionRange(0, t.length); let y = false; try { y = document.execCommand('copy'); } catch (_) { } a.remove(); return y; }
qb.addEventListener('click', e => {
  if (e.target.closest('#send-mail')) { $('#note').innerHTML = `Your email app should open with everything filled in. Just press Send.<br>No email app? Write to <a href="mailto:${MAIL}">${MAIL}</a>`; return; }
  if (!e.target.closest('#send-ig')) return; const t = text();
  const ok = () => { $('#note').textContent = 'Copied. In the Instagram chat, tap the message box, paste, and send.'; };
  const fail = () => { $('#note').innerHTML = 'Could not copy by itself. Press and hold the text below, copy it, and paste it in the Instagram chat.'; const old = $('.copybox', qb); if (old) old.remove(); const a = document.createElement('textarea'); a.className = 'copybox'; a.readOnly = true; a.value = t; a.rows = 8; $('#note').after(a); };
  if (copyOld(t)) ok(); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fail); else fail();
});
document.addEventListener('click', e => { if (e.target.closest('[data-open]')) openDlg(false); });
if (PHONE) { const c = $('#callnow'); c.href = `tel:+1${PHONE}`; c.hidden = false; }
new IntersectionObserver(([e]) => e.isIntersecting && $('#end').classList.add('on'), { threshold: .3 }).observe($('#end'));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
