{
/* Who governs what: the district plan's chart of offices, redrawn from img/hier.webp as a flowchart that reads top to bottom.
   Everything shows at once: six rows of sectors, and in each row one band per level. Each office is [name, level, offices under it, key]. Level: 0 sector, 1 state, 2 division, 3 region, 4 district, 5 city, 6 block.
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
/* which sectors stand side by side. Nine offices fit across. Energy stays beside the environment because they share an office */
const plan = [
  ['Water and sanitation', 'Solid waste'],
  ['Energy', 'Environment and disaster management', 'Tourism', 'Transport', 'Health'],
  ['Housing and development', 'Industry'],
  ['Village development', 'Education', 'Communications and security'],
  ['Public welfare', 'Economy', 'Banking'],
  ['Agriculture']];
const ACROSS = 9;

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, home = document.getElementById('x-district'), all = [], key = {};
const grow = (a, up) => { const n = { t: a[0], l: a[1], up, extra: [], id: all.length }; all.push(n); if (a[3]) key[a[3]] = n; n.kids = (a[2] || []).map(k => grow(k, n)); return n; };
const tops = Object.fromEntries(sectors.map(s => [s[0], grow(s, null)])), loose = key.loose;
also.forEach(([a, b]) => key[b].extra.push(key[a]));
/* a long line of offices inside one level runs sideways instead of down */
const line = n => { const a = [n]; while (a.at(-1).kids.length === 1 && a.at(-1).kids[0].l === n.l) a.push(a.at(-1).kids[0]); return a; };
const gram = all.find(n => n.t === 'Block Panchayat'), house = tops['Housing and development'];

const item = n => `<li><span class="of l${n.l}${n.up ? '' : ' top'}" data-n="${n.id}">${n.t}<small> ${levels[n.l]}${n.extra.map(m => ', also under ' + m.t).join('')}</small></span>${n.kids.length ? `<ul>${n.kids.map(item).join('')}</ul>` : ''}</li>`;
const free = `<li class="free"><small>No link on the chart:</small><ul>${line(loose.kids[0]).map(n => `<li><span class="of loose" data-n="${n.id}">${n.t}</span></li>`).join('')}</ul></li>`;
home.innerHTML = `<div class="wrap"><h3>Who governs what</h3><p class="lead">Every sector has its own line of offices, from the state government down to the block. Follow the arrows from top to bottom.</p>
<div class="chart" id="gov"><p class="root">Government of Uttarakhand</p>${plan.map(r => `<div class="row"><div class="gsheet"><div class="bands" aria-hidden="true"></div><svg aria-hidden="true"></svg><ul>${r.map(t => item(tops[t])).join('')}${r.includes(house.t) ? free : ''}</ul></div></div>`).join('')}</div>
<p class="small">Redrawn from the 2023 group chart for Udham Singh Nagar. Office names and links are as on that chart. Dashed offices have no link there.</p></div>`;
const chart = document.getElementById('gov'), rows = [...chart.querySelectorAll('.row')];
all.forEach(n => n.el = chart.querySelector(`[data-n="${n.id}"]`));

/* ---------- layout: columns come from the offices below, bands from the level ---------- */
const SIDE = 76, TOP = 34, GAP = 38, HEAD = 15, LEAST = 960;
/* offices drawn beside their parent, not under it */
const beside = k => k.up && k.l === 0;
const size = n => n.cols = n === gram ? 1 : Math.max(1, n.kids.reduce((t, k) => t + size(k), 0));
function place(n, c, sub) {
  n.sub = sub; const low = n.kids.filter(k => !beside(k)), wide = low.reduce((t, k) => t + k.cols, 0) || 1; n.c = c + wide / 2;
  if (n === gram) return; // placed by snake()
  let x = c; low.forEach(k => { place(k, x, k.l === n.l ? sub + 1 : 0); x += k.cols; });
  n.kids.filter(beside).forEach(k => { place(k, x, sub); x += k.cols; });
}
/* the village line runs to the left under the city offices, turns, and comes back */
function snake() { line(gram).forEach((n, i) => { const last = gram.c; n.sub = i < 4 ? 0 : 1; n.c = i < 4 ? last - i : last - 3 + i - 4; n.turn = i; }); }

function lay() {
  const W = chart.clientWidth, cw = (W - SIDE) / ACROSS, w = cw - 12, narrow = W < LEAST;
  home.classList.toggle('gtree', narrow);
  /* narrow screens: the same nesting, drawn downwards by the styles */
  if (narrow) return rows.forEach(row => { row.links = []; row.querySelectorAll('.gsheet, .of').forEach(e => e.style.cssText = ''); row.querySelectorAll('li').forEach((e, i) => e.style.setProperty('--d', Math.min(i * .07, 2.6).toFixed(2) + 's')); });
  rows.forEach((row, r) => {
    const names = plan[r], live = []; let c = 0;
    names.forEach(t => { const n = tops[t]; size(n); place(n, c, 0); c += n.cols; (function add(m) { live.push(m); m.kids.forEach(add); })(n); });
    if (live.includes(gram)) { snake(); line(loose.kids[0]).forEach((n, i) => { n.sub = 0; n.c = i + .5; live.push(n); }); }
    live.forEach(n => { n.el.style.width = w + 'px'; n.el.style.height = ''; });
    live.forEach(n => n.h = n.el.offsetHeight);
    /* one height for every office on the same line, so the lines between them start level */
    let y = TOP; const tall = {}, top = {}, bands = [];
    levels.forEach((name, l) => {
      const here = live.filter(n => n.l === l); if (!here.length) return; const from = y; y += GAP / 2;
      for (let s = 0; s <= Math.max(...here.map(n => n.sub)); s++) { const k = l + '.' + s; tall[k] = Math.max(...here.filter(n => n.sub === s).map(n => n.h)); top[k] = y; y += tall[k] + GAP; }
      y -= GAP / 2; bands.push(`<b class="h${l}" style="top:${from}px;height:${y - from}px"><span>${name}</span></b>`);
    });
    live.forEach(n => { const k = n.l + '.' + n.sub; n.h = tall[k]; n.y = top[k]; n.mid = SIDE + n.c * cw; n.x = n.mid - w / 2; Object.assign(n.el.style, { left: n.x + 'px', top: n.y + 'px', height: n.h + 'px' }); });
    const order = Object.keys(top), step = n => order.indexOf(n.l + '.' + n.sub) * .22 + (n.turn || 0) * .1;
    live.forEach(n => n.el.parentNode.style.setProperty('--d', (step(n) + .25).toFixed(2) + 's'));
    row.querySelector('.bands').innerHTML = bands.join('');
    const sheet = row.querySelector('.gsheet'), svg = row.querySelector('svg'); sheet.style.cssText = `width:${W}px;height:${y}px`; svg.setAttribute('viewBox', `0 0 ${W} ${y}`);
    const links = [], link = (a, b, d) => links.push({ a, b, d });
    const heads = names.map(t => tops[t]); link(null, heads.at(-1), `M0,${HEAD}H${heads.at(-1).mid}V${heads.at(-1).y}`); heads.slice(0, -1).forEach(n => link(null, n, `M${n.mid},${HEAD}V${n.y}`));
    live.forEach(n => {
      const a = n.up; if (!a || n.el.matches('.loose')) return;
      const my = n.y + n.h / 2;
      if (beside(n)) return link(a, n, `M${a.x + w},${my}H${n.x}`);
      if (n.turn && a.turn !== undefined && n.sub === a.sub) return link(a, n, n.c < a.c ? `M${a.x},${my}H${n.x + w}` : `M${a.x + w},${my}H${n.x}`);
      link(a, n, Math.abs(a.mid - n.mid) < 1 ? `M${a.mid},${a.y + a.h}V${n.y}` : `M${a.mid},${a.y + a.h}V${a.y + a.h + 12}H${n.mid}V${n.y}`);
    });
    also.forEach(([p, q]) => { const a = key[p], b = key[q]; if (!live.includes(a)) return;
      if (a.l === b.l) return link(a, b, `M${a.x + w},${a.y + a.h / 2}H${b.x}`);
      const at = b.mid + (a.mid < b.mid ? -18 : 18); link(a, b, `M${a.mid},${a.y + a.h}V${b.y - 13}H${at}V${b.y}`); });
    const free = loose.kids[0]; if (live.includes(free)) line(free).slice(1).forEach(n => links.push({ a: n.up, b: n, d: `M${n.up.x + w},${n.y + n.h / 2}H${n.x}`, plain: true }));
    svg.innerHTML = `<defs><marker id="tip${r}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path class="tip" d="M0,0L8,4L0,8z"/></marker></defs>` + links.map(l => `<path pathLength="1" d="${l.d}"${l.plain ? ' class="plain"' : ` marker-end="url(#tip${r})"`} style="--d:${(l.a ? step(l.a) + .3 : 0).toFixed(2)}s"/>`).join('');
    links.forEach((l, i) => l.el = svg.children[i + 1]); row.links = links;
  });
}

/* ---------- each row is drawn once, from the state down, when it comes into view ---------- */
const finish = () => rows.forEach(r => r.classList.remove('bare', 'build'));
if (!calm) {
  const eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const r = e.target; eye.unobserve(r); r.classList.replace('bare', 'build'); setTimeout(() => r.classList.remove('build'), 4200); }), { rootMargin: '0px 0px -18% 0px' });
  rows.forEach(r => { r.classList.add('bare'); eye.observe(r); }); addEventListener('beforeprint', finish);
}

/* ---------- a mouse resting on an office marks its line, above and below. Nothing is hidden without it ---------- */
chart.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const el = e.target.closest?.('.of'), n = el && all[+el.dataset.n], on = new Set();
  const up = m => { on.add(m); [m.up, ...m.extra].filter(Boolean).forEach(up); }, down = m => { on.add(m); all.forEach(k => (k.up === m || k.extra.includes(m)) && down(k)); };
  if (n) { up(n); down(n); }
  all.forEach(m => m.el?.classList.toggle('lit', on.has(m))); rows.forEach(r => r.links.forEach(l => { const lit = on.has(l.b) && (!l.a || on.has(l.a)); l.el.classList.toggle('lit', lit); if (lit) l.el.parentNode.append(l.el); }));
});
chart.addEventListener('pointerleave', () => chart.querySelectorAll('.lit').forEach(e => e.classList.remove('lit')));

let was = 0; new ResizeObserver(() => { if (chart.clientWidth !== was) { was = chart.clientWidth; lay(); } }).observe(chart);
document.fonts?.ready.then(lay); lay();
}
