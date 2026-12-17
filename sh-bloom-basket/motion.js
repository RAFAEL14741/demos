/* S.H Bloom: everything that keeps moving around the products. One loop, only runs for what is on screen. */
(() => {
if (!window.gsap || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
const $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
const cache = {}, pic = n => cache[n] || (cache[n] = Object.assign(new Image(), { src: `img/${n}.webp` }));
const ready = i => i.complete && i.naturalWidth;

/* scroll speed, smoothed: about -1..1 in normal use */
let lastY = scrollY, vel = 0, mx = 0, my = 0, pmx = 0, pmy = 0;
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

class Orbit {
  constructor(wrap, opt) {
    Object.assign(this, opt, { wrap, on: false, spin: 0, lean: 0, drops: [], fx: [] });
    this.sway = wrap.querySelector('.sway'); this.stage = wrap.querySelector('.stage');
    this.cv = ['back', 'front'].map(k => { const c = document.createElement('canvas'); c.className = 'fx fx-' + k; c.setAttribute('aria-hidden', 'true'); wrap.append(c); return c; });
    this.cx = this.cv.map(c => c.getContext('2d'));
    const n = innerWidth < 781 ? Math.round(opt.n * .7) : opt.n;
    // each petal rides its own loop around the product while slowly falling
    this.ps = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + (i % 3) * .4, y: (i * .618) % 1, r: .86 + (i * 37 % 10) / 10 * .3, s: .75 + (i * 53 % 10) / 10 * .55, w: .16 + (i * 29 % 10) / 10 * .12, f: i * 1.7, k: i % 3, c: null }));
    this.flies = Array.from({ length: opt.flies || 0 }, (_, i) => ({ t: i * 9.3, s: 1 - i * .22 }));
    new ResizeObserver(() => this.size()).observe(wrap); this.size();
    new IntersectionObserver(([e]) => this.on = e.isIntersecting).observe(wrap);
  }
  size() { const r = this.wrap.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); this.W = r.width; this.H = r.height; this.cv.forEach((c, i) => { c.width = r.width * d; c.height = r.height * d; this.cx[i].setTransform(d, 0, 0, d, 0, 0); this.cx[i].imageSmoothingQuality = 'high'; }); }
  petal(g, im, x, y, w, rot, flip, alpha) { if (!ready(im)) return; g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.scale(1, flip); const h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  burst(color) { for (let i = 0; i < 9; i++) this.drops.push({ c: color, k: i % 3, x: .5 + (Math.random() - .5) * .3, y: .34, vx: (Math.random() - .5) * .75, vy: -.28 - Math.random() * .3, r: Math.random() * TAU, vr: (Math.random() - .5) * 5, f: Math.random() * 6, s: .7 + Math.random() * .5, t: 0 }); if (this.drops.length > 40) this.drops.splice(0, this.drops.length - 40); }
  tick(t, dt) {
    const { W, H } = this, [B, F] = this.cx, small = innerWidth < 781, base = (small ? .062 : .07) * Math.min(W, 620), cs = this.colors();
    B.clearRect(0, 0, W, H); F.clearRect(0, 0, W, H);
    this.spin += dt * (.34 + vel * 2.6);
    const RX = Math.min(W * .4, H * .5), cy = H * .46;
    for (const p of this.ps) {
      p.y = (p.y + dt * (.035 + Math.max(0, -vel) * -.05 + Math.max(0, vel) * .12) * p.s + 1) % 1;
      const a = p.a + this.spin * (.8 + p.w), z = Math.sin(a), x = W / 2 + Math.cos(a) * RX * p.r + mx * z * 14, y = H * (-.08 + p.y * (small ? 1.16 : 1.02)) + z * H * .05 + Math.sin(t * .9 + p.f) * 7;
      // a petal changes color only when it is tucked behind, so you never see it switch
      if (!p.c || (z < -.75 && !cs.includes(p.c))) p.c = cs[Math.floor(p.f * 10) % cs.length];
      const edge = clamp(Math.min(p.y, 1 - p.y) * 9, 0, 1), near = (z + 1) / 2;
      this.petal(z < 0 ? B : F, pic(`pt-${p.c}-${p.k}`), x, y, base * p.s * (.62 + near * .62), p.f + t * p.w * 2.2 + z * .6, .35 + .65 * Math.abs(Math.cos(t * p.w * 3 + p.f)), edge * (.55 + near * .45));
    }
    this.drops = this.drops.filter(d => d.t < 2.6);
    for (const d of this.drops) { d.t += dt; d.vy += dt * .62; d.vx *= 1 - dt * .9; d.vy = Math.min(d.vy, .42); d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; this.petal(F, pic(`pt-${d.c}-${d.k}`), d.x * W + Math.sin(d.t * 4 + d.f) * 8, d.y * H, base * d.s, d.r, .4 + .6 * Math.abs(Math.cos(d.t * 4 + d.f)), clamp((2.6 - d.t) * 1.6, 0, 1)); }
    for (const b of this.flies) {
      const u = t * .42 + b.t + this.spin * .25, z = Math.sin(u), x = W / 2 + Math.cos(u) * RX * .98, y = cy + Math.sin(u * 1.9 + b.t) * H * .2 - H * .08, im = pic('butterfly'); if (!ready(im)) continue;
      const g = z < -.1 ? B : F, w = base * 1.25 * b.s * (.8 + (z + 1) * .18), h = w * im.naturalHeight / im.naturalWidth, flap = .28 + .72 * Math.abs(Math.sin(t * 7.5 + b.t));
      g.save(); g.translate(x, y); g.rotate(-Math.sin(u) * .5 + Math.cos(u * 1.9) * .2); g.scale(flap, 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    }
    // carried by the scroll: leans, then settles like something with weight
    const target = clamp(vel * -5.5, -6, 6) + Math.sin(t * .8 + this.phase) * .7 + pmx * 1.1; this.v = (this.v || 0) + (target - this.lean) * dt * 42; this.v *= Math.exp(-dt * 5.2); this.lean += this.v * dt;
    this.sway.style.transform = `rotate(${this.lean.toFixed(3)}deg)`;
    const r = this.wrap.getBoundingClientRect(), p = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1), dx = -this.lean * 1.5 + pmx * 5, dy = p * 16 + pmy * 4;
    this.stage.style.setProperty('--dx', dx.toFixed(2) + 'px'); this.stage.style.setProperty('--dy', dy.toFixed(2) + 'px'); this.stage.style.setProperty('--lean', this.lean.toFixed(2) + 'deg');
    this.stage.style.setProperty('--bob', (Math.sin(t * 1.3) * 3.2 - this.lean * 1.2).toFixed(2) + 'deg');
  }
}
const BL = window.SHB || {}, make = (sel, o) => { const w = document.querySelector(sel); return w && new Orbit(w, o); };
const bouquet = make('#build .stage-wrap', { n: 16, flies: 0, phase: 0, colors: () => BL.colors() }), gift = make('#baskets .stage-wrap', { n: 11, flies: 2, phase: 1.6, colors: () => BL.basketColors() });
BL.burst = c => bouquet.burst(c); BL.burstBasket = () => { const c = BL.basketColors(); gift.burst(c[0]); };

