/* Lorenzo & Bros: tap a room, it gets fixed, the job goes on the estimate. */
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
const K = 2.048, CW = 1884, CH = 1832, box = r => [(r[0] * K - 82) / CW, (r[1] * K - 112) / CH, r[2] * K / CW, r[3] * K / CH];
const room = id => ROOMS.find(r => r[0] === id), S = { at: null, done: new Set(), need: {} };
const cam = $('#cam'), stage = $('#stage'), zones = $('#zones'), panel = $('#panel'), whole = $('#whole');
let ready = false;
const TICK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

zones.innerHTML = ROOMS.map(([id, t, r]) => { const [x, y, w, h] = box(r), hh = h * CH, ww = w * CW;
  return `<button type="button" class="z" data-z="${id}" aria-label="Fix: ${t}" aria-pressed="false" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;--tilt:${(Math.atan(.25 * ww / hh / 1.1) * 57.3).toFixed(1)}deg"><span class="new" style="background-size:${100 / w}% ${100 / h}%;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></span><span class="pin"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.5v13M2.5 9h13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3 9.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`; }).join('');
const z = id => $(`[data-z="${id}"]`, zones);

/* ---------- dust: hangs in the light of the old rooms, flies when one gets fixed ---------- */
const cv = $('#dust'), g = cv.getContext('2d'); let W = 0, H = 0, bits = [], motes = [], seen = true;
const fit = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cam.clientWidth; H = cam.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
new ResizeObserver(fit).observe(cam); fit(); new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(stage);
ROOMS.slice(0, 6).forEach(([id, , r], n) => { const [x, y, w, h] = box(r); for (let i = 0; i < 9; i++) motes.push({ id, x: x + w * Math.random(), y: y + h * Math.random(), b: [x, y, w, h], s: Math.random() * 6, v: .5 + Math.random() }); });
const puff = (id, p) => { const [x, y, w, h] = box(room(id)[2]); for (let i = 0; i < 3; i++) { const v = Math.random(), px = x + w * Math.min(1, Math.max(0, p * 1.25 - .25 * v)); bits.push({ x: px * W, y: (y + h * v) * H, vx: (.2 + Math.random()) * 70, vy: -20 - Math.random() * 60, r: .8 + Math.random() * 2.2, t: 0, l: .6 + Math.random() * .7, c: Math.random() < .5 ? '255,246,226' : '214,178,128' }); } };
function tick(t, ms) {
  if (!seen) return; const dt = Math.min(.05, ms / 1000); g.clearRect(0, 0, W, H);
  for (const m of motes) { if (S.done.has(m.id)) continue; const [x, y, w, h] = m.b; m.y += dt * .006 * m.v; m.x += Math.sin(t * .6 + m.s) * dt * .006; if (m.y > y + h * .95) m.y = y + h * .06; if (m.x < x + w * .04) m.x = x + w * .95; if (m.x > x + w * .96) m.x = x + w * .05; g.fillStyle = `rgba(255,248,232,${.16 + .26 * Math.abs(Math.sin(t * .9 + m.s))})`; g.beginPath(); g.arc(m.x * W, m.y * H, .9 * (W / 700) + .35, 0, 7); g.fill(); }
  bits = bits.filter(b => b.t < b.l); for (const b of bits) { b.t += dt; b.vy += 190 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = `rgba(${b.c},${(1 - b.t / b.l) * .95})`; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
}
if (!calm) gsap.ticker.add(tick);

/* ---------- fixing a room ---------- */
function wipe(id, on, dur = 1.05, delay = 0) { const e = z(id); gsap.killTweensOf(e); if (calm) { e.style.setProperty('--p', on ? 1 : 0); return; }
  gsap.to(e, { '--p': on ? 1 : 0, duration: on ? dur : .55, delay, ease: on ? 'power2.inOut' : 'power2.out', onUpdate() { if (on) puff(id, +getComputedStyle(e).getPropertyValue('--p')); },
    onComplete() { if (on && id !== 'deck' && id !== 'walk') gsap.fromTo($('.new', e), { filter: 'brightness(1.28)' }, { filter: 'brightness(1)', duration: .7, clearProps: 'filter' }); } }); }
function look(id) { // move the camera to a room, or back to the whole house
  const on = !!id; stage.classList.toggle('zoomed', on); whole.hidden = !on; if (on && phone()) { const y = $('.intro').getBoundingClientRect().bottom + scrollY; if (scrollY < y - 4) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } let o = { x: 0, y: 0, scale: 1 };
  if (on) { const [x, y, w, h] = box(room(id)[2]), cw = cam.offsetWidth, ch = cam.offsetHeight, s = phone() ? Math.min(2.5, stage.clientWidth * .84 / (w * cw), stage.clientHeight * .86 / (h * ch)) : Math.min(2.05, stage.clientHeight * .7 / (h * ch)); o = { x: (.5 - x - w / 2) * cw * s, y: (.5 - y - h / 2) * ch * s - (cam.offsetTop + ch / 2 - stage.clientHeight / 2), scale: s }; }
  gsap.to(cam, { ...o, duration: calm ? 0 : .95, ease: 'power3.inOut' });
}
function fix(id) { stop(); S.at = id; const fresh = !S.done.has(id); S.done.add(id); z(id).classList.add('on'); z(id).setAttribute('aria-pressed', 'true'); look(id); if (fresh) wipe(id, true, 1.15, calm ? 0 : .55); paint(); }
function undo(id) { S.done.delete(id); delete S.need[id]; z(id).classList.remove('on'); z(id).setAttribute('aria-pressed', 'false'); wipe(id, false); S.at = null; look(); paint(); }
zones.addEventListener('click', e => { const b = e.target.closest('.z'); if (b) fix(b.dataset.z); });
whole.onclick = () => { S.at = null; look(); paint(); };

function paint(focus) {
  const n = S.done.size, at = S.at && room(S.at), left = panel.querySelector('.rooms')?.scrollLeft || 0;
  panel.innerHTML = `<div class="rooms" role="group" aria-label="Rooms">${ROOMS.map(([id, t]) => `<button type="button" data-r="${id}" aria-pressed="${S.done.has(id)}" ${S.at === id ? 'aria-current="true"' : ''}>${t}${S.done.has(id) ? TICK : ''}</button>`).join('')}</div>
    ${at ? `<div class="need"><h3>${at[1]}</h3><p class="hint">What does yours need? Pick any.</p><div class="chips">${at[3].map(c => `<button type="button" data-c="${c}" aria-pressed="${!!(S.need[S.at] || []).includes(c)}">${c}</button>`).join('')}</div></div>` : ''}
    <div class="go">${n ? `<button type="button" class="btn" data-open>Get my free estimate</button>` : ''}${at ? `<button type="button" class="txt" data-undo>Take this off</button>` : n < ROOMS.length ? `<button type="button" class="txt" data-all>Fix the whole house</button>` : `<button type="button" class="txt" data-reset>Start over</button>`}</div>`;
  const r = $('.rooms', panel); r.scrollLeft = left; const c = $('[aria-current]', r); if (c && phone()) r.scrollTo({ left: c.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
  if (focus) { const f = $(focus, panel); f && f.focus({ preventScroll: true }); }
  $('#bar-t').textContent = n ? `${n} ${n === 1 ? 'job' : 'jobs'} on your list` : 'No job too small'; if (ready) onScroll();
}
panel.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.r) { fix(d.r); const f = $(`[data-r="${d.r}"]`, panel); f && f.focus({ preventScroll: true }); }
  if (d.c) { const l = S.need[S.at] || (S.need[S.at] = []), i = l.indexOf(d.c); i < 0 ? l.push(d.c) : l.splice(i, 1); paint(`[data-c="${d.c}"]`); }
  if ('undo' in d) undo(S.at);
  if ('all' in d) { stop(); S.at = null; look(); ROOMS.filter(r => !S.done.has(r[0])).forEach((r, i) => { S.done.add(r[0]); z(r[0]).classList.add('on'); wipe(r[0], true, .9, i * .2); }); paint('[data-reset]'); }
  if ('reset' in d) { [...S.done].forEach(id => { z(id).classList.remove('on'); wipe(id, false); }); S.done.clear(); S.need = {}; paint('[data-all]'); }
});
paint();

