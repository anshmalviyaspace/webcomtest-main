/* Webcom Media — lightweight native scroll + GSAP entrance details */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

function goTo(sel) {
  const el = $(sel); if (!el) return;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const h = a.getAttribute('href');
  e.preventDefault(); closeMenu();
  if (h === '#top' || h === '#') scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  else goTo(h);
}));

/* Nav + progress */
const nav = $('#nav'), bar = $('#progressBar');
let pageRange = 0, scrollFrame = 0;
const measurePage = () => { pageRange = Math.max(0, document.documentElement.scrollHeight - innerHeight); };
const updateScrollUI = () => {
  scrollFrame = 0;
  nav?.classList.toggle('scrolled', scrollY > 24);
  if (bar) bar.style.transform = `scaleX(${pageRange ? Math.min(1, scrollY / pageRange) : 0})`;
};
if (bar) {
  bar.style.width = '100%';
  bar.style.transformOrigin = 'left center';
}
measurePage();
addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI); }, { passive: true });
addEventListener('resize', () => { measurePage(); if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI); }, { passive: true });

/* Hero orbit responds softly to pointer movement on larger screens. */
const heroField = $('#hero'), heroConstellation = $('.hero-constellation');
if (heroField && heroConstellation && !reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  heroField.addEventListener('pointermove', event => {
    const rect = heroField.getBoundingClientRect();
    const shiftX = ((event.clientX - rect.left) / rect.width - .5) * -12;
    const shiftY = ((event.clientY - rect.top) / rect.height - .5) * -10;
    heroConstellation.style.setProperty('--hero-shift-x', `${shiftX.toFixed(1)}px`);
    heroConstellation.style.setProperty('--hero-shift-y', `${shiftY.toFixed(1)}px`);
  });
  heroField.addEventListener('pointerleave', () => {
    heroConstellation.style.setProperty('--hero-shift-x', '0px');
    heroConstellation.style.setProperty('--hero-shift-y', '0px');
  });
}

/* Split the existing hero headline into lightweight masked glyphs for its entrance. */
const heroMaskRows = [];
let heroMaskPlayed = false;
function playHeroMask() {
  if (heroMaskPlayed) return;
  heroMaskPlayed = true;
  heroMaskRows.forEach(row => row.classList.add('hero-mask-ready'));
  setTimeout(() => heroMaskRows.forEach(row => row.classList.remove('hero-mask-ready')), 1700);
}
if (!reduced) {
  $$('.big-title2 .row').forEach(row => {
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.trim() && !node.parentElement.closest('small')) nodes.push(node);
    }
    let glyphIndex = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      Array.from(node.nodeValue).forEach(char => {
        if (/\s/.test(char)) {
          fragment.append(document.createTextNode(char));
          return;
        }
        const glyph = document.createElement('span');
        glyph.className = 'hero-mask-char';
        glyph.style.setProperty('--glyph-index', glyphIndex++);
        glyph.textContent = char;
        fragment.append(glyph);
      });
      node.replaceWith(fragment);
    });
    heroMaskRows.push(row);
  });
}

