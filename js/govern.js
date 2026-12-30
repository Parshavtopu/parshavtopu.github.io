{
/* Who governs what: the district plan's chart of offices, redrawn from img/hier.webp.
   Each office is [name, level, offices under it, key]. Level: 0 sector, 1 state, 2 division, 3 region, 4 district, 5 city, 6 block.
   Links follow the chart as drawn. Only typing slips and cut-off words are repaired. */
const levels = ['Sector', 'State', 'Division', 'Region', 'District', 'City', 'Block'];
const pair = (a, b = a) => [a, 1, [[b, 4]]];
const chain = (l, ...names) => names.reduceRight((under, t) => [t, l, under ? [under] : []], null);
const sectors = [
  ['Water and sanitation', 0, [
    ['Uttarakhand Irrigation Department', 1, [
      ['Irrigation Division', 4, [['Block Irrigation Department', 6, [['Sub-Division Irrigation Office', 6]]], ['Minor Irrigation', 4]]],
      ['Minor Irrigation', 1]]],
    pair('State Water and Sanitation Mission', 'District Water and Sanitation Mission'),
    ['Department of Drinking Water', 1, [
      ['Swajal Project', 1],
      ['Peyjal Nigam Uttarakhand', 1, [['Peyjal', 4, [['Jal Nigam', 4, [['Construction Wing Peyjal', 4]]], ['Jal Sansthan', 4]], 'peyjal']]],
      ['Uttarakhand Jal Sansthan', 1, [], 'sansthan']]]]],
  ['Energy', 0, [pair('State Alternative Energy', 'District Alternative Energy')], 'energy'],
  ['Solid waste', 0, [pair('Uttarakhand Power Corporation', 'Power Distribution Division')]],
  ['Environment and disaster management', 0, [
    ['Uttarakhand Pollution Control Board', 1, [['Pollution Control Regional Office', 3]], 'pollution'],
    ['Uttarakhand Forest Development Corporation', 1, [['Division Office', 2, [['Forest Development Office', 3, [['District Level Manager', 4]]]]]]],
    pair('Disaster Mitigation and Management', 'District Disaster Management'),
    pair('Uttarakhand State Disaster Management Authority', 'District Disaster Management Authority')]],
  ['Tourism', 0, [['Uttarakhand Tourism Development Board', 1, [['Regional Tourism Office', 3, [['District Tourism Development Office', 4]]]]]]],
  ['Transport', 0, [
    ['State Transport Department', 1],
    ['Uttarakhand Transport Corporation', 1, [['Transport Corporation Divisional Office', 2, [['Transport Corporation Regional Office', 3, [['Transport Corporation ARTO', 4]]]]]]]]],
  ['Education', 0, [
    ['Uttarakhand Board of School Education', 1, [['Regional Education Board', 3, [['Chief Education Office', 4, [['Block Education Office', 6]]]]]]],
    ['Department of Higher Education', 1]]],
  ['Health', 0, [['Department of Medical Health and Family', 1, [['Chief Medical Office', 4, [['Assistant Chief Medical Office', 6]]]]]]],
  ['Communications and security', 0, [['Traffic Directorate Uttarakhand Police', 1, [['Senior Superintendent of Police', 4, [['ASP', 6]]]]]]],
  ['Economy', 0, [
    pair('Directorate of Economy and Statistics', 'District Economics Statistical Office'),
    ['Uttarakhand Commercial Tax Department', 1, [['Commercial Tax Office', 2]]],
    pair('Uttarakhand Labour Department', 'Labour Office'),
    ['Directorate of Training and Employment', 1, [['Regional Employment Office', 3, [['District Employment Office', 4]]]]]]],
  ['Housing and development', 0, [
    ['Uttarakhand Housing and Urban Development', 1, [['Town and Country Planning Department', 2], ['District Level Development Authority', 2], ['District Development Office', 4]]],
    ['Urban Development Directorate', 1, [['Divisional Commissioner', 2, [['District Magistrate', 4, [
      ['Municipal Corporation', 5], ['Municipal Council', 5], ['Nagar Panchayat', 5],
      ['Zila Panchayat', 4, [chain(6, 'Block Panchayat', 'ABDO', 'Panchayat Samiti', 'Village/Town Representative', 'Gram Sachiv (15-19 villages)', 'Sarpanch', 'Gram Sevak')]]]]]]]]]],
  ['Village development', 0, [
    pair('Department of Panchayati Raj', 'District Panchayat Office'),
    pair('Cooperative Department', 'District Cooperative Department'),
    pair('Uttarakhand Rural Development Samiti', 'Palayan Ayog'),
    pair('Uttarakhand Rural Development', 'Rural Development Agency'),
    pair('Uttarakhand State Rural Livelihood Mission', 'District Mission Management Unit'),
    pair('Khadi and Village Industry')]],
  ['Public welfare', 0, [
    ['Uttarakhand Social Welfare Department', 1, [['District Social Welfare Office', 4, [['Youth Welfare', 4], ['Women Welfare', 4]]]], 'social'],
    ['State Minority Welfare', 1, [['District Minority Office', 4]], 'minority'],
    pair('Uttarakhand Information and Public Relation', 'District Information Office')]],
  ['Agriculture', 0, [
    ...['Agriculture', 'Horticulture', 'Sugarcane', 'Dairy Development', 'Sericulture', 'Animal Husbandry', 'Soil Testing and Demonstration'].map(d => pair('Department of ' + d)),
    pair('Uttarakhand Agriculture Produce Marketing', 'Uttarakhand Agriculture Produce Marketing Board'),
    pair('Department of Fisheries')]],
  ['Banking', 0, [['Lead Bank of Baroda', 4]]],
  ['Industry', 0, [pair('Directorate of Industries', 'District Industrial Centre'), ['SIIDCUL', 0]]],
  ['No link on the chart', 0, [chain(6, 'Panchayat Officer', 'Panchayat Extension Officer', 'Auditor of Panchayats / Supervisor (P)')], 'loose']
];
/* offices that answer to a second one as well */
const also = [['energy', 'pollution'], ['sansthan', 'peyjal'], ['social', 'minority']];

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:1100px)');
const home = document.getElementById('x-district'), all = [], key = {};
const grow = (a, up, band) => { const n = { t: a[0], l: a[1], up, band, extra: [], deep: up ? up.deep + 1 : 0, id: all.length }; all.push(n); if (a[3]) key[a[3]] = n; n.kids = (a[2] || []).map(k => grow(k, n, band)); return n; };
const tops = sectors.map((s, i) => grow(s, null, i)), loose = key.loose;
also.forEach(([a, b]) => key[b].extra.push(key[a]));
const own = n => n !== loose;
const item = n => `<li${n.up && n.up.kids.length > 1 ? ' class="fork"' : ''}>${own(n) ? `<button type="button" class="of l${n.l}${n.up ? '' : ' top'}" data-n="${n.id}" tabindex="-1">${n.t}<small>${levels[n.l]}${n.extra.map(m => ', also under ' + m.t).join('')}</small></button>` : `<span class="of loose" data-n="${n.id}">${n.t}</span>`}${n.kids.length ? `<ul>${n.kids.map(item).join('')}</ul>` : ''}</li>`;
home.innerHTML = `<div class="wrap"><h3>Who governs what</h3><p class="lead">Each sector has its own chain of offices. Follow one from the state government down to the block.</p>
<div class="picks" role="radiogroup" aria-label="Sector">${['All sectors', ...tops.filter(own).map(n => n.t)].map((t, i) => `<label><input type="radio" name="sec" value="${i - 1}"${i ? '' : ' checked'}>${t}</label>`).join('')}</div>
<p class="pick1"><label for="sec1">Sector</label><select id="sec1">${tops.filter(own).map((n, i) => `<option value="${i}">${n.t}</option>`).join('')}<option value="-1">All sectors</option></select></p>
<div class="gov"><div class="govtop"><p class="crumb" id="crumb" aria-live="polite"></p><div class="cols7" aria-hidden="true">${levels.map((l, i) => `<b class="h${i}">${l}</b>`).join('')}</div></div>
<div class="chart" id="gov"><p class="root">Government of Uttarakhand</p><svg aria-hidden="true"></svg>${tops.map((n, i) => `<ul class="sec${own(n) ? '' : ' off'}" data-b="${i}">${item(n)}</ul>`).join('')}</div></div>
<p class="small">Redrawn from the 2023 group chart for Udham Singh Nagar. Office names and links are as on that chart.</p></div>`;

