/* Smart Door Knob demo: four LED states, a knock window, and an optional camera feed with clap-to-knock. */
{
  const $ = id => document.getElementById(id);
  const st = { person: true, until: 0 }, WIN = 2600;
  const g = $('ledG'), y = $('ledY'), r = $('ledR'), bar = $('kwin'), pz = $('piezo');
  const items = Array.from(document.querySelectorAll('#states li')), strip = Array.from(document.querySelectorAll('#ledStrip i'));
  let looping = false;
  function render() {
    const now = performance.now(), kw = now < st.until, s = st.person && kw ? 3 : kw ? 2 : st.person ? 1 : 0;
    [g, y, r].forEach((el, i) => el.dataset.on = s === i + 1 ? 1 : 0);
    strip.forEach((el, i) => el.classList.toggle('on', s === i + 1));
    items.forEach(li => li.setAttribute('aria-current', +li.dataset.s === s ? 'true' : 'false'));
    bar.style.width = kw ? ((st.until - now) / WIN * 100).toFixed(1) + '%' : '0';
    if (kw) { looping = true; requestAnimationFrame(render) } else looping = false;
  }
  function knock() {
    st.until = performance.now() + WIN;
    pz.classList.remove('ping'); void pz.getBoundingClientRect(); pz.classList.add('ping');
    if (!looping) render();
  }
  $('bPerson').addEventListener('click', e => { st.person = !st.person; e.currentTarget.setAttribute('aria-pressed', st.person); if (!looping) render() });
  $('bKnock').addEventListener('click', knock);
  render();

  /* camera feed + clap-to-knock (works in a normal browser over https or from a local file) */
  const video = $('camVideo'), box = $('ledStrip'), svg = document.querySelector('.kbox svg'), bC = $('bCam'), msg = $('camMsg'), meter = $('micMeter'), lvl = $('micLvl');
  const THR = .32, IDLE = 'Turn on your camera, then clap near the microphone to knock.';
  $('micThr').style.left = (THR * 100) + '%';
  let stream = null, actx = null, raf = 0;
  function blocked(e) {
    const n = e && e.name;
    msg.textContent = n === 'NotFoundError' ? 'No camera or microphone was found on this device.'
      : n === 'NotAllowedError' ? 'Camera or microphone access was refused. Some page viewers always block them; open the site in your browser to use them.'
      : 'Camera and microphone aren’t available here. Open the site in your browser to use them.';
  }
  async function startCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { blocked(); return }
    msg.textContent = 'Asking for camera and microphone…';
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }) }
    catch (e) { stream = null; blocked(e); return }
    video.srcObject = stream; video.hidden = false; box.hidden = false; svg.style.visibility = 'hidden';
    video.play().catch(() => { });
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && stream.getAudioTracks().length) {
      actx = new AC(); actx.resume && actx.resume();
      const an = actx.createAnalyser(); an.fftSize = 1024; actx.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize); let avg = .02, last = 0;
      const loop = () => {
        an.getFloatTimeDomainData(buf); let pk = 0;
        for (let i = 0; i < buf.length; i++) { const a = Math.abs(buf[i]); if (a > pk) pk = a }
        lvl.style.width = Math.min(100, pk * 100).toFixed(0) + '%';
        const now = performance.now();
        if (pk > THR && pk > avg * 4 && now - last > 500) { last = now; knock() } /* a sharp spike well above the room's level reads as a clap */
        avg = avg * .95 + pk * .05;
        raf = requestAnimationFrame(loop);
      };
      loop(); meter.hidden = false;
      msg.textContent = 'Clap near the microphone to knock. Set “Person in view” with its button.';
    } else msg.textContent = 'Camera is on, but no microphone was found, so claps can’t be heard.';
    bC.textContent = 'Stop camera and mic'; bC.setAttribute('aria-pressed', 'true');
  }
  function stopCam() {
    cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; if (actx) { actx.close(); actx = null }
    video.srcObject = null; video.hidden = true; box.hidden = true; svg.style.visibility = ''; meter.hidden = true;
    bC.textContent = 'Use my camera and mic'; bC.setAttribute('aria-pressed', 'false'); msg.textContent = IDLE;
  }
  bC.addEventListener('click', () => stream ? stopCam() : startCam());
}
