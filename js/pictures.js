/* The main picture of each project builds up once, in the order it is read, when it comes into view.
   Nothing is hidden from people who switch movement off, or if this file fails: the full picture is always underneath.
   "Patches" are see-through pictures in the same frame, holding only what the ground looks like without one layer. Wiping a patch off reveals that layer. */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const soft = 'cubic-bezier(.4,.1,.3,1)', pic = id => document.querySelector(`#${id} .pic`);
  const fetchPic = src => { const i = new Image(); i.src = src; i.alt = ''; i.className = 'patch'; return i.decode().then(() => i); };

  /* box: what to watch. ready: loads and sets the first frame. play: returns the animations. end: puts the plain picture back */
  function once(box, ready, play, end) {
    let state = 0, stay = 0, runs = [];
    const stop = () => { if (state === 3) return; state = 3; clearTimeout(stay); near.disconnect(); seen.disconnect(); runs.forEach(a => a.cancel()); end(); };
    const near = new IntersectionObserver(async e => { if (state || !e[0].isIntersecting) return; state = 1; near.disconnect(); try { await ready(() => state === 1); } catch { return stop(); } if (state === 1) { state = 2; seen.observe(box); } }, { rootMargin: '900px' });
    /* wait a moment, so that a picture the page only scrolls past keeps its turn */
    const seen = new IntersectionObserver(e => { clearTimeout(stay); if (e.at(-1).isIntersecting) stay = setTimeout(() => { seen.disconnect(); runs = play(); Promise.all(runs.map(a => a.finished)).then(stop, () => {}); }, 250); }, { threshold: .45 });
    near.observe(box); addEventListener('beforeprint', stop, { once: true }); return stop;
  }

  /* maps: one layer after another, west to east */
  for (const [id, names] of [['cwin', ['gwl-city3d-water', 'gwl-city3d-homes']], ['vegetation', ['delta-map-1', 'delta-map-2', 'delta-map-3']]]) {
    const box = pic(id), img = box.querySelector('img'); let on = [];
    once(box, async live => { img.loading = 'eager'; const got = await Promise.all([...names.map(n => fetchPic(`img/${n}.webp`)), img.decode()]); if (live()) { on = got.slice(0, -1); img.after(...on); } },
      () => on.map((p, i) => p.animate({ clipPath: ['inset(0)', 'inset(0 0 0 100%)'] }, { duration: 1500, delay: 200 + i * 1250, easing: soft, fill: 'both' })), () => on.forEach(p => p.remove()));
  }

  /* chart of offices: one level of government after another, from the sectors down to the block */
  {
    const box = pic('district'), img = box.querySelector('img'), rows = [.096, .412, .59, .753, .811, 1];
    const cut = f => { const pad = parseFloat(getComputedStyle(img).paddingTop), w = img.offsetWidth - pad * 2, h = img.offsetHeight - pad * 2, k = Math.min(w / img.naturalWidth, h / img.naturalHeight) * img.naturalHeight; return `inset(0 0 ${(pad + (h - k) / 2 + k * (1 - f)).toFixed(1)}px 0)`; };
    once(box, async live => { img.loading = 'eager'; await img.decode(); if (live()) img.style.clipPath = cut(rows[0]); },
      () => [img.animate(rows.flatMap((f, i) => i ? [{ clipPath: cut(f), offset: i / 5 - .07 }, { clipPath: cut(f), offset: i / 5 }] : [{ clipPath: cut(f), offset: 0 }]).map(k => ({ ...k, easing: soft })), { duration: 4000 })], () => img.style.clipPath = '');
  }

  /* reports: the cover opens far enough to show the contents page, then closes */
  for (const id of ['arctic', 'tripura']) {
    const box = pic(id), img = box.querySelector('img'), leaf = box.querySelector('.leaf0');
    const stop = once(box, async () => { img.loading = 'eager'; const src = `reports/${id}/003.webp`; await Promise.all([fetchPic(src), img.decode()]); leaf.style.backgroundImage = `linear-gradient(90deg,rgba(16,27,43,.3),transparent 30%),url(${src})`; },
      () => { const t = { duration: 3200, delay: 150, easing: 'linear' }, at = (a, s) => `perspective(3000px) scale(${s}) rotateY(${a}deg)`;
        return [img.animate([{ transform: at(0, 1), easing: soft }, { transform: at(-62, .88), offset: .38 }, { transform: at(-62, .88), offset: .6, easing: soft }, { transform: at(0, 1) }], t),
          leaf.animate([{ opacity: 1, transform: 'none', easing: soft }, { opacity: 1, transform: 'scale(.88)', offset: .38 }, { opacity: 1, transform: 'scale(.88)', offset: .6, easing: soft }, { opacity: 1, transform: 'none' }], t)]; }, () => {});
    /* the book measures the cover when it opens, so the cover must be at rest */
    document.querySelectorAll(`[data-book=${id}]`).forEach(b => b.addEventListener('click', stop, true));
  }

  /* dashboard: the twelve built-up areas land on the map, the two highest groups in the order of the legend. Places in pixels of d_water.webp, 1800 by 1012 */
  {
    const box = document.querySelector('.shot'), img = box.querySelector('img'), high = '#8A1B04', mid = '#CA500B'; let on = [];
    const pins = [[1060, 453, high], [1039, 655, high], [662, 933, high], [820, 632, mid], [943, 672, mid], [839, 673, mid], [806, 700, mid], [878, 762, mid], [892, 777, mid], [881, 781, mid], [720, 816, mid], [771, 888, mid]];
    const stop = once(box, async live => { img.loading = 'eager'; const [bare] = await Promise.all([fetchPic('img/d_water-bare.webp'), img.decode()]); if (!live()) return;
      on = [bare, ...pins.map(p => { const i = document.createElement('i'); i.className = 'pin'; i.style.cssText = `left:${p[0] / 18}%;top:${p[1] / 10.12}%;background:${p[2]}`; return i; })]; img.after(...on); },
      () => on.slice(1).map((p, i) => p.animate({ transform: ['scale(0)', 'scale(1.7)', 'scale(1)'] }, { duration: 420, delay: 200 + i * 170, easing: 'ease-out', fill: 'both' })), () => on.forEach(p => p.remove()));
    document.getElementById('views').addEventListener('change', stop, true);
  }
}