const chart = document.getElementById('gov'), svg = chart.querySelector('svg'), crumb = document.getElementById('crumb'), root = chart.querySelector('.root');
const bands = [...chart.querySelectorAll('.sec')], radios = [...home.querySelectorAll('.picks input')], sel = document.getElementById('sec1');
all.forEach(n => n.el = chart.querySelector(`[data-n="${n.id}"]`));
const hint = 'Point at a sector to see its chart, then at an office to trace its line.';
let links = [], only = -1, held = null, drawn = new Set();

/* ---------- layout: levels are columns, sectors are rows ---------- */
const GAP = 10, MID = 18, IN = 18;
function lay() {
  const step = only < 0 ? .22 : .12; // one sector on its own is drawn faster
  const big = wide.matches; chart.classList.toggle('flow', big); links = []; svg.textContent = '';
  bands.forEach((b, i) => b.hidden = only >= 0 && i !== only);
  if (!big) { all.forEach(n => n.el.removeAttribute('style')); chart.style.height = ''; return watch(); }
  const W = chart.clientWidth, lane = 30, left = 20, cw = (W - left + lane) / 7, w = cw - lane, X = c => left + c * cw;
  const live = all.filter(n => !bands[n.band].hidden);
  live.forEach(n => { const lone = !n.up || n.up.l !== n.l || n.up.kids.filter(k => k.l === n.l).length < 2; n.in = !n.up ? 0 : n.up.l !== n.l ? 0 : n.up.in + (lone ? 0 : IN); n.x = X(n.l) + n.in; n.w = w - n.in; n.el.style.width = n.w + 'px'; });
  live.forEach(n => n.h = n.el.offsetHeight);
  const free = Array(7).fill(0);
  const put = (n, min) => {
    n.y = Math.max(min, free[n.l]); free[n.l] = n.y + n.h + GAP; let last = n.y;
    n.kids.filter(k => k.l > n.l).forEach(k => { put(k, Math.max(n.y, ...free.slice(n.l + 1, k.l))); for (let c = n.l + 1; c < k.l; c++) free[c] = Math.max(free[c], k.y + MID * 2); last = k.y; });
    if (last > n.y) free[n.l] = Math.max(free[n.l], last + MID * 2);
    n.kids.filter(k => k.l === n.l).forEach(k => put(k, free[n.l]));
  };
  let y = root.offsetHeight + 28; const rules = [];
  const link = (a, b, d) => links.push({ a, b, d, band: b.band });
  tops.forEach((s, i) => { if (bands[i].hidden) return; free.fill(y); put(s, y); y = Math.max(...free) + 6; rules.push(y); y += 16; }); rules.pop();
  chart.style.height = y + 'px';
  let from = root.offsetTop + root.offsetHeight;
  live.forEach(n => {
    n.el.style.left = n.x + 'px'; n.el.style.top = n.y + 'px'; const a = n.up, my = n.y + MID;
    if (!a) { if (own(n)) { link(null, n, `M8,${from}V${my}H${n.x}`); from = my; } return; }
    if (a === loose) return;
    if (a.l === n.l) link(a, n, n.in > a.in ? `M${a.x + 8},${a.y + a.h}V${my}H${n.x}` : `M${a.x + 22},${a.y + a.h}V${n.y}`);
    else { const g = X(a.l) + w + lane / 2; link(a, n, `M${a.x + a.w},${a.y + MID}H${g}V${my}H${n.x}`); }
  });
  /* second parents run in a lane of their own */
  also.forEach(([p, q]) => { const a = key[p], b = key[q]; if (bands[a.band].hidden || bands[b.band].hidden) return;
    if (a.l === b.l) return link(a, b, `M${a.x + 22},${a.y + a.h}V${b.y}`);
    const g = X(b.l) - lane / 2 + 9; link(a, b, `M${a.x + a.w},${a.y + MID + 8}H${g}V${b.y + MID + 8}H${b.x}`); });
  svg.setAttribute('viewBox', `0 0 ${W} ${y}`); svg.style.height = y + 'px';
  bands.forEach((b, i) => { const g = document.createElementNS(svg.namespaceURI, 'g'); g.dataset.b = i; g.innerHTML = links.filter(l => l.band === i).map(l => `<path pathLength="1" d="${l.d}" style="--d:${(l.a ? (l.a.deep + 1) * step : 0).toFixed(2)}s"/>`).join(''); svg.append(g); links.filter(l => l.band === i).forEach((l, k) => l.el = g.children[k]); });
  const path = c => { const p = document.createElementNS(svg.namespaceURI, 'path'); p.setAttribute('class', c); return svg.appendChild(p); };
  path('rule').setAttribute('d', rules.map(v => `M20,${v}H${W}`).join('')); path('run');
  live.forEach(n => n.el.style.setProperty('--d', (n.deep * step + step).toFixed(2) + 's'));
  watch(); shown = undefined; trace(held);
}

