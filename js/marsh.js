/* The land cover drawing: ten classes from water to high ground, with wind, fish and insects.
   Units: x runs 0 to 1200 over both halves (120 per class), y grows downwards, water stands at 150.
   Each half has its own canvas, so that they can sit side by side or one above the other. */
function makeMarsh({ halves, calm }) {
  const WATER = 150, TAU = Math.PI * 2;
  let seed = 11; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const span = (a, b) => a + rand() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- ground: a smooth line through these points ---------- */
  const pts = [[-40, 250], [0, 247], [120, 240], [240, 218], [320, 188], [372, 147], [420, 141], [466, 147], [502, 166], [585, 165], [614, 143], [720, 137], [840, 129], [940, 127], [978, 156], [1060, 156], [1094, 113], [1140, 90], [1200, 80], [1240, 78]];
  const slope = pts.map((p, i) => { const a = pts[i - 1] || p, b = pts[i + 1] || p; return (b[1] - a[1]) / (b[0] - a[0]); });
  const at = x => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], w = x1 - x0, t = clamp((x - x0) / w, 0, 1), u = t * t, c = u * t;
    return (2 * c - 3 * u + 1) * y0 + (c - 2 * u + t) * w * slope[i - 1] + (3 * u - 2 * c) * y1 + (c - u) * w * slope[i]; };

  /* ---------- plants: flex is how far the tip can go, beat is how fast it swings ---------- */
  const plants = [];
  const sow = (kind, cls, x0, x1, gap, h0, h1, flex, beat, more) => { for (let x = x0; x < x1; x += gap) { const u = x + rand() * gap * .7; plants.push({ kind, cls, x: u, y: at(u) + 3, h: span(h0, h1), flex: flex * span(.8, 1.2), beat: beat * span(.85, 1.15), rest: span(-.16, .16), ph: rand() * TAU, tone: rand(), a: 0, v: 0, b: 0, ...(more ? more() : {}) }); } };
  sow('weed', 1, 130, 236, 9, 36, 66, .5, 1.6);
  sow('pad', 2, 250, 346, 13, 0, 0, 1, 1.5, () => ({ r: span(4.5, 8) }));
  sow('blade', 4, 488, 592, 3.4, 30, 56, .62, 4.6);
  sow('blade', 5, 610, 716, 3.4, 26, 50, .55, 5);
  sow('thistle', 6, 728, 836, 15, 40, 58, .36, 3.8);
  sow('blade', 6, 726, 836, 9, 12, 22, .5, 5.5);
  sow('shrub', 7, 856, 936, 21, 34, 44, .17, 3);
  sow('birch', 8, 976, 1062, 19, 86, 110, .15, 2.1);
  sow('pine', 9, 1096, 1190, 19, 58, 76, .12, 2.4);
  /* a point on a plant, s from 0 at the root to 1 at the tip: the bend grows along the stem and the tip trails behind */
  const on = (p, s) => { const h = p.h * p.up, k = p.rest + p.a + (p.b - p.a) * s, d = k * s * s; return [p.x + h * d, p.y - h * s * (1 - .32 * Math.min(1, d * d))]; };

  /* ---------- animals ---------- */
  const fish = Array.from({ length: 7 }, (_, i) => ({ x: span(20, 300), y: span(172, 200), size: i < 2 ? span(24, 29) : span(13, 19), dir: rand() < .5 ? -1 : 1, vx: 0, pace: span(12, 22), rush: 0, ph: rand() * TAU, deep: span(.2, .85) }));
  const flowers = plants.filter(p => p.kind === 'thistle');
  const moths = [0, 1, 2].map(i => ({ x: span(740, 900), y: span(20, 60), vx: 0, vy: 0, goal: null, left: i * 1.5, flap: rand() * TAU, face: 1, tone: i }));
  const darters = [[270, 700], [30, 480]].map(r => ({ r, x: span(r[0], r[1]), y: 90, vx: 0, vy: 0, tx: span(r[0], r[1]), ty: 90, left: 1, face: 1 }));
  const midges = Array.from({ length: 16 }, () => ({ ph: rand() * TAU, q: span(1.1, 2.6), w: span(.7, 1.9), rx: span(8, 32), ry: span(6, 20) }));

  /* ---------- movement ---------- */
  let t = 20, grown = calm ? 99 : 0, started = calm;
  const hand = { x: null, y: 0, vx: 0, on: 0 };
  /* two slow swells that travel over the land, stronger and weaker by turns */
  const wind = x => (.55 + .45 * Math.sin(t * .37 - x * .0022)) * (.62 * Math.sin(t * 1.25 - x * .0135) + .3 * Math.sin(t * 2.3 - x * .031 + 1.7)) + .22;
  const wave = x => Math.sin(x * .045 - t * 1.3) * 1.1 + Math.sin(x * .021 + t * .8) * 1;
  const step = dt => {
    t += dt; if (started) grown += dt;
    hand.on += ((hand.x === null ? 0 : 1) - hand.on) * (1 - Math.exp(-dt * 5)); hand.vx *= Math.exp(-dt * 4.5);
    const near = (x, r) => { const d = (x - (hand.x ?? hand.last ?? -999)) / r; return Math.exp(-d * d); };
    for (const p of plants) {
      p.up = 1 - Math.pow(1 - clamp((grown - p.x / 700) / 1.3, 0, 1), 3);
      const g = near(p.x, 62) * hand.on, d = p.x - (hand.x ?? hand.last ?? 0), wet = p.kind === 'weed';
      const push = g * (clamp(hand.vx / 420, -1.5, 1.5) * 1.1 + d / (Math.abs(d) + 26) * .6);
      const to = p.flex * ((wet ? .55 * Math.sin(t * .7 + p.x * .02) : wind(p.x) * .5) + push);
      p.v += (p.beat * p.beat * (to - p.a) - .5 * p.beat * p.v) * dt; p.a += p.v * dt; p.b += (p.a - p.b) * (1 - Math.exp(-dt * p.beat * .8));
    }
    for (const f of fish) {
      const lo = f.size, hi = 318 - f.size, dx = f.x - (hand.x ?? -999), dy = f.y - hand.y;
      if (hand.x !== null && hand.y > 135 && dx * dx + dy * dy < 4200) { f.rush = 1; f.dir = dx < 0 ? -1 : 1; }
      if (f.x < lo) f.dir = 1; else if (f.x > hi) f.dir = -1; else if (Math.random() < dt * .05) f.dir *= -1;
      f.rush *= Math.exp(-dt * 1.3);
      const go = f.pace * (1 + .35 * Math.sin(t * .6 + f.ph)) * (1 + f.rush * 4);
      f.vx += (f.dir * go - f.vx) * (1 - Math.exp(-dt * (1.6 + f.rush * 5))); f.x += f.vx * dt; f.ph += dt * (3 + Math.abs(f.vx) * .16);
      const top = WATER + 9 + f.size * .3, low = at(f.x) - 6 - f.size * .3, y = top + (Math.max(top, low) - top) * clamp(f.deep + .16 * Math.sin(t * .33 + f.size), 0, 1), py = f.y;
      f.y += (y - f.y) * (1 - Math.exp(-dt * 1.4)); f.tilt = clamp((f.y - py) / dt / (Math.abs(f.vx) + 8), -.4, .4);
    }
    for (const m of moths) {
      const scared = hand.x !== null && Math.hypot(m.x - hand.x, m.y - hand.y) < 46;
      m.left -= dt; if (scared && m.left > .1 && m.sat) m.left = 0;
      if (m.left <= 0) { const free = flowers.filter(f => !moths.some(o => o.goal === f)); m.sat = false; m.goal = !scared && rand() < .6 ? free[rand() * free.length | 0] : null; m.tx = clamp(m.x + span(-130, 130), 640, 1040); m.ty = span(-30, 50); m.left = m.goal ? span(6, 9) : span(1.6, 3); }
      const [gx, gy] = m.goal ? on(m.goal, 1) : [m.tx, m.ty], d = Math.hypot(gx - m.x, gy - 5 - m.y);
      if (m.goal && (m.sat || d < 5)) { m.sat = true; m.x = gx; m.y = gy - 5; m.vx = m.vy = 0; m.flap += dt * 2.2; }
      else { const k = 60 / Math.max(40, d); m.vx += ((gx - m.x) * k * .8 + Math.sin(t * 5 + m.tone * 9) * 26 - m.vx) * (1 - Math.exp(-dt * 2.4)); m.vy += ((gy - 5 - m.y) * k * .8 + Math.sin(t * 8.5 + m.tone * 4) * 34 * Math.min(1, d / 30) - m.vy) * (1 - Math.exp(-dt * 4)); m.x += m.vx * dt; m.y += m.vy * dt; m.flap += dt * 17; if (Math.abs(m.vx) > 6) m.face += (Math.sign(m.vx) - m.face) * (1 - Math.exp(-dt * 6)); }
    }
    for (const d of darters) {
      if (hand.x !== null && Math.hypot(d.x - hand.x, d.y - hand.y) < 50) d.left = 0;
      if ((d.left -= dt) <= 0) { d.tx = clamp(d.x + (rand() < .5 ? -1 : 1) * span(60, 190), d.r[0], d.r[1]); d.ty = Math.min(span(66, 132), at(d.tx) - 62); d.left = span(1.4, 3.6); }
      d.vx += ((d.tx - d.x) * 9 - d.vx * 5) * dt; d.vy += ((d.ty + Math.sin(t * 3 + d.r[0]) * 3 - d.y) * 9 - d.vy * 5) * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (Math.abs(d.vx) > 8) d.face += (Math.sign(d.vx) - d.face) * (1 - Math.exp(-dt * 9));
    }
  };

  /* ---------- drawing ---------- */
  let ink = {}; const names = ['river', 'soil', 'leaf', 'leaf2', 'reed', 'reed2', 'thistle', 'fish', 'fish2', 'bug', 'wing', 'moth'];
  const colours = () => { const s = getComputedStyle(halves[0]); names.forEach(n => ink[n] = s.getPropertyValue('--' + n).trim()); };
  const views = halves.map((h, n) => { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); h.prepend(cv); return { h, n, cv, g: cv.getContext('2d') }; });
  const oval = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU); g.fill(); };
  const stem = (g, p, to, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(p.x, p.y); for (let s = .2; s <= to + .001; s += .2) g.lineTo(...on(p, Math.min(s, to))); g.stroke(); };
  const draws = {
    blade(g, p) { const [mx, my] = on(p, .55), [tx, ty] = on(p, 1), w = 1.5; g.fillStyle = p.tone < .5 ? ink.reed : ink.reed2; g.beginPath(); g.moveTo(p.x - w, p.y); g.quadraticCurveTo(mx - w * .8, my, tx, ty); g.quadraticCurveTo(mx + w * .8, my, p.x + w, p.y); g.fill(); },
    weed(g, p) { const h = p.h * p.up; g.strokeStyle = p.tone < .5 ? ink.leaf : ink.leaf2; g.lineWidth = 1.8; g.beginPath(); g.moveTo(p.x, p.y); for (let i = 1; i <= 8; i++) { const s = i / 8, [x, y] = on(p, s); g.lineTo(x + Math.sin(s * 5.5 - t * 1.5 + p.ph) * 5 * s * p.up, Math.max(y, WATER + 5)); if (i % 2 && h > 10) { const q = i % 4 === 1 ? 1 : -1; g.moveTo(x, y); g.lineTo(x + q * 6, y - 5); g.moveTo(x, y); } } g.stroke(); },
    pad(g, p) { const x = p.x + p.b * 13; g.fillStyle = p.tone < .5 ? ink.leaf : ink.leaf2; oval(g, x, WATER + wave(x) - .5, p.r * p.up, 2.6 * p.up, Math.cos(x * .045 - t * 1.3) * .06); },
    thistle(g, p) { g.strokeStyle = ink.leaf; stem(g, p, 1, 2.2); g.fillStyle = ink.leaf; for (const [s, q] of [[.32, -1], [.46, 1], [.64, -1], [.76, 1]]) { const [x, y] = on(p, s), l = 12 * (1.15 - s) * p.up, d = (p.b - p.a) * 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + q * l * .5, y - l * .2 + d, x + q * l, y - l * .75 + d); g.quadraticCurveTo(x + q * l * .3, y - l * .8, x, y - 3); g.fill(); }
      const [x, y] = on(p, 1), k = (p.rest + p.b) * .9, r = p.up; g.save(); g.translate(x, y); g.rotate(k); g.scale(r, r); g.fillStyle = ink.thistle; g.beginPath(); g.moveTo(-3, 0); for (let i = 0; i <= 6; i++) { g.lineTo(-6 + i * 2, i % 2 ? -5.5 : -9); } g.lineTo(3, 0); g.fill(); g.fillStyle = ink.leaf; oval(g, 0, .5, 4, 3.6); g.restore(); },
    shrub(g, p) { g.strokeStyle = ink.leaf2; stem(g, p, .6, 2.6); const lobes = [[.5, -10, 10], [.52, 10, 10], [.74, -6, 11], [.76, 7, 10.5], [.98, 0, 9.5]]; lobes.forEach(([s, o, r], i) => { const [x, y] = on(p, s), f = Math.sin(t * 2.2 + p.ph + i * 1.7) * .7; g.fillStyle = i % 2 ? ink.leaf2 : ink.leaf; oval(g, x + (o + f) * p.up, y + f * .4, r * p.up, r * .92 * p.up); }); },
    birch(g, p) { const pt = s => on(p, s); g.strokeStyle = ink.leaf2; stem(g, p, .9, 2.4); g.fillStyle = p.tone < .5 ? ink.leaf : ink.leaf2; const side = q => [.28, .45, .65, .85, 1].map((s, i) => { const [x, y] = pt(s), w = [0, 8, 10, 7, 0][i] + Math.sin(t * 2 + p.ph + i * 1.3 + q) * .7 * (i % 4 ? 1 : 0); return [x + q * w * p.up, y]; });
      const L = side(-1), R = side(1).reverse(), loop = [...L, ...R.slice(1, -1)]; g.beginPath(); loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) { const z = loop[loop.length - 1]; g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } g.quadraticCurveTo(a[0], a[1], m[0], m[1]); }); g.fill(); },
    pine(g, p) { g.strokeStyle = ink.leaf2; stem(g, p, .4, 3); [[.14, .58, 14], [.38, .8, 11], [.62, 1.04, 8]].forEach(([s0, s1, w], i) => { const [x, y] = on(p, s0), [tx, ty] = on(p, s1), d = (p.b - p.a) * 10 + Math.sin(t * 1.8 + p.ph + i) * .5; w *= p.up; g.fillStyle = p.tone < .5 ? ink.leaf : ink.leaf2; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(x + w * .35, y - 7 * p.up, x + w, y + d); g.quadraticCurveTo(x, y + 3 * p.up, x - w, y - d); g.quadraticCurveTo(x - w * .35, y - 7 * p.up, tx, ty); g.fill(); }); }
  };
  const drawFish = (g, f, i) => { const L = f.size, H = L * .3, k = Math.sin(f.ph), turn = clamp(f.vx / f.pace, -1, 1); g.save(); g.translate(f.x, f.y); g.scale((turn < 0 ? -1 : 1) * Math.max(.25, Math.abs(turn)), 1); g.rotate((f.tilt || 0) * .8); g.fillStyle = i % 3 ? ink.fish : ink.fish2;
    const ty = k * L * .11, my = -k * L * .035; g.beginPath(); g.moveTo(L * .5, 0); g.bezierCurveTo(L * .28, -H, -L * .1, -H * .9 + my, -L * .34, ty * .6); g.lineTo(-L * .56, ty * 1.7 - H * .75); g.quadraticCurveTo(-L * .46, ty * 1.3, -L * .54, ty * 1.7 + H * .75); g.lineTo(-L * .34, ty * .6 + 1); g.bezierCurveTo(-L * .1, H * .9 + my, L * .28, H, L * .5, 0); g.fill();
    g.beginPath(); g.moveTo(L * .12, -H * .7); g.quadraticCurveTo(-L * .05, -H * 1.55, -L * .16, -H * .55); g.fill(); g.fillStyle = ink.wing; oval(g, L * .32, -H * .16, L * .035, L * .035); g.restore(); };
  const drawMoth = (g, m) => { const o = .25 + .75 * Math.abs(Math.sin(m.flap)); g.save(); g.translate(m.x, m.y); g.rotate(m.sat ? 0 : clamp(m.vx * .006, -.35, .35)); g.fillStyle = m.tone === 1 ? ink.wing : ink.moth; for (const q of [-1, 1]) { oval(g, q * 4.2 * o, -2.6, 4.6 * o, 4.6, q * .5); oval(g, q * 3 * o, 2.4, 3.2 * o, 3.3, -q * .4); } g.fillStyle = ink.bug; oval(g, 0, 0, .9, 4); g.restore(); };
  const drawDarter = (g, d) => { g.save(); g.translate(d.x, d.y); g.rotate(clamp(d.vy * .002, -.3, .3)); g.scale((d.face < 0 ? -1 : 1) * Math.max(.3, Math.abs(d.face)), 1); const b = Math.sin(t * 70) * .22; g.fillStyle = ink.wing; g.globalAlpha = .6; for (const [x, r] of [[2.5, -.35], [-1.5, .3]]) { oval(g, x - 1, -7, 2, 8.5, r + b); oval(g, x - 1, 4, 1.6, 6, -r - b); } g.globalAlpha = 1; g.strokeStyle = ink.bug; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(-6, -.5, -15, 1.5); g.stroke(); g.fillStyle = ink.bug; oval(g, 4.5, 0, 2.6, 2.3); g.restore(); };
  const draw = () => { for (const w of views) { const g = w.g, S = w.S; if (!S) continue; const x0 = w.n * 600, x1 = x0 + 600;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w.cv.width, w.cv.height); g.setTransform(S, 0, 0, S, -x0 * S, w.cv.height - 260 * S); g.lineCap = 'round'; g.lineJoin = 'round';
    const seen = (x, m) => x > x0 - m && x < x1 + m;
    g.fillStyle = ink.river; g.globalAlpha = .55; g.beginPath(); g.moveTo(x0, 262); for (let x = x0; x <= x1; x += 8) g.lineTo(x, WATER + wave(x)); g.lineTo(x1, 262); g.fill(); g.globalAlpha = 1;
    for (const p of plants) if (p.kind === 'weed' && seen(p.x, 40)) draws.weed(g, p);
    fish.forEach((f, i) => seen(f.x, 30) && drawFish(g, f, i));
    for (const p of plants) if (p.kind !== 'weed' && p.up > .01 && seen(p.x, 60)) draws[p.kind](g, p);
    g.fillStyle = ink.soil; g.beginPath(); g.moveTo(x0, 262); for (let x = x0; x <= x1; x += 6) g.lineTo(x, at(x)); g.lineTo(x1, 262); g.fill();
    if (started) { g.fillStyle = ink.bug; const cx = 540 + Math.sin(t * .23) * 26, cy = 76 + Math.sin(t * .4) * 8; for (const m of midges) { const x = cx + Math.sin(t * m.q + m.ph) * m.rx, y = cy + Math.sin(t * m.w * 1.6 + m.ph * 2) * m.ry; if (seen(x, 5)) oval(g, x, y, 1.15, 1.15); }
      for (const d of darters) if (seen(d.x, 30)) drawDarter(g, d); for (const m of moths) if (seen(m.x, 20)) drawMoth(g, m); }
  } };

  /* ---------- running: only on screen, in an open tab, and not paused ---------- */
  let going = 0, last = 0, shown = false, held = calm;
  const frame = now => { let dt = Math.min(.05, (now - last) / 1000); last = now; for (; dt > 0; dt -= .0125) step(Math.min(.0125, dt)); draw(); going = requestAnimationFrame(frame); };
  const run = () => { const on = shown && !held && !document.hidden; if (on && !going) { last = performance.now(); going = requestAnimationFrame(frame); } else if (!on && going) { cancelAnimationFrame(going); going = 0; } };
  const fit = () => { for (const w of views) { const b = w.h.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w.cv.width = Math.round(b.width * d); w.cv.height = Math.round(b.height * d); w.S = w.cv.width / 600; } draw(); };
  colours(); for (let i = 0; i < 120; i++) step(.0125);
  if (!calm) grown = 0; fit();
  const box = halves[0].parentElement;
  new ResizeObserver(fit).observe(box);
  new MutationObserver(() => { colours(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-look'] });
  new IntersectionObserver(e => { shown = e[e.length - 1].isIntersecting; run(); }).observe(box);
  if (!calm) { const first = new IntersectionObserver(e => { if (e[0].isIntersecting) { first.disconnect(); started = true; } }, { threshold: .3 }); first.observe(box); }
  document.addEventListener('visibilitychange', run);
  addEventListener('beforeprint', () => { started = true; grown = 99; step(.001); draw(); });

  return {
    /* x and y in drawing units; the speed of the hand makes the wind that follows it */
    touch(x, y, when) { if (hand.x !== null && when > hand.when) { const v = clamp((x - hand.x) / (when - hand.when) * 1000, -900, 900); hand.vx += (v - hand.vx) * .35; } hand.x = hand.last = x; hand.y = y; hand.when = when; },
    leave() { hand.x = null; },
    puff(x) { hand.last = x; hand.on = 1; hand.vx = 620; },
    hold(v) { held = v; run(); }
  };
}