/* CardNav (rise, stagger .12, bounce .2, speed 1) */
const cn = $('#cardnav'), cnMenu = $('#cnMenu'), cnPanel = cn?.querySelector('.cn-panel'), cnContent = $('#cnContent'), cnCards = $$('.cn-card');
let cnOpen = false;
const cnBarHeight = () => Number.parseFloat(getComputedStyle(cn).getPropertyValue('--cn-bar')) || 60;
function cnSet(open, play = true) {
  if (!cn || !cnMenu || !cnContent || !cnPanel) return;
  cnOpen = open;
  const barHeight = cnBarHeight();
  if (open) cn.setAttribute('data-open', ''); else cn.removeAttribute('data-open');
  cnMenu.setAttribute('aria-expanded', String(open));
  cnContent.hidden = !open;
  if (reduced || !hasGSAP) { cnPanel.style.height = open ? 'auto' : `${barHeight}px`; return; }
  if (open) {
    cnContent.hidden = false;
    const h = cnContent.offsetHeight;
    gsap.killTweensOf([cnPanel, cnCards]);
    gsap.set(cnPanel, { height: barHeight });
    gsap.to(cnPanel, { height: barHeight + h, duration: .55, ease: 'power3.out' });
    if (play && cnCards.length) gsap.fromTo(cnCards, { y: 26, scale: .97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .55, ease: 'power3.out', stagger: .12 });
  } else {
    gsap.killTweensOf([cnPanel, cnCards]);
    gsap.to(cnPanel, { height: barHeight, duration: .45, ease: 'power2.inOut', onComplete: () => { cnContent.hidden = true; cnPanel.style.height = ''; } });
  }
}
cnMenu?.addEventListener('click', () => cnSet(!cnOpen));
addEventListener('resize', () => {
  if (!cnOpen || !cnPanel || !cnContent) return;
  if (!hasGSAP) return;
  gsap.killTweensOf(cnPanel);
  gsap.set(cnPanel, { height: cnBarHeight() + cnContent.offsetHeight });
});
function closeMenu() { if (cnOpen) cnSet(false); }
document.addEventListener('pointerdown', e => { if (cnOpen && cn && !cn.contains(e.target)) cnSet(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); cnMenu?.focus?.(); } });
if (cn && !reduced && hasGSAP) gsap.fromTo(cnPanel, { clipPath: 'inset(0px 50% round 30px)', opacity: 0 }, { clipPath: 'inset(0px 0px round 18px)', opacity: 1, duration: .8, ease: 'power3.out', delay: .9 });

/* Loader — quiet */
window.__loaderDone = false;
(function () {
  const fill = $('#loadFill'), pct = $('#loadPct'); let p = 0;
  const iv = setInterval(() => {
    p = Math.min(100, p + 8 + Math.random() * 10); fill.style.width = p + '%'; pct.textContent = Math.round(p) + '%';
    if (p >= 100) {
      clearInterval(iv);
      setTimeout(() => { const l = $('#loader'); if (l && !window.__loaderDone) { window.__loaderDone = true; l.classList.add('done'); setTimeout(() => { l.remove(); playHeroMask(); }, 700); } }, 350);
    }
  }, 110);
})();
setTimeout(() => { const l = $('#loader'); if (l && !window.__loaderDone) { window.__loaderDone = true; l.classList.add('done'); setTimeout(() => { l.remove(); playHeroMask(); }, 700); } }, 3000);

/* Content reveals: one shared observer, with a light stagger and no per-item scroll triggers. */
if (!reduced && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('reveal-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => {
    const parts = el.children && el.children.length > 1 ? Array.from(el.children) : [el];
    el.classList.add('reveal-ready');
    parts.forEach((part, i) => {
      part.classList.add('reveal-part');
      part.style.setProperty('--reveal-delay', `${i * 80}ms`);
    });
    revealObserver.observe(el);
  });
}