/* ---------- each sector is drawn once, from the state down, when it comes into view ---------- */
let eye;
const state = (i, s) => [bands[i], svg.querySelector(`g[data-b="${i}"]`)].forEach(e => { if (!e) return; e.classList.toggle('bare', s === 'bare'); e.classList.toggle('build', s === 'build'); });
function watch() {
  eye?.disconnect(); if (calm) return;
  eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = all[+e.target.dataset.n].band; eye.unobserve(e.target); drawn.add(i); state(i, 'build'); setTimeout(() => drawn.has(i) && state(i, ''), 3200); }), { rootMargin: '0px 0px -8% 0px' });
  bands.forEach((b, i) => { if (b.hidden) return; if (drawn.has(i)) return state(i, ''); state(i, 'bare'); eye.observe(tops[i].el); });
}
const finish = () => { eye?.disconnect(); bands.forEach((b, i) => { drawn.add(i); state(i, ''); }); };
addEventListener('beforeprint', finish);

/* ---------- trace one office: everything above it and everything below ---------- */
let shown;
function trace(n) {
  if (n === shown && n !== held) return; shown = n;
  const on = new Set(), line = new Set(), ups = [];
  if (n) {
    const up = m => { on.add(m); [m.up, ...m.extra].filter(Boolean).forEach(p => { line.add(p.id + '>' + m.id); up(p); }); if (!m.up) tops.slice(0, m.band + 1).forEach(t => line.add('>' + t.id)); };
    const down = m => all.forEach(k => { if (k.up === m || k.extra.includes(m)) { line.add(m.id + '>' + k.id); on.add(k); down(k); } });
    up(n); down(n); for (let m = n; m; m = m.up) if (own(m)) ups.unshift(m);
  }
  chart.classList.toggle('tracing', !!n);
  all.forEach(m => m.el.classList.toggle('lit', on.has(m))); root.classList.toggle('lit', !!n && ups[0]?.l === 0);
  links.forEach(l => l.el.classList.toggle('lit', line.has((l.a?.id ?? '') + '>' + l.b.id)));
  const run = svg.querySelector('.run'); // one unbroken path, because dashes restart after a gap; offices cover the joins
  if (run) { run.remove(); if (n && !calm) { const d = ups.map(m => links.find(l => l.b === m && l.a === m.up)?.d || '').join('').replace(/(?!^)M/g, 'L'); if (d) { run.setAttribute('d', d); const len = run.getTotalLength(); run.style.setProperty('--len', len.toFixed(1) + 'px'); run.style.animationDuration = Math.max(.9, len / 900).toFixed(2) + 's'; } } else run.removeAttribute('d'); svg.append(run); }
  crumb.textContent = n ? '' : hint;
  if (n) [...(ups[0]?.l === 0 ? ['Government of Uttarakhand'] : []), ...ups.map(m => m.t)].forEach((t, i, a) => { const s = document.createElement(i === a.length - 1 ? 'b' : 'span'); s.textContent = t; crumb.append(i ? ' › ' : '', s); });
}
const at = e => { const b = e.target.closest?.('button.of'); return b && all[+b.dataset.n]; };
chart.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || held) return; trace(at(e) || null); });
chart.addEventListener('pointerleave', () => { if (!held) trace(null); });
chart.addEventListener('click', e => { const n = at(e); held = n && n !== held ? n : null; trace(held); if (n) rove(n); });

