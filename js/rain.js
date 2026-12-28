/* Rain on the opening map. Used by site.js, which passes in the elevation grid.
   Every cell gets one downhill neighbour, found by flooding the grid upwards from its edges and from
   the lowest ground (priority flood). This way no drop gets stuck in a small pit in the elevation data.
   Mapped streams are lowered by 20 m first, so that water joins them where they are drawn. */
function makeRain({ z, w, H, streams, canvas, hero, view, calm }) {
  const N = w * H, k = canvas.getContext('2d');
  let down = null, gather = null;               // downhill neighbour, number of cells draining through

  function flow() {
    const c = new OffscreenCanvas(w, H).getContext('2d'); c.lineWidth = 1.2; c.stroke(streams);
    const s = c.getImageData(0, 0, w, H).data, lev = new Int32Array(N); let top = 0;
    for (let i = 0; i < N; i++) { lev[i] = Math.max(0, z[i] * 2 - (s[i * 4 + 3] > 90 ? 40 : 0)); if (lev[i] > top) top = lev[i]; }
    /* one first-in, first-out queue per half metre of height */
    const head = new Int32Array(top + 1).fill(-1), tail = new Int32Array(top + 1).fill(-1), next = new Int32Array(N).fill(-1), order = new Int32Array(N);
    const seen = new Uint8Array(N); let n = 0;
    down = new Int32Array(N).fill(-1); gather = new Float32Array(N).fill(1);
    const push = (i, l) => { seen[i] = 1; if (head[l] < 0) head[l] = i; else next[tail[l]] = i; tail[l] = i; };
    for (let x = 0; x < w; x++) for (const i of [x, N - w + x]) if (!seen[i]) push(i, lev[i]);
    for (let y = 0; y < H; y++) for (const i of [y * w, y * w + w - 1]) if (!seen[i]) push(i, lev[i]);
    for (let l = 0; l <= top; l++) while (head[l] >= 0) {
      const i = head[l]; head[l] = next[i]; order[n++] = i; const x = i % w, y = (i - x) / w;
      for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]]) {
        const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= H) continue;
        const j = Y * w + X; if (!seen[j]) { down[j] = i; push(j, Math.max(l, lev[j])); }
      }
    }
    while (n--) { const i = order[n]; if (down[i] >= 0) gather[down[i]] += gather[i]; }
  }

  const drops = [], rings = [];
  let raining = false, loop = 0, last = 0, owed = 0, still = 0, tick = 0, shown = true, wet = null, wetAt = null;
  const xf = () => { const v = view(); k.setTransform(v.dpr * v.S, 0, 0, v.dpr * v.S, v.dpr * v.ox, v.dpr * v.oy); return v; };
  const wipe = () => { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, canvas.width, canvas.height); };
  const add = (x, y) => { if (x < 1 || y < 1 || x > w - 2 || y > H - 2) return; drops.push({ x, y, c: (y | 0) * w + (x | 0), age: 0 }); rings.push({ x, y, age: 0 }); };

  function frame(now) {
    loop = 0; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;   // the first frame can be stamped before the click
    const v = xf(), phone = v.vw <= 900, most = phone ? 420 : 1100;
    const x0 = (v.vw * (phone ? 0 : .34) - v.ox) / v.S, x1 = (v.vw - v.ox) / v.S, y0 = (v.vh * (phone ? .44 : 0) - v.oy) / v.S, y1 = (v.vh - v.oy) / v.S;
    if (raining) for (owed += dt * most / 7; owed > 1; owed--) if (drops.length < most) add(x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0));
    /* old trails fade */
    if (++tick % 3 === 0) { k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-out'; k.fillStyle = 'rgba(0,0,0,.11)'; k.fillRect(0, 0, canvas.width, canvas.height); k.restore(); }
    k.lineCap = 'round';
    for (let n = drops.length; n--;) {
      const d = drops[n]; d.age += dt;
      /* more drops in one place in the last seconds: wider and faster water */
      const c = d.c, full = wet[c] *= Math.exp((wetAt[c] - now) / 5000); wetAt[c] = now;
      let go = (9 + 5 * Math.log2(1 + full)) * dt; const X = d.x, Y = d.y; let out = d.age > 24;
      while (go > 0 && !out) {
        let t = d.c; for (let s = 0; s < 3 && down[t] >= 0; s++) t = down[t];   // aim a little ahead, for smooth bends
        const a = t % w + .5 - d.x, b = (t / w | 0) + .5 - d.y, far = Math.hypot(a, b), step = Math.min(go, .8);
        if (far > .01) { d.x += a / far * Math.min(step, far); d.y += b / far * Math.min(step, far); } go -= step;
        while (down[d.c] >= 0 && Math.hypot(d.c % w + .5 - d.x, (d.c / w | 0) + .5 - d.y) > .75 && Math.hypot(down[d.c] % w + .5 - d.x, (down[d.c] / w | 0) + .5 - d.y) < 2.6) { d.c = down[d.c]; wet[d.c] = wet[d.c] * Math.exp((wetAt[d.c] - now) / 5000) + 1; wetAt[d.c] = now; }
        if (down[d.c] < 0) out = true;
      }
      k.lineWidth = Math.min(6.5, 1.1 + .8 * Math.log2(1 + full)) / v.S; k.strokeStyle = full > 3 ? '#BFEBFF' : 'rgba(191,235,255,.75)';
      k.beginPath(); k.moveTo(X, Y); k.lineTo(d.x, d.y); k.stroke();
      if (out || d.x < x0 - 60 || d.x > x1 + 4 || d.y < y0 - 60 || d.y > y1 + 4) { drops[n] = drops[drops.length - 1]; drops.pop(); }
    }
    /* a small ring where a drop lands */
    k.lineWidth = 1 / v.S;
    for (let n = rings.length; n--;) { const r = rings[n]; r.age += dt * 2.6; if (r.age > 1) { rings.splice(n, 1); continue; } k.strokeStyle = `rgba(255,255,255,${.5 * (1 - r.age)})`; k.beginPath(); k.arc(r.x, r.y, (1 + 5 * r.age) / v.S, 0, 7); k.stroke(); }
    still = raining || drops.length ? 0 : still + dt; if (still > 2) { wipe(); return; }
    wake();
  }
  const wake = () => { if (!loop && shown && !document.hidden) { loop = requestAnimationFrame(frame); } };
  const start = () => { if (!down) flow(); if (!wet) { wet = new Float32Array(N); wetAt = new Float64Array(N); } still = 0; if (!loop) last = performance.now(); wake(); };
  new IntersectionObserver(e => { shown = e[0].isIntersecting; if (!shown && loop) { cancelAnimationFrame(loop); loop = 0; } else if (raining || drops.length) wake(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (raining || drops.length) { last = performance.now(); wake(); } });

  /* reduced motion: one still picture of where the water would gather */
  function picture() {
    wipe(); if (!raining) return; if (!down) flow(); const v = xf(), by = {};
    for (let i = 0; i < N; i++) if (gather[i] > 60 && down[i] >= 0) (by[Math.min(9, Math.log2(gather[i] / 30) | 0)] ??= new Path2D()).addPath((() => { const p = new Path2D(); p.moveTo(i % w + .5, (i / w | 0) + .5); p.lineTo(down[i] % w + .5, (down[i] / w | 0) + .5); return p; })());
    k.lineCap = 'round'; k.strokeStyle = '#BFEBFF'; for (const g in by) { k.lineWidth = (.6 + g * .6) / v.S; k.stroke(by[g]); }
  }
  return {
    set(on) { raining = on; if (calm) picture(); else if (on) start(); },
    pour(x, y) { if (calm) return; start(); for (let n = 0; n < 45; n++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * 9; add(x + Math.cos(a) * r, y + Math.sin(a) * r); } },
    resize() { const v = view(); canvas.width = v.vw * v.dpr; canvas.height = v.vh * v.dpr; if (calm) picture(); },
    get busy() { return drops.length; }
  };
}