/* her real photos drift by on their own, quicker with the scroll; they wait while someone touches or points at them */
const row = document.querySelector('.real-row'); let half = 0, pos = 0, hold = 0, seen = false;
if (row) {
  const own = [...row.children]; own.forEach(i => i.loading = 'eager'); own.forEach(i => { const c = i.cloneNode(); c.alt = ''; c.setAttribute('aria-hidden', 'true'); row.append(c); }); row.classList.add('drift');
  const m = () => half = row.children[own.length].offsetLeft - row.children[0].offsetLeft; m(); new ResizeObserver(m).observe(row);
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(row);
  const wait = s => () => { hold = s; }; row.addEventListener('pointerenter', wait(1e9)); row.addEventListener('pointerleave', wait(.4)); row.addEventListener('touchstart', wait(1e9), { passive: true }); row.addEventListener('touchend', wait(2.5), { passive: true }); row.addEventListener('touchcancel', wait(2.5), { passive: true });
}

gsap.ticker.add((t, ms) => {
  const dt = Math.min(.05, ms / 1000) || .016, y = scrollY, raw = (y - lastY) / innerHeight / dt; lastY = y;
  vel += (clamp(raw * .55, -1.4, 1.4) - vel) * Math.min(1, dt * 7); pmx += (mx - pmx) * Math.min(1, dt * 4); pmy += (my - pmy) * Math.min(1, dt * 4);
  if (bouquet && bouquet.on) bouquet.tick(t, dt); if (gift && gift.on) gift.tick(t, dt);
  if (row && seen && half) { if (hold > 0) { hold -= dt; pos = row.scrollLeft; } else { pos += dt * (34 + Math.abs(vel) * 260); } if (pos >= half) pos -= half; if (hold <= 0) row.scrollLeft = pos; else if (row.scrollLeft >= half) row.scrollLeft -= half; }
});
})();