/* keyboard: one tab stop, arrows move along the chart */
let spot = all[0]; const rove = n => { spot.el.tabIndex = -1; spot = n; n.el.tabIndex = 0; }; rove(spot);
chart.addEventListener('focusin', e => { const n = at(e); if (!n) return; if (e.target.matches(':focus-visible')) { finish(); rove(n); held = null; trace(n); } });
chart.addEventListener('focusout', e => { if (!chart.contains(e.relatedTarget) && !held) trace(null); });
chart.addEventListener('keydown', e => {
  const n = at(e); if (!n) return; const seq = all.filter(m => own(m) && !bands[m.band].hidden), i = seq.indexOf(n);
  const to = { ArrowDown: seq[i + 1], ArrowUp: seq[i - 1], ArrowLeft: n.up, ArrowRight: n.kids[0], Home: seq[0], End: seq.at(-1) }[e.key];
  if (e.key === 'Escape') { held = null; trace(null); }
  if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') e.preventDefault();
  if (to && own(to)) { rove(to); to.el.focus(); to.el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
});

/* ---------- choose a sector ---------- */
function choose(i) {
  only = i; held = null; radios[i + 1].checked = true; sel.value = i; drawn = new Set(); trace(null); rove(tops[Math.max(0, i)]); lay();
}
/* a mouse only has to rest on a sector. The short wait lets it cross other buttons on the way to the chart,
   and a page scrolling under a still mouse does not count */
let wait = 0, over = null; const picks = home.querySelector('.picks');
picks.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return;
  const r = e.target.closest('label')?.firstElementChild || null; if (r === over) return;
  over = r; clearTimeout(wait); if (r && +r.value !== only) wait = setTimeout(() => choose(+r.value), 130);
});
picks.addEventListener('pointerleave', () => { over = null; clearTimeout(wait); });
radios.forEach(r => r.addEventListener('change', () => { clearTimeout(wait); choose(+r.value); })); sel.addEventListener('change', () => choose(+sel.value));
wide.addEventListener('change', () => choose(wide.matches ? -1 : 0));
let was = 0; new ResizeObserver(() => { if (chart.clientWidth !== was) { was = chart.clientWidth; lay(); } }).observe(chart);
document.fonts?.ready.then(lay);
choose(wide.matches ? -1 : 0);
}
