/* Shared by every page: altitude from scroll, smooth sky colour, altimeter, altitude rail, route map, previous/next, ridges, snow and stars. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, body = document.body;
  const BASE = 1035, PEAK = 4808;   // Chamonix valley floor to the summit of Mont Blanc
  const FROM = +body.dataset.from || BASE, TO = +body.dataset.to || PEAK;
  const LINKEDIN = 'https://www.linkedin.com/in/yashasvi-anmol-244730187/';
  const fmt = n => Math.round(n).toLocaleString('en-US');

  /* every page, in the order you climb */
  const PAGES = [
    ['index.html', 'Home', 'Valley to summit', BASE],
    ['about.html', 'About', 'The valley', BASE],
    ['work.html', 'Work', 'The whole route', 1500],
    ['box-chair.html', 'The Box Chair', 'Camp I · Product design', 1500],
    ['sleeve.html', 'Sleeve', 'Camp II · Product design', 1900],
    ['visual-balance.html', 'Visual Balance', 'Camp III · Computational design', 2300],
    ['door-knob.html', 'Smart Door Knob', 'Camp IV · Vision and electronics', 2700],
    ['glyph-rally.html', 'Glyph Rally', 'Camp V · Game design', 3200],
    ['india-2040.html', 'India 2040', 'Camp VI · Foresight', 3700],
    ['misc.html', 'Misc', 'Summit ridge · Sketches and experiments', 4300]];
  const here = location.pathname.split('/').pop() || 'index.html';
  const idx = Math.max(0, PAGES.findIndex(p => p[0] === here));

  /* sky colour: one smooth curve from valley blue to summit night, so the zones blend with no seams */
  const KEYS = [[0, [36, 80, 127]], [.2, [28, 66, 112]], [.42, [20, 52, 96]], [.62, [14, 38, 76]], [.82, [10, 28, 58]], [1, [7, 20, 40]]];
  function colorAt(a) {
    const t = clamp((a - BASE) / (PEAK - BASE)), n = KEYS.length;
    let i = 0; while (i < n - 2 && t > KEYS[i + 1][0]) i++;
    const [t0, c0] = KEYS[i], [t1, c1] = KEYS[i + 1], h = t1 - t0, u = (t - t0) / h;
    const slope = (j, k) => { const a = KEYS[Math.max(0, j - 1)], b = KEYS[Math.min(n - 1, j + 1)]; return (b[1][k] - a[1][k]) / (b[0] - a[0]) };
    const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
    return 'rgb(' + [0, 1, 2].map(k => Math.round(clamp(h00 * c0[k] + h10 * h * slope(i, k) + h01 * c1[k] + h11 * h * slope(i + 1, k), 0, 255))).join(',') + ')';
  }
  /* alpine life zones */
  const ZONES = [[BASE, 'Montane'], [1800, 'Subalpine'], [2400, 'Alpine'], [3000, 'Nival']];
  const zoneAt = a => a >= PEAK - 40 ? 'Summit' : ZONES.filter(z => a >= z[0]).pop()[1] + ' zone';

  /* nav: current page, LinkedIn, route map */
  $$('.nav ul a').forEach(a => { if (a.getAttribute('href') === here || (a.dataset.group && body.dataset.group === a.dataset.group)) a.setAttribute('aria-current', 'page') });
  const sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.id = 'routeMap'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Route map');
  sheet.innerHTML = '<ol>' + PAGES.map(([h, n, s, d]) => `<li><a href="${h}"${h === here ? ' aria-current="page"' : ''}><i style="--c:${h === 'index.html' ? '#F3E86B' : '#A9D6E8'}"></i><div><b>${n}</b><br><span>${s}</span></div><span>${h === 'index.html' ? '1,035 → 4,808 m' : fmt(d) + ' m'}</span></a></li>`).join('') +
    `</ol><div class="foot"><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="about.html#contact">Email</a></div>`;
  body.appendChild(sheet);
  const mapBtn = $('#mapBtn');
  const openMap = o => { sheet.hidden = !o; mapBtn.setAttribute('aria-expanded', o); if (o) sheet.querySelector('a[aria-current], a').focus() };
  mapBtn.addEventListener('click', e => { e.stopPropagation(); openMap(sheet.hidden) });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { openMap(false); mapBtn.focus() } });
  document.addEventListener('click', e => { if (!sheet.hidden && !sheet.contains(e.target)) openMap(false) });

  /* previous / next: hides while you scroll down, comes back when you scroll up or reach the end */
  const prev = PAGES[idx - 1], next = PAGES[idx + 1] || PAGES[0];
  const pn = document.createElement('nav');
  pn.className = 'pn'; pn.setAttribute('aria-label', 'Previous and next page');
  pn.innerHTML = (prev ? `<a href="${prev[0]}" rel="prev">← <span>${prev[1]}</span></a>` : '') +
    `<a href="${next[0]}" rel="next">${next[0] === 'index.html' ? '<span>Back to the valley</span> ↺' : `<span>${next[1]}</span> <small>▲ ${fmt(next[3])} m</small> →`}</a>`;
  body.appendChild(pn);
  [prev, next].forEach(p => { if (p) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = p[0]; document.head.appendChild(l) } });

  /* altitude rail: summit at the top */
  const rail = document.createElement('div');
  rail.className = 'rail'; rail.setAttribute('aria-hidden', 'true');
  const ry = a => (1 - clamp((a - BASE) / (PEAK - BASE))) * 100;
  const grad = Array.from({ length: 11 }, (_, i) => `${colorAt(PEAK - (PEAK - BASE) * i / 10)} ${i * 10}%`).join(',');
  rail.innerHTML = `<i style="background:linear-gradient(${grad})"></i>` + [...ZONES, [PEAK, 'Summit']].map(([a, n]) => `<span style="top:${ry(a)}%">${n}</span>`).join('') + '<b></b>';
  body.appendChild(rail);
  const dot = rail.querySelector('b');

  /* ridgelines (midpoint displacement) and a canvas for stars and snow */
  const NS = 'http://www.w3.org/2000/svg';
  function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function ridgePts(seed, base, amp, rough, n = 128, W = 1600) {
    const r = rng(seed), v = new Array(n + 1).fill(0);
    v[0] = r(); v[n] = r(); let step = n, a = 1;
    while (step > 1) { const h = step / 2; for (let i = h; i < n; i += step) v[i] = (v[i - h] + v[i + h]) / 2 + (r() - .5) * a; a *= rough; step = h }
    const lo = Math.min(...v), hi = Math.max(...v);
    return v.map((x, i) => [i * W / n, base - (x - lo) / (hi - lo || 1) * amp]);
  }
  const f1 = x => x.toFixed(1);
  const pathFrom = (pts, bottom) => 'M0,' + bottom + ' ' + pts.map(p => 'L' + f1(p[0]) + ',' + f1(p[1])).join(' ') + ' L1600,' + bottom + ' Z';
  function snowFrom(pts, snowY, seed) {
    const r = rng(seed), top = [], bot = [];
    pts.forEach(([x, y]) => { const d = y < snowY ? (snowY - y) * (.42 + .38 * r()) : 0; top.push([x, y]); bot.push([x, y + d]) });
    return 'M' + top.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L') + ' L' + bot.reverse().map(p => f1(p[0]) + ',' + f1(p[1])).join(' L') + ' Z';
  }
  window.__ridge = { ridgePts, pathFrom, snowFrom, rng };
  const seed0 = [...here].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) & 0xffff;
  const ridges = document.createElement('div'); ridges.className = 'ridges'; ridges.setAttribute('aria-hidden', 'true');
  ridges.innerHTML = [[seed0 + 11, 300, 250, .52, 200, 'rgba(169,214,232,.13)', 'rgba(234,245,250,.22)', '14vh'], [seed0 + 23, 300, 190, .55, 245, 'rgba(7,20,40,.28)', 'rgba(234,245,250,.14)', '22vh'], [seed0 + 37, 300, 110, .5, 0, 'rgba(7,20,40,.5)', '', '30vh']]
    .map(([sd, base, amp, rough, sy, fill, snow, sink]) => {
      const pts = ridgePts(sd, base, amp, rough);
      return `<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" style="--sink:${sink}"><path d="${pathFrom(pts, 300)}" fill="${fill}"/>${sy ? `<path d="${snowFrom(pts, sy, sd + 1)}" fill="${snow}"/>` : ''}</svg>`;
    }).join('');
  const cv = document.createElement('canvas'); cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true');
  if (here !== 'index.html') body.prepend(ridges);
  body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, flakes = [], stars = [], alt = FROM, lastY = scrollY;
  function sizeSky() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.round(W * H / 14000)), r = rng(5);
    flakes = Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, r: .7 + r() * 1.9, v: 18 + r() * 34, s: r() * 6.28 }));
    stars = Array.from({ length: Math.round(W * H / 9000) }, () => { const y = r() * r() * H * .7; return { x: r() * W, y, r: .4 + r() * 1.1, a: .3 + .6 * (1 - y / (H * .7)), s: r() * 6.28 } });
  }
  function drawSky(dt) {
    ctx.clearRect(0, 0, W, H);
    const t = performance.now() / 1000;
    const night = clamp((alt - 2800) / 1400), snowing = clamp((alt - 2200) / 700) * (1 - clamp((alt - 4500) / 300) * .6);
    if (night > 0) for (const s of stars) {
      ctx.fillStyle = `rgba(234,245,250,${(s.a * night * (.75 + .25 * Math.sin(t * 1.3 + s.s))).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
    }
    if (snowing > 0) for (const f of flakes) {
      f.y += f.v * dt; f.x += Math.sin(t * .6 + f.s) * .35 - .15;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W } if (f.y < -4) f.y = H + 4;
      if (f.x < -4) f.x = W + 4;
      ctx.fillStyle = `rgba(240,248,252,${(.55 * snowing * (f.r / 2.6)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.29); ctx.fill();
    }
  }

  /* altitude from scroll */
  const gauge = $('#gauge');
  function update() {
    const y = scrollY, vh = innerHeight, max = Math.max(1, root.scrollHeight - vh);
    const p = clamp(y / max);
    alt = window.__altAt ? window.__altAt(y) : FROM + (TO - FROM) * p;
    root.style.setProperty('--sky', colorAt(alt));
    root.style.setProperty('--climb', p.toFixed(4));
    dot.style.top = ry(alt) + '%';
    if (gauge) gauge.innerHTML = `▲ ${fmt(alt)} m<small>${zoneAt(alt)}</small>`;
    const dy = y - lastY; lastY = y;
    if (dy) for (const f of flakes) f.y -= dy * (.1 + f.r * .08);
    pn.classList.toggle('away', dy > 4 && y > 200 && y < max - 160);
    if (reduce) drawSky(0);
  }
  let tick = false, last = 0, running = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update() }) } }, { passive: true });
  addEventListener('resize', () => { sizeSky(); update() });
  function loop(now) {
    if (document.hidden) { running = false; return }
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    drawSky(dt); requestAnimationFrame(loop);
  }
  function start() { if (!running && !reduce) { running = true; last = 0; requestAnimationFrame(loop) } }
  document.addEventListener('visibilitychange', start);
  sizeSky(); update(); start();
  window.__depth = { update, clamp, reduce, colorAt };  // shared helpers for page scripts

  /* sticky beats */
  const beatObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const b = e.target, box = b.closest('.sticky');
    $$('.beat', box).forEach(x => x.classList.toggle('on', x === b));
    if (b.dataset.show) $$('[data-key]', box).forEach(el => el.classList.toggle('show', el.dataset.key === b.dataset.show));
  }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.beat').forEach(b => beatObs.observe(b));

  /* copy email */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const el = document.getElementById(b.dataset.copy);
    const done = t => { b.textContent = t; setTimeout(() => b.textContent = 'Copy', 1600) };
    const sel = () => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); done('Selected') };
    try { navigator.clipboard.writeText(el.textContent).then(() => done('Copied'), sel) } catch (e) { sel() }
  }));
}
