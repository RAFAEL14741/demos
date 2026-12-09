(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width: 901px)').matches;
  const hasG = !!window.gsap;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Kitchen builder ---------- */
  const st = { shape: 'lshape', door: 'shaker', color: 'black' };
  const lab = { shape: 'L-shape', door: 'Shaker', color: 'Black' };
  const imgs = $$('.bd__img');
  let front = 0;
  const src = () => `img/cfg/${st.shape}-${st.door}-${st.color}-1200.webp`;
  const sends = $$('.bd__send');
  const shapeWord = { onewall: 'one-wall', galley: 'galley', lshape: 'L-shape', ushape: 'U-shape' };
  function sms() {
    const body = `Hi FMA, I'd like a ${shapeWord[st.shape]} kitchen with ${lab.color.toLowerCase()} ${lab.door.toLowerCase()} cabinets. Here's a photo of my kitchen:`;
    sends.forEach(a => { a.href = `sms:+12673673388?&body=${encodeURIComponent(body)}`; });
  }
  function swap() {
    const next = imgs[1 - front], cur = imgs[front];
    const url = src();
    const alt = `${lab.shape} kitchen with ${lab.color.toLowerCase()} ${lab.door.toLowerCase()} cabinets`;
    const show = () => {
      next.alt = alt; next.removeAttribute('aria-hidden');
      cur.alt = ''; cur.setAttribute('aria-hidden', 'true');
      next.classList.add('is-on'); cur.classList.remove('is-on'); front = 1 - front;
    };
    next.onload = show; next.onerror = show; next.src = url;
    if (next.complete && next.naturalWidth) show();
    $$('[data-o]').forEach(s => { s.textContent = lab[s.dataset.o]; });
    sms();
  }
  $$('.bd [data-k]').forEach(b => {
    b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (st[k] === b.dataset.v) return;
      $$(`.bd [data-k="${k}"]`).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      st[k] = b.dataset.v; lab[k] = b.dataset.l; swap();
    });
    b.addEventListener('pointerenter', () => {
      const t = { ...st, [b.dataset.k]: b.dataset.v };
      new Image().src = `img/cfg/${t.shape}-${t.door}-${t.color}-1200.webp`;
    }, { passive: true });
  });
  sms();

  /* ---------- odd spaces: arrows + count ---------- */
  const row = $('.ks__row--odd');
  if (row) {
    const cards = $$('.ks__o', row), [prev, next] = $$('.ks__arrow');
    $('.ks__total').textContent = cards.length;
    const step = () => cards[0].getBoundingClientRect().width + 20;
    const upd = () => {
      const first = Math.round(row.scrollLeft / step());
      const vis = Math.max(1, Math.round(row.clientWidth / step()));
      const b = $$('.ks__count b'); b[0].textContent = first + 1; b[1].textContent = Math.min(cards.length, first + vis);
      prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    };
    [prev, next].forEach(btn => btn.addEventListener('click', () => row.scrollBy({ left: +btn.dataset.d * step() * 2, behavior: 'smooth' })));
    row.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    row.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); row.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: 'smooth' }); } });
    row.tabIndex = 0; row.setAttribute('aria-label', 'Odd spaces, scroll sideways');
  }

  /* ---------- desktop bar ---------- */
  const bar = $('.bar'), hero = $('.hx');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => bar.classList.toggle('is-on', !e.isIntersecting), { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
  }

  if (!hasG || reduce) { root.classList.remove('js'); return; }

  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);
  const E = 'cubic-bezier(.2,.7,.1,1)';
  const ease = 'power3.out';

  /* Lenis, desktop only */
  if (desk && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const t = id.length > 1 && $(id);
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: id === '#top' ? 0 : -68, duration: 1.1 }); }
    }));
  }

  /* line reveal: hero + chapter titles only */
  const reveal = (el, opts = {}) => {
    const sp = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln-i' });
    gsap.set(el, { visibility: 'visible' });
    return gsap.from(sp.lines, { yPercent: 105, duration: .9, ease, stagger: .08, ...opts });
  };

  /* HERO: measure lines draw, labels pop */
  document.fonts.ready.then(() => {
    const tl = gsap.timeline({ delay: .15 });
    const dims = $$('.hx__dim .dm');
    dims.forEach((g, i) => {
      const at = i * .22;
      tl.from($$('.tk', g), { drawSVG: '50% 50%', duration: .35, ease: 'power2.out' }, at)
        .from($('.ln', g), { drawSVG: '50% 50%', duration: 1.1, ease: 'power2.inOut' }, at + .15)
        .from($('.lb', g), { scale: .6, opacity: 0, transformOrigin: '50% 50%', duration: .45, ease: 'back.out(2)' }, at + 1.05);
    });
    tl.add(reveal($('.hx__h1'), { duration: 1.1 }), .25)
      .fromTo('.hx__kicker, .hx__copy, .hx__ctas', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7, ease, stagger: .08 }, .55);

    /* chapter titles */
    $$('.js-lines').forEach(el => {
      if (el.classList.contains('hx__h1')) return;
      const tw = reveal(el); tw.pause();
      ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true, onEnter: () => tw.play() });
    });
    ScrollTrigger.refresh();
  });

  /* chapter measures draw from both ends */
  $$('.ch').forEach(ch => {
    const [a, b] = $$('.ch__line', ch);
    gsap.set([a, b], { scaleX: 0 });
    gsap.set($('.ch__label', ch), { opacity: 0 });
    ScrollTrigger.create({ trigger: ch, start: 'top 88%', once: true, onEnter: () => {
      gsap.to([a, b], { scaleX: 1, duration: 1, ease: 'power2.inOut' });
      gsap.to($('.ch__label', ch), { opacity: 1, duration: .4, delay: .7 });
    }});
  });

  /* odd spaces: measure the empty space, then the cabinets fill it */
  $$('.ks__o').forEach(card => {
    const g = $('.dm', card), c = $('.ks__c', card);
    gsap.set($$('line', g), { drawSVG: '50% 50%' });
    gsap.set($('.lb', g), { opacity: 0, scale: .6, transformOrigin: '50% 50%' });
    const tl = gsap.timeline({ paused: true })
      .to($$('.tk', g), { drawSVG: '0% 100%', duration: .3 })
      .to($('.ln', g), { drawSVG: '0% 100%', duration: .9, ease: 'power2.inOut' }, .1)
      .to($('.lb', g), { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' }, .85)
      .to(c, { opacity: 1, duration: .8, ease: 'power1.inOut' }, 1.5);
    new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { tl.play(); ob.disconnect(); } }), { threshold: .55 }).observe(card);
  });

  /* how it works: the drawing gets measured */
  const hd = $$('.hw__dim .dm');
  hd.forEach(g => { gsap.set($$('line', g), { drawSVG: '50% 50%' }); gsap.set($('.lb', g), { opacity: 0 }); });
  ScrollTrigger.create({ trigger: '.hw__draw', start: 'top 75%', once: true, onEnter: () => {
    hd.forEach((g, i) => gsap.timeline({ delay: i * .3 })
      .to($$('line', g), { drawSVG: '0% 100%', duration: 1, ease: 'power2.inOut' })
      .to($('.lb', g), { opacity: 1, duration: .35 }, .8));
  }});

  /* how it works: the rule measures across the steps */
  const steps = $('.hw__steps');
  gsap.set(steps, { '--p': 0 });
  gsap.set($$('.hw__s > *:not(.hw__tick)', steps), { opacity: 0, y: 12 });
  ScrollTrigger.create({ trigger: steps, start: 'top 80%', once: true, onEnter: () => {
    gsap.to(steps, { '--p': 1, duration: 1.4, ease: 'power2.inOut' });
    gsap.to($$('.hw__s', steps).map(s => $$(':scope > *:not(.hw__tick)', s)), { opacity: 1, y: 0, duration: .6, ease, stagger: .18, delay: .3 });
  }});

  /* ending: one door close on the lockup */
  const L = $('.en__door--l'), R = $('.en__door--r'), logo = $('.en__logo');
  gsap.set(L, { rotationY: -104 }); gsap.set(R, { rotationY: 104 }); gsap.set([logo, ...$$('.en__seam')], { opacity: 0 });
  ScrollTrigger.create({ trigger: '.en__cab', start: 'top 70%', once: true, onEnter: () => {
    gsap.timeline()
      .to([L, R], { rotationY: 0, duration: 1.15, ease: 'power3.inOut' })
      .to([L, R], { rotationY: (i) => i ? -1.2 : 1.2, duration: .12, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      .to([logo, ...$$('.en__seam')], { opacity: 1, duration: .6, ease: 'power1.out' }, '-=.05');
  }});
})();