/* StrokeText hero port (StrokeText props: #A78BFA solid 1.4, draw 1.6s, wipe left, stagger .05, hoverRedraw) */
(function buildStrokeText() {
  if (!hasGSAP) return;
  const STROKE = '#A78BFA', SW = 1.4, DRAW = 1.6, DELAY = 0.2, STAG = 0.05, FS = 96, LS = -3, DASH = Math.max(FS * 7, 200);
  const build = (wrap, wi) => {
    const text = wrap.dataset.text || '', fill = wrap.dataset.fill || 'currentColor';
    const id = 'st' + wi;
    const chars = Array.from(text);
    const tspan = (pre) => chars.map(c => `<tspan data-${pre}="${pre === 'fill-char' ? 0 : 1}">${c}</tspan>`).join('');
    wrap.innerHTML = `<svg aria-hidden="true"><defs><clipPath id="${id}-clip"><rect id="${id}-rect" x="0" y="0" width="0" height="0"/></clipPath></defs><text class="st-stroke" x="0" y="0" fill="none" stroke="${STROKE}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" font-size="${FS}" font-weight="${wrap.dataset.serif === '1' ? 400 : 600}" letter-spacing="${LS}">${tspan('stroke-char')}</text><text class="st-fill" x="0" y="0" fill="${fill}" font-size="${FS}" font-weight="${wrap.dataset.serif === '1' ? 400 : 600}" letter-spacing="${LS}" clip-path="url(#${id}-clip)">${tspan('fill-char')}</text></svg>`;
    const svg = wrap.querySelector('svg'), st = wrap.querySelector('.st-stroke'), fl = wrap.querySelector('.st-fill'), rect = wrap.querySelector('rect');
    let box;
    try { box = st.getBBox(); } catch { return null; }
    const pad = Math.max(SW, FS * 0.12);
    const vb = `${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}`;
    svg.setAttribute('viewBox', vb);
    svg.style.maxWidth = Math.min(box.width * 1, window.innerWidth * .92) + 'px';
    rect.setAttribute('x', box.x); rect.setAttribute('y', box.y); rect.setAttribute('width', 0); rect.setAttribute('height', box.height);
    const strokes = wrap.querySelectorAll('[data-stroke-char]');
    gsap.set(strokes, { strokeDasharray: DASH, strokeDashoffset: DASH, strokeOpacity: 1 });
    const frames = { start: { x: box.x, y: box.y, width: 0, height: box.height }, end: { x: box.x, y: box.y, width: box.width, height: box.height } };
    gsap.set(rect, { attr: frames.start });
    let tl;
    const play = () => {
      tl && tl.kill();
      gsap.killTweensOf([strokes, rect]);
      gsap.set(strokes, { strokeDasharray: DASH, strokeDashoffset: DASH, strokeOpacity: 1 });
      gsap.set(rect, { attr: frames.start });
      tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
      tl.to(strokes, { strokeDashoffset: 0, duration: DRAW, ease: 'power2.out', stagger: STAG }, 0);
      tl.to(rect, { attr: frames.end, duration: Math.max(.4, DRAW * .5), ease: 'power2.inOut' }, DRAW + DELAY);
      return tl;
    };
    return { play, get tl() { return tl; } };
  };
  const jobs = () => { const j = []; document.querySelectorAll('.stroke-wrap').forEach((w, i) => { const r = build(w, i); if (r) j.push(r); }); return j; };
  let started = false, jobList = [];
  const start = () => { if (started) return; started = true; jobList.forEach(j => j.play()); };
  const w0 = document.querySelector('.stroke-wrap');
  if (w0) { if (document.fonts?.ready) document.fonts.ready.then(() => { const j = jobs(); jobList = j; start(); }).catch(() => { jobList = jobs(); start(); }); else { jobList = jobs(); start(); } }
  const hero = document.querySelector('.hero');
  hero?.addEventListener('mouseenter', () => { jobList.forEach(j => { if (j.tl && j.tl.progress() >= 1) j.play(); }); });
})();

