/* "Then I moved the test cells": the score of three models as the empty ring around the test cells grows, and the cells on the map.
   Scores: table T12 of the study's own results. data/cells.png holds one of the five folds, one pixel per 29.5 m cell:
   red = 80 city, 160 labelled, 240 test cell; green = distance to the nearest test cell in steps of 5 m */
(() => {
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gaps = [0, 200, 500, 800, 1000], models = ['Random Forest', 'XGBoost', '1D CNN'];
  const auc = [[.820, .723, .659, .655, .643], [.811, .741, .694, .654, .632], [.775, .681, .624, .568, .566]];
  /* control: Random Forest with the same number of training cells dropped at random instead of nearby */
  const ctl = [.820, .822, .813, .811, .814];
  const say = [
    'This is the main test. But cells at the edge of a block still have training cells right beside them.',
    'Drop the training cells within 200 m and all three scores fall at once.',
    'At 500 m some signal is left, but much less than the first test suggested.',
    'At 800 m the 1D CNN is not far above a coin toss.',
    'Dropping the same number of cells at random hardly changes the score. So it was the nearby cells that helped, not the number of them.'];
  const near = [...document.querySelectorAll('#seg input')], W = 640, H = 300, L = 40, R = 8, T = 12, B = 46;
  const x = g => L + g / 1000 * (W - L - R), y = v => T + (.9 - v) / .4 * (H - T - B), path = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(gaps[i])} ${y(v)}`).join('');

  /* ---------- chart ---------- */
  $('curve').innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
    ${[.6, .7, .8, .9].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
    <path class="half" d="M${L} ${y(.5)}H${W - R}"/><text x="${L - 8}" y="${y(.5) + 5}" text-anchor="end">0.5</text><text x="${L + 8}" y="${y(.5) - 7}">Chance</text>
    ${gaps.map(g => `<text x="${x(g)}" y="${H - 22}" text-anchor="${g === 1000 ? 'end' : 'middle'}">${g}</text>`).join('')}<text x="${W - R}" y="${H - 2}" text-anchor="end">Width of the ring, in metres</text>
    <path class="ctl" d="${path(ctl)}"/>
    <path class="at" d="M0 ${T}V${y(.5)}"/><text x="${W - R}" y="${y(.84)}" text-anchor="end">Random Forest, as many cells dropped at random</text>
    ${auc.map((a, m) => `<path class="ln" style="stroke:var(--m${m})" d="${path(a)}"/>${a.map((v, i) => `<circle cx="${x(gaps[i])}" cy="${y(v)}" r="5" style="fill:var(--m${m})"/>`).join('')}`).join('')}</svg>`;
  const svg = $('curve').firstElementChild, at = svg.querySelector('.at'), dots = [...svg.querySelectorAll('circle')];
  $('now').innerHTML = models.map((m, i) => `<div style="--c:var(--m${i})"><b></b>${m}</div>`).join('');
  const nums = [...document.querySelectorAll('#now b')];
  $('scores').innerHTML = `<table><thead><tr><th scope="col">Ring</th>${models.map(m => `<th scope="col">${m}</th>`).join('')}</tr></thead><tbody>${gaps.map((g, i) => `<tr><th scope="row">${g ? g.toLocaleString('en') + ' m' : 'None'}</th>${auc.map(a => `<td>${a[i].toFixed(3)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="note">Area under the ROC curve (AUC). 0.5 is chance, 1 is perfect.</p>`;

  /* ---------- map ---------- */
  const cv = $('cells'), c = cv.getContext('2d'), im = new Image(); let px = null, ring = 0, run = 0;
  const small = Object.assign(document.createElement('canvas'), { width: 426, height: 555 }).getContext('2d', { willReadFrequently: true });
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function paint(r) {
    ring = r; if (!px) return;
    const col = { city: hex('#E2E9F1'), zone: hex('#F7D9CE'), out: hex('#AEBBC8'), train: hex(getComputedStyle(cv).getPropertyValue('--water').trim()), test: hex('#FF5A36') };
    const o = new ImageData(px.width, px.height), a = px.data, b = o.data;
    for (let i = 0; i < a.length; i += 4) {
      const t = a[i]; if (!t) continue;
      const inside = a[i + 1] * 5 < r, k = t === 240 ? col.test : t === 160 ? inside ? col.out : col.train : inside ? col.zone : col.city;
      b[i] = k[0]; b[i + 1] = k[1]; b[i + 2] = k[2]; b[i + 3] = 255;
    }
    small.putImageData(o, 0, 0); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(small.canvas, 0, 0, cv.width, cv.height);
  }
  new IntersectionObserver((e, me) => { if (!e[0].isIntersecting) return; me.disconnect(); im.src = 'data/cells.png'; }, { rootMargin: '600px' }).observe(cv);
  im.onload = () => { small.drawImage(im, 0, 0); px = small.getImageData(0, 0, 426, 555); paint(ring); };
  addEventListener('look', () => paint(ring));

  /* ---------- choose a ring ---------- */
  function set(i) {
    const from = ring, to = gaps[i], t0 = performance.now(), id = ++run;
    nums.forEach((n, m) => n.textContent = auc[m][i].toFixed(3)); $('say').textContent = say[i];
    at.style.transform = `translateX(${x(to)}px)`; dots.forEach((d, n) => d.setAttribute('r', n % 5 === i ? 8 : 5));
    if (calm || !px) return paint(to);
    /* the ring grows outwards from the test cells */
    (function step(t) { if (id !== run) return; const u = Math.min(1, Math.max(0, (t - t0) / 700)); paint(from + (to - from) * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(step); })(t0);
  }
  $('seg').addEventListener('change', e => set(near.indexOf(e.target)));
  /* the chart works as a switch too: point at it, or tap it */
  const pick = e => {
    const r = svg.getBoundingClientRect(), g = ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * 1000;
    const i = gaps.reduce((b, v, n) => Math.abs(v - g) < Math.abs(gaps[b] - g) ? n : b, 0);
    if (!near[i].checked) { near[i].checked = true; set(i); }
  };
  svg.addEventListener('pointermove', e => e.pointerType === 'mouse' && pick(e)); svg.addEventListener('click', pick);
  set(Math.max(0, near.findIndex(n => n.checked)));
})();