/* show once how it works, until someone touches it */
let demo; const stop = () => { if (demo) { demo.kill(); demo = null; ROOMS.forEach(r => { if (!S.done.has(r[0])) wipe(r[0], false); }); } };
if (!calm) demo = gsap.timeline({ delay: 1.3, repeat: 1, repeatDelay: 1.2 }).call(() => wipe('kitchen', true)).call(() => { if (!S.done.has('kitchen')) wipe('kitchen', false); }, null, 2.7).call(() => wipe('bed', true), null, 3.6).call(() => { if (!S.done.has('bed')) wipe('bed', false); }, null, 6.3);
if (!calm && matchMedia('(hover:hover)').matches) { const px = gsap.quickTo(stage, 'x', { duration: 1.1, ease: 'power3' }), py = gsap.quickTo(stage, 'y', { duration: 1.1, ease: 'power3' }); $('#fix').addEventListener('pointermove', e => { px((e.clientX / innerWidth - .5) * -16); py((e.clientY / innerHeight - .5) * -10); }); }

/* ---------- their real windows go in as you scroll ---------- */
const wp = $('#winpic'), panes = $$('i', wp); panes.forEach(p => { const c = getComputedStyle(p), v = n => parseFloat(c.getPropertyValue(n)) / 100, w = v('--w'), h = v('--h'); p.style.background = `url(img/win-a.webp) ${v('--x') / (1 - w) * 100}% ${v('--y') / (1 - h) * 100}%/${100 / w}% ${100 / h}% no-repeat`; });
const onScroll = () => { const r = wp.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight * .55 + r.height * .5); panes.forEach((e, i) => e.classList.toggle('in', p > .5 + i * .12)); wp.classList.toggle('all', p > 1.02);
  $('#bar').classList.toggle('up', (S.done.size > 0 || scrollY > innerHeight * .25) && $('.end').getBoundingClientRect().top > innerHeight * .75); };