/* TextLoop port (wave, speed 90, tilt -8, pauseOnHover) */
(function loop() {
  const wrap = $('.tl-wrap');
  const path = document.getElementById('tlPath');
  const head = document.getElementById('tlHead'), tail = document.getElementById('tlTail');
  if (!wrap || !path || !head || !tail) return;
  let len = 0;
  try { len = path.getTotalLength(); } catch { return; }
  const unit = 'WEBCOM MEDIA ✦ ';
  const m = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  m.textContent = unit;
  m.setAttribute('style', 'font-size:46px;font-weight:800;letter-spacing:2px;text-transform:uppercase');
  m.setAttribute('visibility', 'hidden');
  m.setAttribute('aria-hidden', 'true');
  path.closest('svg').appendChild(m);
  let unitW = 0;
  try { unitW = m.getComputedTextLength(); } catch {}
  m.remove();
  const reps = unitW > 0 ? Math.max(1, Math.round(len / unitW)) : 4;
  const full = unit.repeat(reps);
  [head, tail].forEach(p => {
    p.textContent = full;
    const txt = p.closest('text');
    txt.setAttribute('textLength', len);
    txt.setAttribute('lengthAdjust', 'spacing');
  });
  let travel = 0, scale = 1, running = false;
  const wrapLen = v => ((v % len) + len) % len;
  const apply = () => { const o = wrapLen(travel); head.setAttribute('startOffset', o); tail.setAttribute('startOffset', o - len); };
  apply();
  let lastPaint = 0;
  const tick = (t, dt) => {
    if (t - lastPaint < 1 / 30) return;
    lastPaint = t;
    const s = Math.min(.05, dt ? dt / 1000 : 1 / 30);
    travel += 180 * scale * s;
    apply();
  };
  let raf = 0, previous = 0;
  const frame = now => {
    if (!running) return;
    tick(now, previous ? now - previous : 1000 / 30);
    previous = now;
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running && !reduced) { running = true; previous = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { if (running) { running = false; cancelAnimationFrame(raf); raf = 0; } };
  const hover = { s: 1 };
  const glide = h => {
    if (hasGSAP) gsap.to(hover, { s: h ? 0 : 1, duration: h ? .6 : .9, ease: h ? 'power2.out' : 'power2.inOut', overwrite: true, onUpdate: () => scale = hover.s });
    else scale = h ? 0 : 1;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop());
    io.observe(wrap);
  } else start();
  wrap.addEventListener('pointerenter', () => glide(true));
  wrap.addEventListener('pointerleave', () => glide(false));
})();

/* Services accordion */
$$('.svc').forEach(svc => {
  const head = svc.querySelector('.svc-head');
  const panel = svc.querySelector('.svc-body');
  if (!head || !panel) return;
  panel.inert = !svc.classList.contains('open');
  panel.setAttribute('aria-hidden', String(panel.inert));
  head.addEventListener('click', () => {
    const wasOpen = svc.classList.contains('open');
    $$('.svc').forEach(s => {
      s.classList.remove('open');
      const otherHead = s.querySelector('.svc-head');
      const otherPanel = s.querySelector('.svc-body');
      otherHead?.setAttribute('aria-expanded', 'false');
      if (otherPanel) { otherPanel.inert = true; otherPanel.setAttribute('aria-hidden', 'true'); }
    });
    if (!wasOpen) {
      svc.classList.add('open');
      head.setAttribute('aria-expanded', 'true');
      panel.inert = false;
      panel.setAttribute('aria-hidden', 'false');
    }
    ScrollTrigger?.refresh?.();
  });
});

