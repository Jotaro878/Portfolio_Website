/* Home page: the ridgeline climb at the top, the word-by-word intro, the sideways project rail and the summit. */
{
  const { clamp, reduce } = window.__depth;
  const { ridgePts, pathFrom, snowFrom, rng } = window.__ridge;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e };
  const f1 = x => x.toFixed(1);
  function gradDef(svg, id, a, b) {
    const d = svgEl('defs', {}), g = svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 });
    g.appendChild(svgEl('stop', { offset: 0, 'stop-color': a })); g.appendChild(svgEl('stop', { offset: 1, 'stop-color': b }));
    d.appendChild(g); svg.appendChild(d);
  }

  /* hero ridgelines, far to near */
  const layers = [
    { seed: 11, base: 430, amp: 360, rough: .52, snowY: 235, fill: '#86B6D2', fill2: '#6E9FC0', snow: '#F7F4D8', h: '62vh', ty: '8vh', s: .04, z: 2 },
    { seed: 23, base: 480, amp: 300, rough: .55, snowY: 295, fill: '#5487B2', fill2: '#3F6F9A', snow: '#E4F0F6', h: '52vh', ty: '5vh', s: .12, z: 3 },
    { seed: 37, base: 520, amp: 250, rough: .5, snowY: 365, fill: '#2C5886', fill2: '#21466F', snow: '#D3E5EF', h: '42vh', ty: '0vh', s: .24, z: 4 },
    { seed: 51, base: 540, amp: 200, rough: .58, snowY: 432, fill: '#17345E', fill2: '#0F2647', snow: '#C3DAE7', h: '32vh', ty: '-4vh', s: .42, z: 5 },
    { seed: 7, base: 580, amp: 120, rough: .42, fill: '#F4FAFC', fill2: '#EAF5FA', h: '18vh', ty: '-84vh', s: .2, z: 7, front: true }];
  const stage = document.getElementById('heroStage');
  layers.forEach((L, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'layer' + (L.front ? ' front' : '');
    wrap.style.cssText = `--h:${L.h};--ty:${L.ty};--s:${L.s};z-index:${L.z}`;
    const svg = svgEl('svg', { viewBox: '0 0 1600 600', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true' });
    gradDef(svg, 'lg' + i, L.fill, L.fill2);
    const pts = ridgePts(L.seed, L.base, L.amp, L.rough);
    svg.appendChild(svgEl('path', { d: pathFrom(pts, 600), fill: `url(#lg${i})` }));
    if (L.snowY) svg.appendChild(svgEl('path', { d: snowFrom(pts, L.snowY, L.seed + 1), fill: L.snow }));
    wrap.appendChild(svg); stage.appendChild(wrap);
  });
  /* stars above the ridges */
  {
    const s = document.getElementById('stars'), r = rng(4);
    s.setAttribute('viewBox', '0 0 1000 400'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    for (let i = 0; i < 90; i++) { const y = r() * r() * 400; s.appendChild(svgEl('circle', { cx: f1(r() * 1000), cy: f1(y), r: f1(.5 + r() * 1.3), fill: '#EAF5FA', 'fill-opacity': f1(.25 + .6 * (1 - y / 400)) })) }
  }
  /* ridge dividers between sections, and the final ridge at the summit */
  document.querySelectorAll('[data-ridge]').forEach(el => {
    const [seed, fill, amp] = el.dataset.ridge.split(',');
    const svg = svgEl('svg', { viewBox: '0 0 1600 120', preserveAspectRatio: 'none' });
    svg.appendChild(svgEl('path', { d: pathFrom(ridgePts(+seed, 120, +amp, .55, 64), 120), fill }));
    el.appendChild(svg);
  });
  {
    const svg = svgEl('svg', { viewBox: '0 0 1600 300', preserveAspectRatio: 'xMidYMax slice' });
    const back = ridgePts(71, 300, 250, .55), front = ridgePts(83, 300, 150, .5);
    gradDef(svg, 'fr1', '#2C5886', '#18366A');
    svg.appendChild(svgEl('path', { d: pathFrom(back, 300), fill: 'url(#fr1)' }));
    svg.appendChild(svgEl('path', { d: snowFrom(back, 140, 72), fill: '#C3DAE7' }));
    svg.appendChild(svgEl('path', { d: pathFrom(front, 300), fill: '#071428' }));
    document.getElementById('finalRidge').appendChild(svg);
  }

  const hero = document.querySelector('.hero'), intro = document.getElementById('intro'), summit = document.querySelector('.summit');
  const hz = document.getElementById('hz'), track = document.getElementById('track');
  const narrow = matchMedia('(max-width: 820px)');

  /* split the intro into words */
  const words = document.getElementById('words');
  const parts = [];
  words.childNodes.forEach(n => n.textContent.split(/(\s+)/).forEach(t => { if (t) parts.push([t, n.nodeType === 1]) }));
  words.innerHTML = parts.map(([t, k]) => /^\s+$/.test(t) ? ' ' : `<span class="w${k ? ' k' : ''}">${t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</span>`).join('');
  const ws = Array.from(words.querySelectorAll('.w'));

  let maxX = 0, horiz = false;
  function layout() {
    horiz = !reduce && !narrow.matches;
    if (!horiz) { hz.style.height = ''; track.style.transform = ''; maxX = 0; return }
    const last = track.lastElementChild, pad = parseFloat(getComputedStyle(track).paddingRight) || 0;
    maxX = Math.max(0, last.offsetLeft + last.offsetWidth + pad - document.documentElement.clientWidth);
    hz.style.height = (maxX + innerHeight * 1.1) + 'px';
  }
  const prog = el => { const r = el.getBoundingClientRect(), range = r.height - innerHeight; return range > 0 ? clamp(-r.top / range) : (r.top < 0 ? 1 : 0) };

  function frame() {
    if (!reduce) {
      hero.style.setProperty('--p', prog(hero).toFixed(4));
      const n = ws.length, lit = prog(intro) / .75 * (n + 4);
      ws.forEach((w, j) => w.style.setProperty('--w', clamp((lit - j) / 4).toFixed(2)));
    }
    const r = summit.getBoundingClientRect();
    summit.style.setProperty('--p', reduce ? 1 : clamp((innerHeight * .92 - r.top) / (r.height * .75 + innerHeight * .1)).toFixed(4));
    if (horiz && maxX) {
      const t = hz.getBoundingClientRect();
      track.style.transform = `translate3d(${-(clamp((-t.top) / maxX) * maxX).toFixed(1)}px,0,0)`;
    }
  }
  let t = false;
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; frame() }) } }, { passive: true });
  /* altitude anchored to the sections, as the old altimeter was */
  let anchors = [];
  const absTop = el => el.getBoundingClientRect().top + scrollY;
  function computeAnchors() {
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight), hT = absTop(hz);
    const misc = document.querySelector('.lightsec.wash');
    const pts = [[0, 1035], [absTop(intro), 1400], [hT, 1500], [hT + Math.max(1, hz.offsetHeight - innerHeight), 3700], [absTop(misc) - innerHeight * .4, 4300], [maxS, 4808]];
    for (let i = 1; i < pts.length; i++) pts[i][0] = Math.max(pts[i][0], pts[i - 1][0] + 1);
    anchors = pts;
  }
  window.__altAt = y => {
    for (let i = 1; i < anchors.length; i++) if (y <= anchors[i][0]) { const [a, ea] = anchors[i - 1], [b, eb] = anchors[i]; return ea + (eb - ea) * clamp((y - a) / (b - a)) }
    return 4808;
  };
  const relayout = () => { layout(); computeAnchors(); frame(); window.__depth.update() };
  addEventListener('resize', relayout);
  narrow.addEventListener && narrow.addEventListener('change', relayout);
  addEventListener('load', relayout);
  relayout();
}