addEventListener('scroll', onScroll, { passive: true }); ready = true; onScroll();
// phones start with the light pictures, then swap to the sharp ones for zooming in
if (phone()) addEventListener('load', () => { const hi = ['old', 'new'].map(n => { const i = new Image(); i.src = `img/house-${n}.webp`; return i.decode(); }); Promise.all(hi).then(() => { $('.cam source').remove(); cam.classList.add('hi'); }).catch(() => {}); });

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
$('#map').innerHTML = [50, 35, 20].map(r => `<circle class="r ${r === 50 ? 'r5' : ''}" r="${r}"/>`).join('') + [20, 35, 50].map(r => `<text class="mi" x="${(r - 1.2) * .707}" y="${(r - 1.2) * .707}" text-anchor="end">${r} mi</text>`).join('') + T.map(([n, x, y, j, a]) => `<circle cx="${x}" cy="${-y}" r="${j ? 1.55 : .8}" fill="${j ? '#C4242C' : '#14203D'}"/><text x="${x + A[a][0]}" y="${-y + A[a][1]}" text-anchor="${A[a][2]}">${n}</text>`).join('');

/* ---------- estimate ---------- */
const dlg = $('#dlg'), val = s => $(s).value.trim(), rows = () => ROOMS.filter(r => S.done.has(r[0])).map(r => [r[1], (S.need[r[0]] || []).join(', ').toLowerCase()]);
function text() { const l = rows(), m = val('#f-more'), n = val('#f-name'), t = val('#f-town'); return `Hi! I'd like a free estimate.${l.length ? `\n${l.map(r => `- ${r[0]}${r[1] ? `: ${r[1]}` : ''}`).join('\n')}` : ''}${m ? `\nDetails: ${m}` : ''}${t ? `\nTown: ${t}` : ''}\nWhen: ${$('[name=when]:checked').value}${n ? `\nName: ${n}` : ''}`; }
const mail = () => $('#send-mail').href = `mailto:${MAIL}?subject=${encodeURIComponent('Free estimate')}&body=${encodeURIComponent(text())}`, NOTE = $('#note').textContent;
document.addEventListener('click', e => { if (!e.target.closest('[data-open]')) return; $('#dlg-list').innerHTML = rows().map(r => `<li><b>${r[0]}</b><span>${r[1]}</span></li>`).join(''); $('#note').textContent = NOTE; mail(); dlg.showModal(); });
dlg.addEventListener('input', mail); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('#send-ig').onclick = () => { const t = text(), ok = () => $('#note').textContent = 'Copied. Paste it in the message and add a photo of the job.';
  const old = () => { const a = document.createElement('textarea'); a.value = t; dlg.append(a); a.select(); let y = false; try { y = document.execCommand('copy'); } catch { } a.remove(); y ? ok() : $('#note').textContent = 'Could not copy on this browser. Use the email link instead.'; };
  navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old(); };
})();