/* AI demo — quiet */
const body = $('#termBody'), form = $('#termForm'), input = $('#termInput');
const aiSuggestions = $('#aiSuggestions');
function addMsg(role, content, allowMarkup = false) {
  if (!body) return null;
  const d = document.createElement('div');
  d.className = `msg ${role}`;
  const p = document.createElement('p');
  if (allowMarkup) p.innerHTML = content;
  else p.textContent = content;
  d.appendChild(p);
  body.appendChild(d);
  while (body.querySelectorAll('.msg').length > 36) body.querySelector('.msg')?.remove();
  body.scrollTop = body.scrollHeight;
  return d;
}
$$('.ai-shortcuts [data-prompt]').forEach(button => button.addEventListener('click', () => {
  if (!input || !form) return;
  input.value = button.dataset.prompt;
  form.requestSubmit();
}));
form?.addEventListener('submit', e => {
  e.preventDefault(); const v = input.value.trim(); if (!v) return;
  aiSuggestions?.remove();
  addMsg('user', v); input.value = '';
  const t = v.toLowerCase();
  const typing = addMsg('agent', `<span class="typing" aria-label="Writing a reply"><i></i><i></i><i></i></span>`, true);
  setTimeout(() => {
    typing.remove();
    let html;
    if (/book|call|meet|schedule/.test(t)) html = 'Happy to help. Email hello@webcommedia.in with a couple of times that work for you, and we’ll arrange a free 20-minute discovery call.';
    else if (/price|cost|budget|charge/.test(t)) html = 'We scope each project around its goals. Share what you’re looking to build and we’ll send a clear estimate in INR.';
    else if (/audit|funnel|seo|growth/.test(t)) html = 'Send your website address and we\u2019ll send back a short, free review with a few practical suggestions.';
    else if (/hi|hello|hey/.test(t)) html = 'Hello. I can share pricing, book a call, or start a free review. What would help most?';
    else html = `Thanks — noted. A strategist will reply within one business day. Meanwhile I can share pricing, book a call, or start a review.`;
    addMsg('agent', html);
  }, 900);
});

/* Clock + year */
const year = $('#year'), clock = $('#clock');
if (year) year.textContent = new Date().getFullYear();
function tick() { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
tick(); setInterval(tick, 30000);

/* Keep the desktop How We Work connector aligned with the real step artwork. */
(function alignProcessRoute() {
  const journey = document.querySelector('.pi-journey');
  const route = journey?.querySelector('.pi-route');
  const path = route?.querySelector('path');
  if (!journey || !route || !path) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    if (window.matchMedia('(max-width: 900px)').matches) return;

    const rows = Array.from(journey.querySelectorAll(':scope > .pi-row'));
    const box = journey.getBoundingClientRect();
    const width = journey.clientWidth;
    const height = journey.clientHeight;
    if (rows.length < 2 || !width || !height) return;

    route.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const points = rows.map(row => {
      const art = row.querySelector('.pi-art');
      const artBox = art.getBoundingClientRect();
      const rowBox = row.getBoundingClientRect();
      return {
        x: artBox.left + artBox.width / 2 - box.left,
        y: artBox.top + artBox.height / 2 - box.top,
        rowTop: rowBox.top - box.top,
        rowBottom: rowBox.bottom - box.top
      };
    });

    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const from = points[i];
      const to = points[i + 1];
      const midY = (from.rowBottom + to.rowTop) / 2;
      const directionX = Math.sign(to.x - from.x) || 1;
      const directionY = Math.sign(to.y - midY) || 1;
      const radius = Math.max(3, Math.min(22, Math.abs(to.x - from.x) * .08, Math.abs(midY - from.y) * .42, Math.abs(to.y - midY) * .42));
      d += ` L ${from.x.toFixed(1)} ${(midY - directionY * radius).toFixed(1)}`;
      d += ` Q ${from.x.toFixed(1)} ${midY.toFixed(1)} ${(from.x + directionX * radius).toFixed(1)} ${midY.toFixed(1)}`;
      d += ` L ${(to.x - directionX * radius).toFixed(1)} ${midY.toFixed(1)}`;
      d += ` Q ${to.x.toFixed(1)} ${midY.toFixed(1)} ${to.x.toFixed(1)} ${(midY + directionY * radius).toFixed(1)}`;
      d += ` L ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
    }
    path.setAttribute('d', d);
  };
  const schedule = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(journey);
    journey.querySelectorAll('.pi-row, .pi-art, .pi-t').forEach(el => resizeObserver.observe(el));
  }
  journey.addEventListener('transitionend', event => {
    if (event.propertyName === 'translate' || event.propertyName === 'transform') schedule();
  });
  window.addEventListener('resize', schedule, { passive: true });
  document.fonts?.ready.then(schedule).catch(() => {});
  schedule();
})();

addEventListener('load', () => { measurePage(); updateScrollUI(); ScrollTrigger?.refresh?.(); });
