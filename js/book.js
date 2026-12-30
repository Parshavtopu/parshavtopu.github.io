/* The two reports as books. The cover on the project opens in place, on a desk that covers the project.
   Pages at rest are ordinary pictures. The leaf that turns is drawn on a canvas in thin upright strips, so it can bend.
   Page pictures, text and sections come from reports/<name>/, made by tools/pages.py. */
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const base = document.currentScript.src.replace(/js\/book\.js.*$/, '');
const RATIO = 842 / 595, BAR = 60;
const soft = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = ms => new Promise(r => setTimeout(r, ms));

/* where the cover is drawn inside its box: the picture is shown whole, with padding around it */
function coverBox(img) {
  const b = img.getBoundingClientRect(), pad = parseFloat(getComputedStyle(img).paddingLeft), W = img.offsetWidth - pad * 2, H = img.offsetHeight - pad * 2;
  const w = Math.min(W, H / RATIO), h = w * RATIO; return { x: b.left + pad + (W - w) / 2, y: b.top + pad + (H - h) / 2, w, h };
}

for (const pic of document.querySelectorAll('.pic:has([data-book])')) {
  const job = pic.closest('.job'), name = pic.querySelector('[data-book]').dataset.book, cover = pic.querySelector('img'), title = job.querySelector('h2').textContent;
  let book = null, opening = false;
  /* the cover lifts a little under the pointer: the sheet below it needs the same place */
  pic.insertAdjacentHTML('afterbegin', '<i class="leaf0" aria-hidden="true"></i>');
  const place = () => { if (!pic.offsetWidth) return; const c = coverBox(cover), p = pic.getBoundingClientRect(), s = pic.style; s.setProperty('--cx', c.x - p.left + 'px'); s.setProperty('--cy', c.y - p.top + 'px'); s.setProperty('--cw', c.w + 'px'); s.setProperty('--ch', c.h + 'px'); };
  new ResizeObserver(place).observe(pic);
  job.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', async () => {
    if (opening) return; opening = true; b.setAttribute('aria-busy', 'true');
    try { book ??= makeBook(name, title, job, cover, await fetch(`${base}reports/${name}/book.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })); await book.open(b); }
    catch (e) { console.error('book', e); location.href = job.querySelector('.pdf').href; }
    opening = false; b.removeAttribute('aria-busy');
  }));
}

function makeBook(name, title, job, cover, { pages, menu }) {
  const last = pages.length, pdf = job.querySelector('.pdf');
  /* sides of paper in the open book. Even sides lie on the left. An A3 page folds out over a left and a right side */
  const sides = [null];
  pages.forEach((g, i) => { const n = i + 1; if (g.w > 2000) { if (sides.length % 2) sides.push({ blank: 1 }); sides.push({ n, half: 0 }, { n, half: 1 }); } else sides.push({ n }); });

  const desk = document.createElement('div'); desk.className = 'desk'; desk.setAttribute('role', 'region'); desk.setAttribute('aria-label', `Book: ${title}`); desk.tabIndex = -1;
  desk.innerHTML = `<div class="table"><div class="book"><i class="edge l"></i><i class="edge r"></i><div class="sheet l"></div><div class="sheet r"></div><canvas aria-hidden="true"></canvas></div></div>
  <div class="tools">
    <label class="sect"><span class="vh">Go to section</span><select><option value="1">Cover and contents</option>${menu.map(m => `<option value="${m[2]}">${m[0].includes('.') ? '\u2003' : ''}${m[0]} ${m[1]}</option>`).join('')}</select></label>
    <button type="button" class="ico prev" aria-label="Previous page"></button><p class="at" role="status"></p><button type="button" class="ico next" aria-label="Next page"></button>
    <input type="range" min="1" max="${last}" value="1" aria-label="Page">
    <button type="button" class="ico less" aria-label="Zoom out"></button><button type="button" class="ico more" aria-label="Zoom in"></button>
    <button type="button" class="btn shut">Close</button>
  </div>`;
  const q = s => desk.querySelector(s), table = q('.table'), bk = q('.book'), cv = q('canvas'), cx = cv.getContext('2d'), sheet = { l: q('.sheet.l'), r: q('.sheet.r') }, at = q('.at'), range = q('input'), sect = q('select');

  /* ---------- views: one spread on wide screens, one page on narrow ones ---------- */
  let two = true, pw = 0, ph = 0, zoom = 1, view = 0, want = 0, page = 1, resume = 2, run = null, job1 = 0, from = null, live = false;
  const views = () => two ? Math.floor((sides.length - 1) / 2) + 1 : last;
  const L = v => two ? sides[2 * v] ?? null : null, R = v => two ? sides[2 * v + 1] ?? null : { n: v + 1 };
  const shown = v => [...new Set([L(v), R(v)].filter(s => s?.n).map(s => s.n))];
  const viewOf = n => two ? Math.floor(sides.findIndex(s => s?.n === n) / 2) : n - 1;
  /* a closed book has one half only, so it moves to the middle */
  const shift = v => !two ? 0 : !L(v) ? -pw / 2 : !R(v) ? pw / 2 : 0;
  const src = n => `${base}reports/${name}/${String(n).padStart(3, '0')}.webp`;
  const store = new Map();
  function load(n) { let m = store.get(n); if (!m) { const i = new Image(); i.src = src(n); m = { i, ok: i.decode().then(() => { m.done = true; }, () => {}) }; store.set(n, m); } return m; }
  function near(v) { const keep = new Set(); for (const d of [0, 1, -1, 2]) if (v + d >= 0 && v + d < views()) shown(v + d).forEach(n => { keep.add(n); load(n); }); for (const n of store.keys()) if (!keep.has(n) && store.size > 16) store.delete(n); }

  function lay(el, s) {
    const key = s ? `${s.n || 'blank'}/${s.half ?? ''}` : ''; if (el.dataset.k === key) return; el.dataset.k = key; el.hidden = !s; el.textContent = ''; el.className = `sheet ${el === sheet.l ? 'l' : 'r'}${s?.half === undefined ? '' : ' h' + s.half}`; if (!s?.n) return;
    const i = new Image(); i.alt = `Page ${s.n}`; i.draggable = false; i.src = src(s.n); if (s.half === undefined && pages[s.n - 1].w > pages[s.n - 1].h) i.className = 'wide'; el.append(i);
    if (!s.half) { const t = document.createElement('p'); t.className = 'vh'; t.textContent = pages[s.n - 1].t; el.append(t); } else i.alt = '';
  }
  function edges(v) { const f = views() > 1 ? v / (views() - 1) : 0, most = two ? 9 : 5; bk.style.setProperty('--el', two && L(v) ? Math.round(1 + f * most) + 'px' : '0px'); bk.style.setProperty('--er', R(v) ? Math.round((1 - f) * most) + 'px' : '0px'); }
  function rest(v) {
    if (v !== view && zoom > 1) table.scrollTo(0, 0);
    view = v; lay(sheet.l, L(v)); lay(sheet.r, R(v)); bk.style.transform = `translateX(${shift(v)}px)`; edges(v); cv.hidden = true;
    const p = shown(v); page = p[0]; if (live && page > 1) resume = page;
    at.textContent = p.length > 1 ? `Pages ${p[0]} and ${p[1]} of ${last}` : `Page ${p[0]} of ${last}`; range.value = page; range.setAttribute('aria-valuetext', at.textContent);
    /* the section menu keeps the visitor's choice while its page is open, or else names the first section on these pages */
    if (!p.includes(+sect.value)) { const i = menu.findIndex(m => p.includes(m[2])); sect.selectedIndex = 1 + (i >= 0 ? i : menu.findLastIndex(m => m[2] < page)); }
    q('.prev').disabled = v === 0; q('.next').disabled = v === views() - 1; near(v);
  }

  /* ---------- the leaf that turns ---------- */
  function face(s, right) {
    const k = cv.dpr, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(pw * k); c.height = Math.round(ph * k); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    const m = s?.n && load(s.n); if (m?.done) { const { width: w, height: h } = m.i; if (s.half !== undefined) g.drawImage(m.i, s.half * w / 2, 0, w / 2, h, 0, 0, c.width, c.height); else if (h > w) g.drawImage(m.i, 0, 0, c.width, c.height); else { const z = c.width / w; g.drawImage(m.i, (c.width - w * z) / 2, (c.height - h * z) / 2, w * z, h * z); } }
    const a = g.createLinearGradient(right ? 0 : c.width, 0, right ? c.width * .1 : c.width * .9, 0); a.addColorStop(0, 'rgba(16,27,43,.2)'); a.addColorStop(1, 'rgba(16,27,43,0)'); g.fillStyle = a; g.fillRect(0, 0, c.width, c.height); return c;
  }
  function start(a, b) {
    const lo = Math.min(a, b), hi = Math.max(a, b), fwd = b > a, stiff = two && (!L(lo) || !R(hi)), k = zoom > 1 ? 1 : Math.min(devicePixelRatio || 1, 2);
    /* room around the book, because a raised page comes nearer and looks larger */
    const mx = zoom > 1 ? 0 : pw * .2, my = zoom > 1 ? 0 : ph * .1, W = pw * (two ? 2 : 1) + mx * 2, H = ph + my * 2;
    cv.dpr = k; cv.width = Math.round(W * k); cv.height = Math.round(H * k); cv.style.cssText = `left:${-mx}px;top:${-my}px;width:${W}px;height:${H}px`;
    const t = { a, b, fwd, p: fwd ? 0 : 1, stiff, front: face(R(lo), true), back: two ? face(L(hi), false) : face(null, false), k, W, H, x0: mx + (two ? pw : 0), y0: H / 2, s0: shift(lo), s1: shift(hi) };
    paint(t); cv.hidden = false; lay(sheet.l, L(lo)); lay(sheet.r, R(hi)); return t;
  }
  function paint(t) {
    const { p, k } = t, N = Math.max(60, Math.round(pw / 2)), bend = t.stiff ? .06 : .42, far = pw * 7, strips = []; let x = 0, z = 0;
    for (let i = 0; i < N; i++) { const s = (i + .5) / N, lag = t.fwd ? 1 - s : s, ang = Math.PI * clamp(p * (1 + bend) - bend * lag, 0, 1), x1 = x + Math.cos(ang) * pw / N, z1 = z + Math.sin(ang) * pw / N; strips.push([x, z, x1, z1, i, ang]); x = x1; z = z1; }
    cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, t.W, t.H); cx.globalAlpha = two ? 1 : clamp((1 - p) * 4, 0, 1);
    /* shade on the page below the leaf */
    const reach = x * 1.12 + (x < 0 ? -10 : 10), below = x > 0 ? R(Math.max(t.a, t.b)) : L(Math.min(t.a, t.b));
    if (below) { const w = clamp(reach, -pw, pw), g = cx.createLinearGradient(t.x0, 0, t.x0 + w, 0), d = .3 * Math.min(1, z / pw * 3 + .15) * (p > 0 && p < 1 ? 1 : 0); g.addColorStop(0, `rgba(16,27,43,${d})`); g.addColorStop(.8, `rgba(16,27,43,${d * .6})`); g.addColorStop(1, 'rgba(16,27,43,0)'); cx.fillStyle = g; cx.fillRect(Math.min(t.x0, t.x0 + w), t.y0 - ph / 2, Math.abs(w), ph); }
    strips.sort((a, b) => a[1] + a[3] - b[1] - b[3]);
    for (const [xa, za, xb, zb, i, ang] of strips) {
      const ka = far / (far - za), kb = far / (far - zb), A = t.x0 + xa * ka, B = t.x0 + xb * kb, h = ph * (ka + kb) / 2, front = B >= A, left = Math.round(Math.min(A, B) * k) / k, w = Math.round(Math.max(A, B) * k) / k - left, im = front ? t.front : t.back, sw = im.width / N; if (w <= 0) continue; /* edges on whole pixels, so strips neither overlap nor leave gaps */
      cx.drawImage(im, (front ? i : N - 1 - i) * sw, 0, sw, im.height, left, t.y0 - h / 2, w, h);
      const dark = front ? .3 * Math.sin(ang) : .16 * Math.sin(ang); if (dark > .004) { cx.fillStyle = `rgba(16,27,43,${dark})`; cx.fillRect(left, t.y0 - h / 2, w, h); }
    }
    bk.style.transform = `translateX(${t.s0 + (t.s1 - t.s0) * soft(p)}px)`;
  }
  /* let the leaf fall to one side, then lay the pages flat */
  function fall(t, to, ms) {
    cancelAnimationFrame(t.raf); const p0 = t.p, t0 = performance.now(); run = t; ms *= Math.max(.35, Math.abs(to - p0));
    return new Promise(done => { t.end = () => { cancelAnimationFrame(t.raf); if (run === t) run = null; if (live) rest(to === (t.fwd ? 1 : 0) ? t.b : t.a); done(); };
      const step = now => { const f = clamp((now - t0) / ms, 0, 1), e = p0 === 0 || p0 === 1 ? soft(f) : 1 - (1 - f) ** 3; t.p = p0 + (to - p0) * e; paint(t); f < 1 ? t.raf = requestAnimationFrame(step) : t.end(); }; t.raf = requestAnimationFrame(step); });
  }
  async function go(v, ms) {
    v = clamp(v, 0, views() - 1); want = v; const me = ++job1; run?.end?.(); if (v === view) return rest(v);
    if (!calm) { await Promise.race([Promise.all(shown(v).concat(shown(view)).map(n => load(n).ok)), wait(1500)]); if (me !== job1) return; }
    if (calm || document.hidden) return rest(v);
    const t = start(view, v); await fall(t, t.fwd ? 1 : 0, ms ?? (t.stiff ? 1050 : 800));
  }

  /* ---------- size and zoom ---------- */
  function size() {
    if (!live) return; run?.end?.(); job1++;
    const W = desk.clientWidth, H = desk.clientHeight - q('.tools').offsetHeight, n = page; two = W >= 820 && W > H * 1.1;
    const gap = W < 700 ? 12 : 16, h0 = Math.min(H - gap * 2, (W - gap * 2 - 20) / (two ? 2 : 1) * RATIO); ph = Math.round(h0 * zoom); pw = Math.round(ph / RATIO);
    bk.style.width = pw * (two ? 2 : 1) + 'px'; bk.style.height = ph + 'px'; bk.style.setProperty('--pw', pw + 'px'); bk.classList.toggle('one', !two); desk.classList.toggle('closeup', zoom > 1);
    q('.less').disabled = zoom === 1; q('.more').disabled = zoom >= top(); want = viewOf(n); rest(want);
  }
  const top = () => desk.clientWidth < 820 ? 3 : 2.5;
  function scale(z) { const fx = (table.scrollLeft + table.clientWidth / 2) / table.scrollWidth, fy = zoom === 1 ? 0 : (table.scrollTop + table.clientHeight / 2) / table.scrollHeight; zoom = clamp(z, 1, top()); size(); table.scrollLeft = fx * table.scrollWidth - table.clientWidth / 2; table.scrollTop = fy * table.scrollHeight - table.clientHeight / 2; }
  let w0 = 0, h0 = 0; new ResizeObserver(() => { if (live && (desk.clientWidth !== w0 || Math.abs(desk.clientHeight - h0) > 90)) { w0 = desk.clientWidth; h0 = desk.clientHeight; size(); } }).observe(desk);

  /* ---------- open and close ---------- */
  function fly(back) {
    /* the cover travels between its place on the project and the desk */
    const b = bk.getBoundingClientRect(), d = desk.getBoundingClientRect(), s = shift(0), bx = b.left - s - d.left, by = b.top - d.top, k = from.w / pw, off = two ? pw : 0;
    const far = `translate(${from.x - bx - off * k}px,${from.y - by}px) scale(${k})`, here = `translate(${s}px,0) scale(1)`;
    const m = bk.animate({ transform: back ? [here, far] : [far, here] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', fill: back ? 'forwards' : 'none' });
    return Promise.race([m.finished, wait(900)]); /* never leave the book stuck if the browser drops the animation */
  }
  const spot = () => { const c = coverBox(cover), j = job.getBoundingClientRect(); return { x: c.x - j.left, y: c.y - j.top, w: c.w, h: c.h }; };
  let opener = null, busy = false;
  async function open(b) {
    if (live) return; opener = b; from = spot(); job.append(desk); job.classList.add('reading'); live = true; zoom = 1; page = 1; w0 = desk.clientWidth; h0 = desk.clientHeight; size();
    scrollTo({ top: job.getBoundingClientRect().top + scrollY - BAR, behavior: calm ? 'auto' : 'smooth' }); desk.focus({ preventScroll: true });
    if (calm) return rest(want = viewOf(resume));
    busy = true; near(viewOf(resume)); await Promise.race([load(1).ok, wait(1500)]); await fly(false); busy = false; if (live && !want) await go(viewOf(resume));
  }
  async function shut() {
    if (!live || busy) return; busy = true; const keep = resume; if (zoom > 1) { zoom = 1; size(); }
    if (!calm) { await go(0, 800); job.classList.remove('reading'); from = spot(); job.classList.add('reading'); desk.classList.add('leaving'); await fly(true); }
    live = false; busy = false; run = null; job1++; resume = keep; job.classList.remove('reading'); desk.classList.remove('leaving'); desk.remove(); bk.getAnimations().forEach(a => a.cancel());
    scrollTo({ top: job.getBoundingClientRect().top + scrollY - BAR, behavior: 'instant' }); opener.focus({ preventScroll: true });
  }

  /* ---------- controls ---------- */
  const next = d => { if (!busy) go(want + d); };
  q('.prev').onclick = () => next(-1); q('.next').onclick = () => next(1); q('.shut').onclick = shut; q('.less').onclick = () => { if (!busy) scale(zoom - .5); }; q('.more').onclick = () => { if (!busy) scale(zoom + .5); };
  sect.onchange = () => { if (!busy) go(viewOf(+sect.value)); }; range.oninput = () => { at.textContent = `Page ${range.value} of ${last}`; }; range.onchange = () => { if (!busy) go(viewOf(+range.value)); };
  desk.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); return shut(); } if (e.target.matches('select,input') || e.altKey || e.ctrlKey || e.metaKey) return;
    const f = { ArrowRight: () => next(1), ArrowLeft: () => next(-1), PageDown: () => next(1), PageUp: () => next(-1), Home: () => busy || go(0), End: () => busy || go(views() - 1), '+': () => busy || scale(zoom + .5), '=': () => busy || scale(zoom + .5), '-': () => busy || scale(zoom - .5) }[e.key]; if (f) { e.preventDefault(); f(); }
  });
  /* drag a page across, or click a side. When zoomed in, dragging moves the page instead */
  let g = null;
  table.addEventListener('pointerdown', e => { if (e.button || busy) return; g = { x: e.clientX, y: e.clientY, id: e.pointerId, sl: table.scrollLeft, st: table.scrollTop, t: null, vx: 0, lx: e.clientX, lt: e.timeStamp }; });
  table.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.hypot(dx, dy) < 7) return; g.on = true; table.setPointerCapture(g.id); }
    if (zoom > 1) { if (e.pointerType === 'mouse') { table.scrollLeft = g.sl - dx; table.scrollTop = g.st - dy; } return; } if (calm) return;
    if (!g.t) { if (run) run.end(); const to = view + (dx < 0 ? 1 : -1); if (to < 0 || to >= views()) return; job1++; want = to; g.t = start(view, to); g.x = e.clientX; run = g.t; g.t.end = () => { run = null; rest(g?.t?.a ?? view); }; return; }
    g.vx = (e.clientX - g.lx) / Math.max(1, e.timeStamp - g.lt); g.lx = e.clientX; g.lt = e.timeStamp;
    const way = pw * (two ? 1.7 : .9), f = clamp((g.t.fwd ? g.x - e.clientX : e.clientX - g.x) / way, 0, 1); g.t.p = g.t.fwd ? f : 1 - f; paint(g.t);
  });
  const drop = e => {
    if (!g || e.pointerId !== g.id) return; const { t, on, vx, x } = g; g = null;
    if (t) { const f = t.fwd ? t.p : 1 - t.p, yes = e.type === 'pointerup' && (f > .35 || (t.fwd ? -vx : vx) > .35); want = yes ? t.b : t.a; fall(t, yes === t.fwd ? 1 : 0, 800); return; }
    if (e.type !== 'pointerup') return;
    if (on) { if (calm && zoom === 1 && Math.abs(e.clientX - x) > 40) next(e.clientX < x ? 1 : -1); return; }
    if (zoom > 1) return; const b = bk.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right) return; next(view === 0 || e.clientX > b.left + b.width * (two ? .5 : .33) ? 1 : -1);
  };
  table.addEventListener('pointerup', drop); table.addEventListener('pointercancel', drop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) run?.end?.(); });
  return { open };
}
}
