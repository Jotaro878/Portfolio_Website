/* Misc page: the 24-frame flipbook, the in-page Mondrian Machine, and the teardown cost bars. */
{
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- flipbook ---------- */
  const N = 24, src = i => `img/frame-${String(i).padStart(2, '0')}.webp`;
  const img = $('fbImg'), range = $('fbRange'), count = $('fbCount'), play = $('fbPlay'), thumbs = $('thumbs');
  thumbs.innerHTML = Array.from({ length: N }, (_, i) => `<button type="button" data-i="${i + 1}" aria-label="Frame ${i + 1}"><img src="${src(i + 1)}" alt="" loading="lazy" width="520" height="736"></button>`).join('');
  const btns = Array.from(thumbs.children);
  let cur = 1, timer = 0, loaded = false;
  function show(i) {
    cur = ((i - 1 + N) % N) + 1;
    img.src = src(cur); img.alt = `Frame ${cur} of 24`;
    range.value = cur; count.textContent = `${String(cur).padStart(2, '0')} / 24`;
    btns.forEach(b => b.setAttribute('aria-current', +b.dataset.i === cur ? 'true' : 'false'));
  }
  function preload() { if (loaded) return; loaded = true; for (let i = 1; i <= N; i++) { const p = new Image(); p.src = src(i) } }
  function stop() { clearInterval(timer); timer = 0; play.textContent = 'Play'; play.setAttribute('aria-pressed', 'false') }
  play.addEventListener('click', () => {
    if (timer) return stop();
    preload(); play.textContent = 'Pause'; play.setAttribute('aria-pressed', 'true');
    timer = setInterval(() => show(cur + 1), reduce ? 900 : 1000 / 6);
  });
  range.addEventListener('input', () => { stop(); show(+range.value) });
  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); show(+b.dataset.i) } });
  show(1);

  /* ---------- Mondrian Machine ---------- */
  const cv = $('mmCanvas'), ctx = cv.getContext('2d'), S = cv.width;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  const PICKED = [['#E4572E', '#29335C', '#F3A712'], ['#0B6E4F', '#F2C14E', '#E86A92'], ['#2E86AB', '#F18F01', '#C73E1D'], ['#3D5A80', '#EE6C4D', '#98C1D9']];
  function paint(seed) {
    const R = rng(seed), MIN = S * .07, maxD = 4 + Math.floor(R() * 4);
    function split(x, y, w, h, d) {
      const cv_ = w >= 2 * MIN, ch_ = h >= 2 * MIN, early = d >= 2 && R() < .25;
      if (d >= maxD || early || !(cv_ || ch_)) return [[x, y, w, h]];
      const cutV = cv_ && ch_ ? R() < w / (w + h) : cv_;
      if (cutV) { const c = MIN + R() * (w - 2 * MIN); return split(x, y, c, h, d + 1).concat(split(x + c, y, w - c, h, d + 1)) }
      const c = MIN + R() * (h - 2 * MIN); return split(x, y, w, c, d + 1).concat(split(x, y + c, w, h - c, d + 1));
    }
    const cells = split(0, 0, S, S, 0);
    const pr = R(); let pal;
    if (pr < .35) pal = ['#D52B1E', '#1C4E9A', '#F2C80F'];
    else if (pr < .7) pal = PICKED[Math.floor(R() * PICKED.length)];
    else { const h0 = R() * 360; pal = [0, 1, 2].map(k => `hsl(${(h0 + k * 120) % 360} ${60 + R() * 20}% ${45 + R() * 10}%)`) }
    const share = .25 + R() * .2, big = cells.map((c, i) => [c[2] * c[3], i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(a => a[1]);
    const fills = cells.map((c, i) => R() < share + (big.includes(i) ? .35 : 0) ? pal[Math.floor(R() * pal.length)] : '#F2EFE6');
    if (R() < .4) fills[Math.floor(R() * fills.length)] = '#111111';
    const lw = S * .014;
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, S, S);
    cells.forEach(([x, y, w, h], i) => { ctx.fillStyle = fills[i]; ctx.fillRect(x + lw / 2, y + lw / 2, w - lw, h - lw) });
    ctx.strokeStyle = '#111'; ctx.lineWidth = lw * 2; ctx.strokeRect(0, 0, S, S);
    $('mmSeed').textContent = 'seed ' + seed;
  }
  const newSeed = () => Math.floor(Math.random() * 900000) + 10000;
  $('mmGo').addEventListener('click', () => paint(newSeed()));
  paint(697719);

  /* ---------- teardown cost bars ---------- */
  const parts = [['Body', 'groove, stage depth, markings · 120 g', 30, 32, '#F3E86B'], ['Head', 'grip, spout, lid, locks · 40 g', 5, 7, '#BDEBF6'], ['Sieve and handle', '18 g', 3, 4, '#7FF0D8']];
  $('cost').innerHTML = parts.map(([n, d, a, b, c]) => `<div><p><b>${n}</b><span>₹${a}–${b}</span></p><i style="width:${b / 32 * 100}%;--c:${c}"></i><p><span>${d}</span></p></div>`).join('');
}
