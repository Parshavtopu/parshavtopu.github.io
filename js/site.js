{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const base = document.currentScript.src.replace(/js\/site\.js.*$/, '');

/* ---------- projects ---------- */
const W = '#fff', I = '#101B2B';
const jobs = [
  { id: 'hotspots', n: 1, t: 'Urban flood hotspots', s: ['Urban flood', 'hotspots'], c: 'water', fg: W, at: [392, 128], p: '360,40 660,40 560,330 330,300' },
  { id: 'dashboard', n: 2, t: 'Dehradun water planning', s: ['Dehradun water', 'planning'], c: 'water', fg: W, at: [76, 398], p: '40,300 300,328 548,362 470,562 40,502' },
  { id: 'arctic', n: 3, t: 'Arctic ice melt and the Indian coastline', s: ['Arctic ice melt'], c: 'climate', fg: W, at: [862, 118], p: '830,40 1160,40 1160,230 772,190' },
  { id: 'cwin', n: 4, t: 'City Water Information Network, Gwalior', s: ['Gwalior water', 'network'], c: 'water', fg: W, at: [76, 122], p: '40,40 330,40 300,298 40,270' },
  { id: 'vegetation', n: 5, t: 'Vegetation classification, Canada', s: ['Vegetation', 'classification'], c: 'land', fg: W, at: [806, 306], p: '764,218 1160,258 1160,432 902,442 692,382' },
  { id: 'district', n: 6, t: 'District development plan', s: ['District', 'plan'], c: 'civic', fg: W, at: [676, 546], p: '682,410 890,470 860,680 542,680' },
  { id: 'tripura', n: 7, t: 'Swadesh Darshan 2.0, Tripura', s: ['Tripura tourism'], c: 'visit', fg: I, at: [76, 620], p: '40,532 460,592 420,680 40,680' }
];
const detail = {
  arctic: { h: 'Arctic ice melt and the Indian coastline', w: 'AccionLAND for IGSD, December 2024', d: 'How far does melting Arctic and Greenland ice raise the sea around South Asia, and who lives in its reach? I wrote the report, from climate analysis to coastal risk.', l: ['Traced meltwater from the Arctic to the Indian Ocean with geoid and surface models', 'Mapped ice thickness by subtracting the bare bed from the ice surface', 'Measured global snow cover falling from 46.7 to 44.3 million km² between 2000 and 2023', 'Combined 14 weighted layers into a coastal risk map on a 1 km grid'], k: [['91', 'pages'], ['36', 'maps'], ['4', 'countries']], img: 'arctic', cover: 1, book: 'arctic', alt: 'Cover of the Arctic ice melt report', extra: 'x-arctic', a: ['Open the PDF (13 MB)', 'reports/Arctic_Ice_Melt_Report.pdf'] },
  cwin: { h: 'City Water Information Network, Gwalior', w: 'AccionLAND with NIUA and UNESCO, August 2024', d: 'A pilot dashboard that helps Gwalior plan used water, storm water and rainwater together, and not only look for new sources.', l: ['Curated the spatial data and led QField surveys', 'Digitised water, storm water and 3 km reuse layers', 'Tested water quality and joined workshops with the municipal corporation'], k: [['378.39', 'km² mapped'], ['66', 'wards'], ['11.58 lakh', 'residents']], img: 'gwl-city3d', alt: 'Map of Gwalior in 3D with buildings, wards and water', cover: 1, extra: 'x-cwin', a: ['Open the dashboard', 'https://iuwm.niua.in/dashboard?refresh=true'] },
  vegetation: { h: 'Vegetation classification, Canada', w: 'AccionLAND and iGEO, September 2025', d: 'Training data for a model that recognises vegetation in the Peace-Athabasca Delta, in Wood Buffalo National Park. I digitised high-confidence land cover from WorldView-2 images and orthophotos.', l: ['Outlined areas whose class was clear in the image, to train and check the model', 'Sorted them into ten classes, from open water to upland forest', 'Delivered land cover maps with written methodology', 'Worked in GIS, Google Earth and Excel'], k: [['10', 'land cover classes'], ['44,807', 'km² national park']], img: 'delta-map', alt: 'Digitised areas in colour over a satellite image of the Peace-Athabasca Delta', extra: 'x-vegetation' },
  district: { h: 'District development plan', w: 'Udham Singh Nagar, group work, August to December 2023', d: 'Who governs a district, and where does the money go? I worked on governance and budgets, from state departments down to the block.', l: ['Mapped 18 sectors across five levels of government', 'Found little public data, and open meetings only twice a year in some villages', 'Agriculture used about 67% of its budget on average'], k: [['18', 'sectors'], ['5', 'levels']], img: 'hier', fit: 1, alt: 'Chart of departments from state to block level for each sector', extra: 'x-district' },
  tripura: { h: 'Swadesh Darshan 2.0, Tripura', w: 'IPE Global for the Ministry of Tourism, June 2023', d: 'The inception report for the master plans of Agartala and Unakoti, prepared by the IPE Global team during my internship. It sets out where each plan should apply, who must be consulted and what to survey.', l: ['Profiles of both destinations, with travel links and visitor numbers', 'Overlay of transport, attractions, hotels and boundaries to fix each study area', 'Stakeholders placed by influence and interest, from ministries to village councils', 'Street vending assessment, street design and land use maps'], k: [['66', 'pages'], ['12', 'maps'], ['24', 'month work plan']], img: 'tripura', cover: 1, book: 'tripura', alt: 'Cover of the Swadesh Darshan 2.0 Tripura inception report', extra: 'x-tripura', a: ['Open the PDF (10 MB)', 'reports/Tripura_Inception_Report.pdf'] }
};

/* the i at the end of every project: sources, how the data was used, what to keep in mind. Only what the reports and dashboard state */
const info = {
  hotspots: { s: ['Radar: Copernicus Sentinel-1, read in Google Earth Engine. Contains modified Copernicus Sentinel data', 'Elevation: SRTM 1 arc-second', 'Rainfall: CHIRPS v3, June to September, 2020 to 2026', 'Built-up index: Copernicus Sentinel-2, 18 May 2026', 'Farmland: ESA WorldCover 2021', 'Building cover: Google Open Buildings V3. Footprints on the risk by building map: Microsoft', 'Maps and charts: Parshav Topu'],
    u: ['19 layers were put on one grid of 29.5 m cells. Ten were used in the final models', 'Radar images from before and after heavy rain gave the 11,579 labelled cells', 'The 32 reported waterlogging places were kept for checking the maps'],
    d: ['The article is in preparation. Results may change', 'A radar flag is not a confirmed flood. Buildings, parked lorries and trains can give the same signal', 'Scores are relative. They are not flood probabilities', 'The labelled cells cover 14% of the city. Scores elsewhere are estimates', 'The built-up index comes from one image, taken after most of the flood dates'] },
  dashboard: { s: ['Maps: Parshav Topu, made from the data below', 'Elevation, slope and streams: SRTM 1 arc-second', 'Rainfall: CHIRPS v3.0, 1998 to 2025', 'Waterlogging signal: Copernicus Sentinel-1. Contains modified Copernicus Sentinel data', 'Buildings: Google Open Buildings V3', 'Parks and water tanks: © OpenStreetMap contributors (ODbL), through Overture Maps', 'Wards, storm drains, tube wells and rivers: Dehradun Smart City', 'Slum settlements: site visits and the City Development Plan, 2007', 'Background maps: OpenStreetMap contributors, drawn by CARTO. Satellite pictures: Esri'],
    u: ['Eight heavy rains between 2020 and 2025 were compared with dry days to rank waterlogging areas', 'Storm storage assumes water 30 cm deep in each park', '<a href="https://parshavtopu.github.io/Dehradun-Dashboard/sources.html">Source and limits of every layer</a>'],
    d: ['Storm simulations are not calibrated. Use long station records from IMD before any design work', 'Ranked areas are places to inspect, not confirmed waterlogging', 'Building setbacks come from a proposed plan. Check the final notified plan'] },
  arctic: { s: ['Maps: Parshav Topu, for the AccionLAND report', 'Satellite maps: Sentinel-2, through USGS Earth Explorer', 'Sea ice and ice loss: NSIDC, NASA, GRACE and IPCC reports', 'Population: World Population Data raster, and the Census of India 2011', 'Mangroves: Global Mangrove Watch', 'Storm surge and thunderstorms: BMPTC', 'The full reference list is on pages 81 to 83 of the report'],
    u: ['The report draws on published studies and open data, not on new field measurements', 'Fourteen layers were weighted and added up to give the coastal risk maps', 'People below each height are the report’s own 2023 figures'],
    d: ['Sea levels are what-if heights, not forecasts with a date', 'The weights are the report’s own choice. Other weights would change the risk maps', 'Map boundaries are for illustration only', 'Report prepared by AccionLAND for IGSD, December 2024'] },
  cwin: { s: ['Maps: Parshav Topu, for AccionLAND', 'Spatial data put together for the NIUA and UNESCO pilot in Gwalior', 'QField surveys and water quality tests, done during the project', 'Dashboard view: City Water Information Network, NIUA. Background map: © OpenStreetMap contributors'],
    u: ['Water, storm water and 3 km reuse layers were digitised for the dashboard', 'The maps compare where reuse, recharge and flood risk are higher or lower across the city'],
    d: ['This is a pilot for planning. Check a site on the ground before any design', 'The dashboard is live, so its figures may have changed since this view was saved'] },
  vegetation: { s: ['Map of the digitised areas: Parshav Topu, for AccionLAND', 'Project imagery: WorldView-2 and orthophotos. It is not shown here', 'Satellite image shown here: Sentinel-2, 11 August 2024. Contains modified Copernicus Sentinel data 2024', 'Floods, thistle and bison: <a href="https://whc.unesco.org/document/191641">Canada’s 2022 report to UNESCO on Wood Buffalo National Park</a>, pages 16 and 17'],
    u: ['The digitised areas were made to train and check a vegetation model', 'For this website, the project map was placed over the Sentinel-2 image by matching lakes and rivers'],
    d: ['The fit between map and image is approximate, and the two were not made at the same time', 'The project delivered training data. No model result or accuracy is claimed here', 'The drawing of the ten classes explains them. It is not a measured section', 'The UNESCO report does not mention this project', 'The 44,807 km² is the size of the whole park, not of the digitised areas'] },
  district: { s: ['Group work on the Udham Singh Nagar district plan, August to December 2023', 'Chart of departments: drawn by the group'],
    u: ['The flowchart on this page was built from the group’s chart', 'The budget share is an average worked out by the group'],
    d: ['This is student work, not an official government chart', 'Offices and reporting lines are as recorded in 2023 and may have changed', 'Little public data was available'] },
  tripura: { s: ['Visitor numbers: Tripura Tourism Development Corporation', 'Policy background: Tripura Tourism Policy 2020–25', 'Hotels: open-source maps, checked against registration data', 'Travel times: Google Maps traffic', 'Maps: Parshav Topu, for the IPE Global report'],
    u: ['Transport, attractions, hotels and boundaries were laid over each other to fix the two study areas', 'Day-trip reach was set with traffic data and talks with tour operators'],
    d: ['This is an inception report. It sets out planned work, and the final plans may differ', 'Prepared by the IPE Global team for the Ministry of Tourism, June 2023', 'Map boundaries are for illustration only'] }
};
const about = id => { const f = info[id], part = (h, a) => `<div><h3>${h}</h3><ul>${a.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  return `<details class="about" id="about-${id}"><summary><i aria-hidden="true">i</i><span>Sources, data use and disclaimer<span class="vh">: ${jobs.find(j => j.id === id).t}</span></span></summary><div class="three">${part('Sources', f.s)}${part('How the data was used', f.u)}${part('Disclaimer', f.d)}</div><p class="small">Open data keeps the terms of the group that published it. To reuse anything else shown here, please <a href="#contact">ask first</a>.</p></details>`; };

/* land-use plan: plots, roads, a river with its green buffer, building footprints */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const prints = (x0, y0, x1, y1, col, o) => { let s = ''; for (let y = y0; y < y1; y += 24) for (let x = x0; x < x1; x += 28) if (rnd() > .3) s += `<rect x="${x + rnd() * 5 | 0}" y="${y + rnd() * 4 | 0}" width="${10 + rnd() * 13 | 0}" height="${9 + rnd() * 10 | 0}"/>`; return `<g class="pr" fill="${col}" opacity="${o}">${s}</g>`; };
const river = 'M770,-20 C720,130 640,250 606,350 C570,460 480,560 424,740';
const open = '922,470 1160,460 1160,680 892,680';
$('lot').innerHTML = `<g class="site" aria-hidden="true"><rect class="land" width="1200" height="720"/>${[...jobs.map(j => j.p), open].map(p => `<polygon class="road" points="${p}" pathLength="1"/>`).join('')}</g><path class="flow" pathLength="1" d="${river}" fill="none" stroke="var(--bank)" stroke-width="112"/><path class="flow" pathLength="1" d="${river}" fill="none" stroke="var(--river)" stroke-width="40"/>
<text class="buf" fill="var(--bankt)" font-size="20"><textPath href="#rv" startOffset="47%">50 m river buffer</textPath></text><path id="rv" d="M798,-20 C748,130 668,255 634,355 C600,462 510,564 454,740" fill="none"/>` +
  jobs.map(j => { const q = j.p.split(' ').map(a => a.split(',').map(Number)), xs = q.map(a => a[0]), ys = q.map(a => a[1]);
    return `<a href="#${j.id}" data-id="${j.id}" style="--d:${(1.3 + j.n * .16).toFixed(2)}s" aria-label="${j.t}"><clipPath id="c${j.n}"><polygon points="${j.p}"/></clipPath><polygon class="p" points="${j.p}" fill="var(--${j.c})"/><g clip-path="url(#c${j.n})" pointer-events="none">${prints(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), j.fg, .13)}</g>
<text class="no" x="${j.at[0]}" y="${j.at[1]}" fill="${j.fg}" font-size="${j.n === 7 ? 40 : 54}" font-weight="700">${j.n}</text>${j.s.map((l, i) => `<text class="nm" x="${j.at[0] + (j.n === 7 ? 42 : 0)}" y="${j.at[1] + (j.n === 7 ? 0 : 44 + i * 36)}" fill="${j.fg}" font-size="30" font-weight="700">${l}</text>`).join('')}</a>`; }).join('') +
  `<a href="#contact" style="--d:2.6s" aria-label="Open plot: get in touch"><polygon class="p" points="${open}" fill="var(--raise)" stroke="var(--soft)" stroke-width="3" stroke-dasharray="12 9"/><text class="nm" x="942" y="562" font-size="30" font-weight="700" fill="var(--ink)">Open plot</text><text class="nm" x="942" y="598" font-size="23" fill="var(--ink)">Your project here</text></a>
<g transform="translate(1122,604)" fill="var(--ink)"><path d="M0,-34 L13,24 L0,14 L-13,24Z"/><text x="-7" y="52" font-size="24" font-weight="700">N</text></g>`;
/* the plan builds up once: river, roads, zones, then buildings */
const lot = $('lot');
if (!calm && lot.getBoundingClientRect().top > innerHeight * .8) {
  lot.querySelectorAll('.pr').forEach(g => [...g.children].forEach((b, i, a) => b.style.setProperty('--k', (i / a.length * .7).toFixed(2) + 's')));
  lot.classList.add('bare'); let done = 0;
  const finish = () => { clearTimeout(done); lot.classList.remove('bare', 'build'); seen.disconnect(); };
  const seen = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; seen.disconnect(); lot.classList.add('build'); done = setTimeout(finish, 4600); }, { threshold: .3 });
  seen.observe(lot); lot.addEventListener('focusin', finish, { once: true }); addEventListener('beforeprint', finish, { once: true });
}
$('lots').innerHTML = jobs.map(j => `<li><a href="#${j.id}" style="--c:var(--${j.c});--t:${j.fg}"><b>${j.n}</b>${j.t}</a></li>`).join('');

$('more').innerHTML = jobs.filter(j => detail[j.id]).map((j, n) => { const d = detail[j.id];
  const pic = `<div class="pic${d.fit ? ' fit' : ''}${d.cover ? ' cover' : ''}"><img src="img/${d.img}.webp" alt="${d.alt}" loading="lazy"${d.pos ? ` style="object-position:${d.pos}"` : ''}><button type="button" ${d.book ? `data-book="${d.book}" aria-label="Open the book: ${d.h}"` : `data-zoom="${d.img}" aria-label="Enlarge: ${d.alt}"`}></button></div>`;
  return `<article class="job${n % 2 ? ' r' : ''}" id="${j.id}" style="--c:var(--${j.c});--t:${j.fg}">${pic}<div class="txt"><h2>${d.h}</h2><p class="where">${d.w}</p><p>${d.d}</p><ul>${d.l.map(x => `<li>${x}</li>`).join('')}</ul><div class="nums">${d.k.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>${d.a ? `<p class="acts">${d.book ? `<button type="button" class="btn read${j.fg === W ? ' light' : ''}" data-book="${d.book}">Read it here</button>` : ''}<a class="btn out${d.book ? ' pdf' : j.fg === W ? ' light' : ''}" href="${d.a[1]}">${d.a[0]}</a></p>` : ''}</div></article>${d.extra ? `<section class="extra" id="${d.extra}" aria-label="${d.h}, results"></section>` : ''}${about(j.id)}`; }).join('');
['hotspots', 'dashboard'].forEach(id => $(id).insertAdjacentHTML('beforeend', about(id)));

/* ---------- tables and maps from the two reports ---------- */
const pics = a => `<div class="maps3">${a.map(m => `<figure><div><img src="img/${m[0]}.webp" alt="${m[1]}" loading="lazy" width="${m[2]}" height="${m[3]}"><button type="button" data-zoom="${m[0]}" aria-label="Enlarge: ${m[1]}"></button></div><figcaption>${m[4]}</figcaption></figure>`).join('')}</div>`;
const table = (cap, head, rows) => `<table><caption>${cap}</caption><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const hbars = (cap, rows, max, col) => `<div class="hb" role="list" aria-label="${cap}"><h4>${cap}</h4>${rows.map(r => `<p role="listitem"><span>${r[0]}</span><i style="--c:${col};width:${(r[1] / max * 100).toFixed(1)}%"></i><b>${r[2] ?? r[1]}</b></p>`).join('')}</div>`;
$('x-arctic').innerHTML = `<div class="wrap"><h3>Who lives below the new waterline</h3><p class="lead">Each height is a what-if for the sea, not a forecast with a date.</p>
<div class="sea"><div class="staff" aria-hidden="true"><div class="tube"><i id="tide"></i></div>${[0, 25, 50, 75].map(m => `<span class="m" style="--m:${m}">${m} m</span>`).join('')}${[[2.4, 'Highest point in the Maldives'], [7.5, 'All of Greenland’s ice melted'], [75, 'All the ice on Earth melted']].map(m => `<span class="mark" style="--m:${m[0]}">${m[1]}</span>`).join('')}</div>
<div class="rise"><label for="lvl">Raise the sea</label><output id="lvo" for="lvl"></output><input type="range" id="lvl" min="0" max="3" step="1" value="0"><p class="ticks" aria-hidden="true"><span>2 m</span><span>7.5 m</span><span>15 m</span><span>75 m</span></p>
<div class="crowd" id="crowd"></div><p class="small">Each dot is one million people, 2023. Blue: living below the chosen sea level. Grey: living below 75 m, or 7.5 m for the Maldives.</p></div></div>
<div class="two"><div>
${table('People living below each sea level, 2023, in millions', ['Country', '2 m', '7.5 m', '15 m', '75 m'], [['India', '5.6', '93.9', '137.8', '433.0'], ['Bangladesh', '4.7', '85.2', '130.5', '170.7'], ['Sri Lanka', '0.6', '4.9', '7.1', '12.9'], ['Maldives', '0.01', '0.5', 'n/a', 'n/a']])}
<p class="small">The highest point in the Maldives is about 2.4 m, so the larger rises cover the whole country. 7.5 m stands for the whole Greenland ice sheet melting, and 75 m for all the ice on Earth.</p></div>
${hbars('What counts towards coastal risk, % of the score', [['Transport links', 19], ['Sea level rise', 15], ['Population', 13], ['Mangroves', 12], ['Storms and surge', 10], ['Hospitals', 8], ['Land use', 8], ['Slope and shoreline', 8], ['Rivers and floods', 7]], 19, 'var(--climate)')}</div>
${pics([['v_india', 'Coastal vulnerability map of India', 1028, 1455, 'India'], ['v_bangladesh', 'Coastal vulnerability map of Bangladesh', 1028, 1455, 'Bangladesh'], ['v_srilanka', 'Coastal vulnerability map of Sri Lanka', 1028, 1455, 'Sri Lanka']])}</div>`;
$('x-tripura').innerHTML = `<div class="wrap"><h3>Two places, two kinds of plan</h3><p class="lead">A day trip from Agartala reaches 50 km. From Unakoti it stops at 30 km, because of the roads and the hills. That distance helped set each study area.</p><div class="two"><div>
${table('The two destinations compared', ['', 'Agartala', 'Unakoti'], [['Visitors a year', '3.40 lakh', '30,000'], ['Hotels', '44', '8'], ['Hotel rooms', '1,081', '111'], ['Day-trip reach', '50 km', '30 km'], ['Study area', '406 km²', '458 km²']])}</div>
${hbars('Tourists in Tripura, by year', [['2017–18', 483488, '4.83 lakh'], ['2018–19', 529815, '5.30 lakh'], ['2019–20', 586135, '5.86 lakh'], ['2020–21', 74345, '0.74 lakh'], ['2021–22', 196856, '1.97 lakh'], ['2022–23', 284836, '2.85 lakh']], 586135, '#D9A900')}</div>
<div class="pair">${pics([['m_agartala', 'Study area map of Agartala', 2000, 1414, 'Agartala study area. White line: the area chosen for the master plan.'], ['m_unakoti', 'Study area map of Unakoti', 2000, 1414, 'Unakoti study area, drawn the same way.']])}</div></div>`;

/* ---------- ten land cover classes, drawn from water to high ground ---------- */
{
  /* number in the project's class table, name, rule */
  const kinds = [[1, 'Open water', 'Clear and turbid water in lakes, ponds, rivers and wetlands'], [10, 'Submergent vegetation', 'Semi-submerged or flooded vegetation'], [9, 'Floating vegetation', 'Floating plants such as duckweed'], [2, 'Mudflats', 'Exposed mud, marl, silt or sand'], [3, 'Wet marsh', 'Grass-like plants, flooded; includes emergent vegetation'],
    [4, 'Dry marsh', 'Grass-like plants, not flooded'], [5, 'Thistle marsh', 'More than 65% of the vegetation is thistle'], [6, 'Shrub', 'More than 50% shrub cover'], [7, 'Lowland forest', 'More than 50% tree cover in swamp, marsh or bog'], [8, 'Upland forest', 'More than 50% tree cover in upland areas']];
  /* where the pointer touches each class, in the units of js/marsh.js */
  const tips = [148, 170, 144, 138, 108, 92, 72, 78, 40, 6];
  const half = n => `<div class="half"><div class="cols10">${kinds.slice(n * 5, n * 5 + 5).map((k, i) => `<label data-i="${n * 5 + i}"><input type="radio" name="kind" value="${n * 5 + i}" aria-label="${k[1]}: ${k[2]}"${k[0] === 5 ? ' checked' : ''}><b aria-hidden="true">${k[0]}</b></label>`).join('')}</div><i class="nib" aria-hidden="true"></i><p class="tag" aria-hidden="true"></p></div>`;
  /* close-ups: file, centre on the full map (0 to 1500, 0 to 1125), place, then marked points: colour, x %, y %, note */
  const spots = [
    ['peace', 600, 130, 'Bends of the Peace River', [['lime', 28, 39, 'Lime keeps to the river'], ['violet', 43, 40, 'Violet fills the dark ground inside the bends'], ['aqua', 51, 88, 'Aqua appears in small patches to the south']]],
    ['rochers', 850, 140, 'Where the Peace River turns north', [['lime', 32, 28, 'Lime follows the main river past the turn'], ['violet', 34, 40, 'Violet lies along the inner bank'], ['purple', 67, 66, 'Purple marks part of a dark wetland'], ['green', 45, 86, 'Green appears in a few patches of drier ground']]],
    ['baril', 690, 390, 'Baril Lake', [['purple', 39, 46, 'Purple follows the rim of the lake'], ['amber', 11, 72, 'Amber covers the bay to the west'], ['sky', 86, 82, 'Blue marks smaller lakes to the south-east']]],
    ['mamawi', 810, 560, 'Mamawi Lake', [['lime', 63, 46, 'Lime runs along the channel through the lake'], ['purple', 32, 39, 'Purple marks the ponds to the north-west'], ['amber', 78, 67, 'Amber sits in the brown water to the east']]],
    ['claire', 560, 590, 'Lake Claire, east shore', [['lime', 20, 50, 'Lime covers the open lake'], ['amber', 74, 47, 'Amber marks a sheltered bay'], ['sky', 61, 43, 'Blue marks a small pond'], ['purple', 79, 85, 'Purple covers most of one lake behind the shore']]],
    ['spit', 240, 730, 'Lake Claire, south-west shore', [['lime', 80, 20, 'Lime covers the open lake'], ['sky', 63, 36, 'Blue follows old shorelines'], ['purple', 31, 74, 'Purple curves around the edge of a small lake'], ['violet', 14, 39, 'Violet lies on the ground to the west']]],
    ['athab', 1170, 480, 'Lake Athabasca, west end', [['lime', 67, 24, 'Lime covers the lake and stops at a straight edge'], ['purple', 47, 62, 'Purple marks a small bay on the south shore'], ['violet', 25, 16, 'Violet marks wooded ground between the channels']]],
    ['rich', 1165, 915, 'Richardson Lake', [['lime', 52, 62, 'Lime covers the lake in several pieces'], ['amber', 42, 25, 'Amber marks one patch near the north shore'], ['purple', 69, 15, 'Purple marks part of a dark wetland across the river']]]];
  const abc = 'ABCD', dot = (m, j, tag) => `<${tag} class="pt" style="--k:var(--m-${m[0]});${tag === 'i' ? `left:${m[1]}%;top:${m[2]}%` : ''}" aria-hidden="true">${abc[j]}</${tag}>`;
  const tour = `<div class="tour" id="tour" role="group" aria-roledescription="carousel" aria-label="Eight marked places in the delta"><div class="views8"><ul class="reel" id="reel">
${spots.map((s, i) => `<li><img src="img/pad-${s[0]}.webp" width="1500" height="1000" loading="lazy" alt="Satellite image: ${s[3]}"><img class="marks" src="img/pad-${s[0]}-marks.webp" width="1500" height="1000" loading="lazy" alt="The same view with the digitised areas in colour">${s[4].map((m, j) => dot(m, j, 'i')).join('')}<button type="button" data-zoom="pad-${s[0]}-marks" aria-label="Enlarge: ${s[3]}"></button></li>`).join('')}</ul>
<div class="turn"><button type="button" class="prev" aria-label="Previous place"></button><span id="tn">1 / ${spots.length}</span><button type="button" class="next" aria-label="Next place"></button><label class="ov"><input type="checkbox" role="switch" id="marks" checked>Digitised areas</label></div></div>
<div class="where"><div class="note" id="tnote" aria-live="polite"></div>
<div class="finder"><img src="img/vegmap.webp" width="1500" height="1125" loading="lazy" alt="Map of all the areas digitised in the Peace-Athabasca Delta"><i class="frame" aria-hidden="true"></i>${spots.map((s, i) => `<button type="button" data-n="${i}" style="left:${(s[1] / 15).toFixed(1)}%;top:${(s[2] / 11.25).toFixed(1)}%" aria-label="${i + 1}: ${s[3]}">${i + 1}</button>`).join('')}</div>
<p class="small">Pick a number to go to that place. <button type="button" class="full" data-zoom="vegmap" aria-label="Enlarge: Map of the digitised land cover areas in the Peace-Athabasca Delta">Open the full map</button></p></div>
<p class="small src">Shown on a free satellite image, not the imagery used in the project. The notes say where each colour falls, not which class it is.</p></div>`;
  $('x-vegetation').innerHTML = `<div class="wrap"><h3>Ten classes, from water to forest</h3><p class="lead">A model learns from examples. Each area I outlined had to fit one of these ten rules. Move across the drawing, or tap it, to read them.</p>
<div class="shore" id="shore" role="radiogroup" aria-label="Land cover classes">${half(0)}${half(1)}</div><div class="under"><p class="small">A drawing to explain the classes, not a measured section. Numbers are the class numbers used in the project.</p>${calm ? '' : '<button type="button" id="still">Pause movement</button>'}</div>
${tour}
<div class="two proof"><div><h4>What the map shows</h4><p>Each outline is one digitised area. The brief asked for areas whose class could be read with high confidence, so the outlines do not fill the whole delta.</p></div>
<div><h4>Why thistle matters here</h4><p>In this delta, thistle and willow spread when floods are far apart and shrink when floods return. They move into grassland where wood bison graze and calve, so the park tracks the change on the ground and from above.</p></div></div></div>`;
  const shore = $('shore'), halves = [...shore.children];
  const pick = i => { const k = kinds[i], h = halves[i / 5 >> 0];
    halves.forEach(o => o.classList.toggle('has', o === h)); shore.querySelectorAll('label').forEach(l => l.classList.toggle('on', +l.dataset.i === i));
    h.style.setProperty('--x', (i % 5 + .5) * 20 + 'cqw'); h.style.setProperty('--y', ((tips[i] - 260) / 6).toFixed(2) + 'cqw'); h.querySelector('.tag').innerHTML = `<b>${k[1]}</b>${k[2]}`; };
  const marsh = makeMarsh({ halves, calm });
  const choose = i => { const r = shore.querySelector(`input[value="${i}"]`); if (!r.checked) { r.checked = true; pick(i); } };
  let near = false;
  halves.forEach((h, n) => { const over = e => { near = true; const b = h.getBoundingClientRect(), f = Math.min(.999, Math.max(0, (e.clientX - b.left) / b.width)); marsh.touch((n + f) * 600, 260 - (b.bottom - e.clientY) / b.width * 600, e.timeStamp); choose(n * 5 + (f * 5 >> 0)); };
    h.addEventListener('pointermove', over); h.addEventListener('pointerdown', over); });
  const away = () => { near = false; marsh.leave(); };
  ['pointerleave', 'pointercancel'].forEach(t => shore.addEventListener(t, e => e.pointerType === 'mouse' ? away() : setTimeout(away, 400)));
  /* with the arrow keys, a puff of wind stands in for the cursor */
  shore.addEventListener('change', e => { const i = +e.target.value; pick(i); if (!near) marsh.puff(i * 120 + 60); });
  const still = $('still'); if (still) still.onclick = () => { const on = still.textContent === 'Pause movement'; marsh.hold(on); still.textContent = on ? 'Start movement' : 'Pause movement'; };
  pick(+shore.querySelector(':checked').value);

  /* the carousel: the scroller is the state, so swipe, buttons, arrow keys and map numbers all agree */
  const box = $('tour'), reel = $('reel'), nums = [...box.querySelectorAll('[data-n]')], last = spots.length - 1; let at = -1, goal = null, wide = reel.clientWidth;
  const show = i => { if (i === at) return; at = i; const s = spots[i];
    $('tn').textContent = `${i + 1} / ${spots.length}`; $('tnote').innerHTML = `<h4>${s[3]}</h4><ul>${s[4].map((m, j) => `<li>${dot(m, j, 'b')}${m[3]}</li>`).join('')}</ul>`;
    nums.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    [...reel.children].forEach((l, n) => l.inert = n !== i);
    box.querySelector('.frame').style.cssText = `left:${s[1] / 15}%;top:${s[2] / 11.25}%`; box.querySelector('.prev').disabled = i === 0; box.querySelector('.next').disabled = i === last; };
  const go = i => { i = Math.min(last, Math.max(0, i)); goal = i; show(i); reel.scrollTo({ left: i * reel.clientWidth, behavior: calm ? 'auto' : 'smooth' }); };
  /* while the width changes, the browser moves the scroller itself: that is not a swipe */
  const settle = () => { if (reel.clientWidth !== wide) return; const i = Math.round(reel.scrollLeft / reel.clientWidth); if (goal === null) show(i); else if (Math.abs(reel.scrollLeft - goal * reel.clientWidth) < 2) goal = null; };
  reel.addEventListener('scroll', settle, { passive: true }); ['pointerdown', 'wheel', 'touchstart'].forEach(t => reel.addEventListener(t, () => goal = null, { passive: true }));
  /* prev and next lose focus when they are disabled at the ends, so hand it to the other one */
  const step = d => { go(at + d); if (at === 0) box.querySelector('.next').focus({ preventScroll: true }); if (at === last) box.querySelector('.prev').focus({ preventScroll: true }); };
  box.querySelector('.prev').onclick = () => step(-1); box.querySelector('.next').onclick = () => step(1); nums.forEach((b, n) => b.onclick = () => go(n));
  box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at + d); } });
  $('marks').onchange = e => { box.classList.toggle('bare', !e.target.checked); reel.querySelectorAll('[data-zoom]').forEach((b, i) => b.dataset.zoom = `pad-${spots[i][0]}${e.target.checked ? '-marks' : ''}`); };
  new ResizeObserver(() => { wide = reel.clientWidth; goal = at; reel.scrollTo({ left: at * reel.clientWidth, behavior: 'instant' }); }).observe(reel);
  show(0);
}

/* ---------- Gwalior, map by map: to add a map, put the picture and a 360 by 240 "-s" copy in img/ and add a line here ---------- */
{ /* file, width, height, short name, title, text, source, then optional [colour, label] key, optional [label, share] list */
  const gmc = 'Gwalior Municipal Corporation', land = [['#003C28', 'Forest'], ['#00694B', 'Green cover'], ['#FFF5C8', 'Open or barren land'], ['#A0FF6E', 'Shrub land'], ['#FF0000', 'Built up'], ['#00A0E1', 'Water'], ['#00FFC3', 'River']];
  const city = [
    ['gwl-city3d', 1211, 855, 'City in 3D', 'The city and its hills', 'Buildings, wards and water on the raised ground of Gwalior. The numbers are the 66 wards.', `${gmc}, SRTM elevation and open data`, [['#FF0000', 'Buildings'], ['#00A0E1', 'Water'], ['#0000FF', 'Canal']]],
    ['gwl-elevation', 1189, 1681, 'Elevation', 'How high the ground is', 'Water runs from the brown hills to the blue lowland, so this map comes before the others.', `${gmc}, SRTM elevation`, [['#4AA0AE', 'Up to 190 m'], ['#A8CDC0', '191 to 220 m'], ['#FAFFD2', '221 to 240 m'], ['#D7B987', '241 to 270 m'], ['#B47840', 'More than 270 m']]],
    ['gwl-watershed', 1189, 1681, 'Watersheds', 'Which way the water leaves', 'White lines divide the city into catchments. Water in each one follows the streams to an outlet.', `${gmc}. Hydrological modelling in GIS and SWAT over SRTM elevation`, [['#FF5A0A', 'Outlet'], ['#FF3C28', 'Main stream path'], ['#A0DC1E', 'Longest path'], ['#fff', 'Catchment edge']]],
    ['gwl-drains', 1189, 1681, 'Drains', 'Drains, rivers and canals', 'Storm water drains and natural drains beside the Swarna Rekha and Murar rivers.', `${gmc}`, [['#6E828C', 'Storm water drain'], ['#96D2F0', 'Natural drain'], ['#00FFC3', 'River'], ['#0000FF', 'Canal'], ['#00A0E1', 'Water body'], ['#A0FF6E', 'Park or garden']]],
    ['gwl-cover2015', 1189, 1681, 'Land 2015', 'Land cover in 2015', 'What covered the ground in 2015. Switch between this map and the next one to see what changed.', `${gmc} and classified satellite images`, land],
    ['gwl-cover2024', 1189, 1681, 'Land 2024', 'Land cover in 2024', 'The same ground nine years later, in the same colours.', `${gmc} and classified satellite images`, land],
    ['gwl-growth', 1189, 1681, 'Growth', 'How the city spread', 'Built-up land in four years, from 2004 to 2024.', `${gmc} and classified satellite images`, [['#965A28', '2004'], ['#005AE6', '2010'], ['#FFFF00', '2015'], ['#FF0000', '2024']]],
    ['gwl-groundwater', 1189, 1681, 'Groundwater', 'How deep the groundwater is', 'Worked out between measured wells. Dark blue means the water is close to the surface.', `Well records, ${gmc}`, [['#0069AF', 'Up to 10 m'], ['#41A0CD', '10 to 12 m'], ['#7DCDC3', '12 to 16 m'], ['#B9E6BE', '16 to 18 m'], ['#F0FAE6', '18 to 30 m']]],
    ['gwl-recharge', 1189, 1681, 'Recharge', 'Where groundwater could be refilled', 'Six things were weighed together to find places where rain can soak in.', `${gmc}`, [['#D7191C', 'Very low'], ['#FDAE61', 'Low'], ['#FFFFBF', 'Moderate'], ['#ABDDA4', 'High'], ['#2B83BA', 'Very high']], [['Closeness to a river', '20–25%'], ['Groundwater level', '20–25%'], ['Wetness zone', '15–20%'], ['Hydrological outlet', '15–20%'], ['Slope', '10–15%'], ['Existing rainwater recharge', '10–15%']]],
    ['gwl-reuse', 1189, 1681, 'Reuse', 'Where used water could go', 'Each circle reaches 3 km from a sewage treatment plant. Inside it, parks and gardens could be watered with treated water, and offices and landmarks could use it for washing.', `${gmc}`, [['#B9D2F0', 'Reuse area'], ['#A0FF6E', 'Park or garden'], ['#0000FF', 'Canal'], ['#00FFC3', 'River'], ['#00A0E1', 'Water body']]],
    ['gwl-floodrisk', 1189, 1681, 'Flood risk', 'Flood risk', 'Several layers were weighed together to give each part of the city one of five levels of risk.', `${gmc}`, [['#147319', 'Very low'], ['#7DB914', 'Low'], ['#F0FF28', 'Medium'], ['#FFAA14', 'High'], ['#FF3C19', 'Very high']]],
    ['gwl-hotspots', 1189, 1681, 'Waterlogging', 'Where water collects', 'Places found by site survey, marked by how badly they are affected by waterlogging.', `${gmc} and site survey`, [['#DC0000', 'High'], ['#FAB9B9', 'Low'], ['#E6E100', 'Buildings']]],
    ['gwl-resilience', 1211, 855, 'Resilience', 'Water resilience', 'Five levels of water resilience across the city, with close-ups of three places, A, B and C.', `${gmc}`, [['#FF1E14', 'Very low'], ['#FF9B00', 'Low'], ['#FFFF00', 'Medium'], ['#78AA00', 'High'], ['#006400', 'Very high']]],
    ['cwin', 1148, 564, 'Dashboard', 'All together in the dashboard', 'The used water view of the live dashboard, where planners can switch layers on and off.', 'City Water Information Network, NIUA. Background map: © OpenStreetMap contributors']];
  $('x-cwin').innerHTML = `<div class="wrap"><h3>Gwalior, map by map</h3><p class="lead">Each map answers one question about the city and its water. Rest the mouse on a small map, or tap it, to see it large.</p>
<div class="atlas" id="atlas" role="group" aria-label="Maps of Gwalior"><ul class="minis">${city.map(m => `<li><button type="button"><img src="img/${m[0]}-s.webp" width="360" height="240" loading="lazy" alt="">${m[3]}</button></li>`).join('')}</ul>
<div class="plate"><img id="amap" loading="lazy" alt=""><button type="button"></button></div><div class="note" id="anote" aria-live="polite"></div></div></div>`;
  const im = $('amap'), big = im.nextElementSibling, picks = [...$('atlas').querySelectorAll('.minis button')];
  let now = -1;
  const show = async i => { if (i === now) return; const first = now < 0, [f, w, h, , t, d, src, key, sum] = city[i]; now = i;
    picks.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    /* map and note change together, once the picture is here */
    if (!first) { const next = new Image(); next.src = `img/${f}.webp`; await next.decode().catch(() => {}); if (now !== i) return; }
    im.width = w; im.height = h; im.src = `img/${f}.webp`; im.alt = `Map of Gwalior: ${t}`; im.classList.toggle('tall', h > w); big.dataset.zoom = f; big.setAttribute('aria-label', `Enlarge: ${t}`);
    $('anote').innerHTML = `<h4>${t}</h4><p>${d}</p>${key ? `<ul class="levels">${key.map(k => `<li><i style="background:${k[0]}"></i>${k[1]}</li>`).join('')}</ul>` : ''}${sum ? `<dl>${sum.map(k => `<div><dt>${k[0]}</dt><dd>${k[1]}</dd></div>`).join('')}</dl>` : ''}<p class="from">Data: ${src}.</p>`; };
  /* resting the mouse on a small map shows it. A mouse only passing on its way down to the large map does not */
  let rest = 0; picks.forEach((b, i) => { b.onclick = () => { clearTimeout(rest); show(i); };
    b.onpointerenter = e => { if (e.pointerType !== 'mouse') return; clearTimeout(rest); rest = setTimeout(show, 130, i); }; b.onpointerleave = () => clearTimeout(rest); });
  $('atlas').querySelector('.minis').addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], i = picks.indexOf(document.activeElement) + d; if (d && picks[i]) { e.preventDefault(); picks[i].focus(); show(i); } });
  show(0);
}

/* ---------- sea level slider ---------- */
const seas = [2, 7.5, 15, 75], folk = [['India', 5.6, 93.9, 137.8, 433.0], ['Bangladesh', 4.7, 85.2, 130.5, 170.7], ['Sri Lanka', .6, 4.9, 7.1, 12.9], ['Maldives', .01, .5, null, null]];
const dots = n => { const c = Math.floor(n / 10), x = v => `calc(var(--u)*${v})`; return `polygon(0 0,${x(c + 1)} 0,${x(c + 1)} ${x(n - c * 10)},${x(c)} ${x(n - c * 10)},${x(c)} 100%,0 100%)`; };
$('crowd').innerHTML = folk.map((f, i) => `<div><b>${f[0]}</b><span id="f${i}"></span><div class="ppl" aria-hidden="true"><i style="clip-path:${dots(f[4] ?? f[2])}"></i><i class="in" id="d${i}"></i></div></div>`).join('');
const setSea = i => {
  $('tide').style.transform = `translateY(${(100 - seas[i] / 75 * 100).toFixed(2)}%)`; $('lvo').textContent = seas[i] + ' m'; $('lvl').setAttribute('aria-valuetext', seas[i] + ' metres');
  folk.forEach((f, n) => { const v = f[i + 1]; $('f' + n).textContent = v === null ? 'whole country covered' : (v < .1 ? v : v.toFixed(1)) + ' million'; $('d' + n).style.clipPath = dots(v ?? f[2]); });
};
$('lvl').addEventListener('input', e => setSea(+e.target.value)); setSea(+$('lvl').value);

const zoom = $('zoom');
document.addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (!b) return; const im = zoom.querySelector('img'); im.src = `img/${b.dataset.zoom}.webp`; im.alt = b.getAttribute('aria-label').replace('Enlarge: ', ''); zoom.showModal(); });
$('zx').onclick = () => zoom.close(); zoom.onclick = e => { if (e.target === zoom) zoom.close(); };

/* ---------- route ---------- */
$('line').innerHTML = [
  ['e', '2025 – now', 'M.Tech, Hydro and Renewable Energy', 'Indian Institute of Technology, Roorkee'],
  ['w', 'July – September 2026', 'Research intern, National Institute of Hydrology', 'Urban flood hotspots in Dehradun, guided by Dr. Ruchir Patidar, Scientist at NIH. <a href="#hotspots">The article is in preparation.</a>'],
  ['w', 'June – July 2026', 'Summer research intern, IIRS (ISRO)', 'Modelled extreme rainfall in Dehradun with ISRO satellite data and Python.'],
  ['w', 'August 2024 – June 2025', 'Associate planner, AccionLAND', 'Arctic risk report, Gwalior water dashboard, and a drone mapping workshop for school students. Vegetation mapping for Canada followed in <a href="#vegetation">September 2025</a>.'],
  ['w', 'May – July 2023', 'Intern, IPE Global', 'Tourism inception report for Unakoti and Agartala.'],
  ['w endw', 'June – August 2022', 'Intern, Town and Country Planning, Haryana', 'Compared state building bylaws with the National Building Code.'],
  ['e nw', '2020 – 2024', 'Bachelor of Planning', 'School of Planning and Architecture, New Delhi']
].map(r => `<li class="${r[0]}"><i style="--c:var(--${r[0][0] === 'e' ? 'water' : 'civic'})"></i><time>${r[1]}</time><h3>${r[2]}</h3><p>${r[3]}</p></li>`).join('');

/* the two lines are drawn as the page scrolls, with a train at the end of each */
const track = $('line').parentNode, stops = [...$('line').children];
function ride() {
  const top = $('line').getBoundingClientRect().top, tip = innerHeight * .68 - top, cut = (v, h) => Math.max(0, Math.min(1, v / h)).toFixed(3);
  let study = 0, work = 0;
  stops.forEach((s, i) => {
    const a = s.offsetTop, h = s.offsetHeight, skip = i ? 0 : 14, last = i === stops.length - 1, end = s.classList.contains('endw');
    s.style.setProperty('--fs', cut(tip - a - skip, last ? 16 : h - skip)); s.style.setProperty('--fw', cut(tip - a - skip, end ? 16 : h - skip));
    s.classList.toggle('past', tip >= a + 16); if (last) study = a + 16; if (end) work = a + 16;
  });
  [['tr-s', study], ['tr-w', work]].forEach(([id, far]) => $(id).style.transform = `translateY(${Math.max(16, Math.min(far, tip))}px)`);
}
if (!calm) { track.classList.add('ride'); addEventListener('scroll', ride, { passive: true }); new ResizeObserver(ride).observe($('line')); ride(); }

/* ---------- bar charts grow from zero, once, when they come into view. The figures beside them never change ---------- */
if (!calm) {
  const grow = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; grow.unobserve(e.target); e.target.classList.replace('flat0', 'grow'); }), { threshold: .35 });
  document.querySelectorAll('.hb').forEach(c => { c.querySelectorAll('i').forEach((b, n) => b.style.setProperty('--n', n)); c.classList.add('flat0'); grow.observe(c); });
}

/* ---------- dashboard views ---------- */
const V = [['water', '12', 'waterlogging areas', 'Built-up areas ranked by how often radar saw a signal after rain. Places to inspect, not confirmed flooding.'], ['homes', '108', 'slum settlements', 'Settlements by height above the nearest stream. Fifteen sit less than 2 m above it.'], ['save', '49', 'parks and grounds', 'Open ground that could hold about 1.7 lakh m³ of storm water at a depth of 30 cm.'], ['flood', '5', 'storm options', 'Change the rain, runoff and drain size, then replay the storm on the map.']];
$('views').innerHTML = V.map((v, i) => `<label><input type="radio" name="v" value="${i}"${i ? '' : ' checked'}><b>${v[1]}</b>${v[2]}</label>`).join('');
const setV = (i, swap) => { const im = $('vimg'), old = swap && !calm && im.cloneNode();
  im.src = `img/d_${V[i][0]}.webp`; im.alt = 'Dashboard view: ' + V[i][2]; $('vcap').textContent = V[i][3];
  /* the last view stays on top until the next one has loaded, then it is wiped off */
  if (old) { im.parentNode.querySelectorAll('.patch').forEach(p => p.remove()); old.removeAttribute('id'); old.alt = ''; old.className = 'patch'; im.after(old); const off = () => old.remove();
    im.decode().then(() => old.animate({ clipPath: ['inset(0)', 'inset(0 0 0 100%)'] }, { duration: 600, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }).finished).then(off, off); } };
$('views').addEventListener('change', e => setV(+e.target.value, true)); setV(0);

/* ---------- layer stack: one sheet and one row in the list per step. To add a layer, add a picture and a step in index.html ---------- */
const deck = $('deck'), sheets = [...deck.children], steps = [...document.querySelectorAll('.steps li')], tilt = $('tilt');
sheets.forEach((s, i) => s.style.setProperty('--i', i));
$('rail').innerHTML = steps.map((s, i) => `${s.dataset.group ? `<b>${s.dataset.group}</b>` : ''}<button type="button" aria-label="${i + 1}. ${s.dataset.name}"><span>${s.dataset.name}</span></button>`).join('');
const rows = [...document.querySelectorAll('#rail button')];
/* a row in the list scrolls to its step */
rows.forEach((r, i) => r.onclick = () => scrollTo({ top: scrollY + steps[i].getBoundingClientRect().top - innerHeight * (innerWidth > 900 ? .28 : .57), behavior: calm ? 'auto' : 'smooth' }));
/* the last map turns flat by itself. Once the button is used, it decides for the whole stack */
let lay = null; tilt.onclick = () => { lay = !deck.classList.contains('flat'); onScroll(); };
const hero = document.querySelector('.hero'), navs = [...document.querySelectorAll('.bar nav a')];
/* section on the page, and the link in the top bar that it belongs to */
const places = [['plan', '#plan'], ['hotspots', '#hotspots'], ['dashboard', '#plan'], ['route', '#route'], ['contact', '#contact']];
function onScroll() {
  let here = ''; for (const [id, to] of places) if ($(id).getBoundingClientRect().top < innerHeight * .4) here = to;
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) here = '#contact';
  navs.forEach(n => n.getAttribute('href') === here ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'));
  const mid = innerHeight * (innerWidth > 900 ? .55 : .9); let k = 0;
  steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) k = i; });
  steps.forEach((s, i) => s.classList.toggle('on', i === k)); deck.style.setProperty('--k', k);
  sheets.forEach((s, i) => { s.classList.toggle('up', i > k); s.classList.toggle('cur', i === k); });
  rows.forEach((r, i) => { r.classList.toggle('in', i <= k); i === k ? r.setAttribute('aria-current', 'step') : r.removeAttribute('aria-current'); });
  const end = k === steps.length - 1 && steps[k].getBoundingClientRect().top < innerHeight * (innerWidth > 900 ? .3 : .7), flat = lay ?? end;
  deck.classList.toggle('flat', flat); tilt.setAttribute('aria-pressed', flat);
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* ---------- light and dark ---------- */
const root = document.documentElement, look = $('look'), isDark = () => root.dataset.look === 'dark';
look.setAttribute('aria-checked', isDark());
look.onclick = () => {
  const turn = () => { root.dataset.look = isDark() ? 'light' : 'dark'; look.setAttribute('aria-checked', isDark()); dispatchEvent(new Event('look')); try { localStorage.setItem('look', root.dataset.look); } catch {} };
  if (calm || !document.startViewTransition) turn();
  else { const r = look.getBoundingClientRect(); root.style.setProperty('--lx', r.left + r.width / 2 + 'px'); root.style.setProperty('--ly', r.top + r.height / 2 + 'px'); document.startViewTransition(turn); }
};

/* ---------- buttons ---------- */
const copy = $('copy'), says = copy.firstElementChild;
copy.onclick = async () => { try { await navigator.clipboard.writeText('tparshav@gmail.com'); says.textContent = 'Copied'; copy.classList.add('done'); } catch { says.textContent = 'Select the address to copy'; } setTimeout(() => { says.textContent = 'Copy address'; copy.classList.remove('done'); }, 2500); };
/* a ring where the button was pressed, like a drop landing on the map. From the keyboard it starts in the middle */
if (!calm) document.addEventListener('click', e => {
  const b = e.target.closest('.btn,#k-rain'); if (!b) return;
  const r = b.getBoundingClientRect(), o = document.createElement('i'); o.className = 'ring';
  o.style.left = (e.detail ? e.clientX - r.left : r.width / 2) - b.clientLeft + 'px'; o.style.top = (e.detail ? e.clientY - r.top : r.height / 2) - b.clientTop + 'px';
  o.onanimationend = () => o.remove(); b.append(o);
});

/* ---------- the map ---------- */
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
Promise.all([load(base + 'data/dem.png'), load(base + 'img/hot.webp'), fetch(base + 'data/hero.json').then(r => r.json()), fetch(base + 'data/hotbox.json').then(r => r.json())]).then(([im, hot, J, hb]) => {
  const w = J.w, H = J.h, [a, b, c, d] = J.merc, R = 6378137;
  const c0 = new OffscreenCanvas(w, H).getContext('2d'); c0.drawImage(im, 0, 0); const px = c0.getImageData(0, 0, w, H).data;
  const z = new Float32Array(w * H); for (let i = 0; i < z.length; i++) z[i] = (px[i * 4] * 256 + px[i * 4 + 1]) / 2;
  const at = (x, y) => { x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(H - 1.001, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * w + i; return (z[o] * (1 - u) + z[o + 1] * u) * (1 - v) + (z[o + w] * (1 - u) + z[o + w + 1] * u) * v; };
  /* contour line at one height, by marching squares */
  function trace(L) {
    const p = new Path2D();
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < w - 1; i++) {
      const o = j * w + i, A = z[o], Bz = z[o + 1], C = z[o + w + 1], D = z[o + w];
      const k = (A > L) | (Bz > L) << 1 | (C > L) << 2 | (D > L) << 3; if (k === 0 || k === 15) continue;
      const t = [i + (L - A) / (Bz - A), j], r = [i + 1, j + (L - Bz) / (C - Bz)], m = [i + (L - D) / (C - D), j + 1], l = [i, j + (L - A) / (D - A)];
      const s = (e, f) => { p.moveTo(e[0], e[1]); p.lineTo(f[0], f[1]); };
      if (k === 1 || k === 14) s(l, t); else if (k === 2 || k === 13) s(t, r); else if (k === 4 || k === 11) s(r, m); else if (k === 8 || k === 7) s(m, l);
      else if (k === 3 || k === 12) s(l, r); else if (k === 6 || k === 9) s(t, m); else if (k === 5) { s(l, t); s(r, m); } else { s(t, r); s(m, l); }
    } return p;
  }
  const levels = []; for (let e = 360; e <= 2700; e += e < 1000 ? 20 : 100) levels.push([e, trace(e)]);
  /* relief shading */
  const rc = new OffscreenCanvas(w, H), rx = rc.getContext('2d'), id = rx.createImageData(w, H), gc = new OffscreenCanvas(w, H), gx2 = gc.getContext('2d'), ig = gx2.createImageData(w, H); // blue inside the city, charcoal around it
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i, gx = z[Math.min(o + 1, o - i + w - 1)] - z[Math.max(o - 1, o - i)], gy = z[Math.min(j + 1, H - 1) * w + i] - z[Math.max(j - 1, 0) * w + i];
    const s = Math.max(0, Math.min(1, .46 + (gx + gy) * .0052)), q = o * 4; id.data[q] = 5 + 78 * s; id.data[q + 1] = 34 + 122 * s; id.data[q + 2] = 78 + 142 * s; id.data[q + 3] = 255;
    const v = 12 + 150 * s * s; ig.data[q] = v; ig.data[q + 1] = v * 1.01; ig.data[q + 2] = v * 1.04; ig.data[q + 3] = 255;
  } rx.putImageData(id, 0, 0); gx2.putImageData(ig, 0, 0);
  const poly = r => { const p = new Path2D(); r.forEach(g => g.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0] * w, q[1] * H))); return p; };
  const city = poly(J.city), streams = poly(J.streams), cxm = (hb[0] + hb[2]) / 2 * w, cym = (hb[1] + hb[3]) / 2 * H, chm = (hb[3] - hb[1]) * H;
  const rain = makeRain({ z, w, H, streams, canvas: $('rain'), hero, calm, view: () => ({ vw, vh, dpr, S, ox, oy }) });
  const M = $('map'), Q = $('probe'), m = M.getContext('2d'), q = Q.getContext('2d'); const panel = document.querySelector('.panel'), cut = $('cut'), ct = cut.getContext('2d'); let vw, vh, dpr, S, ox, oy, pl, cw, ch, shown = calm ? levels.length : 0, cur = null;
  function size() {
    vw = hero.clientWidth; vh = hero.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); for (const k of [M, Q]) { k.width = vw * dpr; k.height = vh * dpr; }
    const phone = vw <= 900; pl = phone ? vw : panel.offsetLeft; cw = cut.clientWidth; ch = cut.clientHeight; cut.width = cw * dpr; cut.height = ch * dpr;
    /* the city sits between the name and the panel. On phones it sits between the buttons and the panel */
    const intro = document.querySelector('.intro'), X = phone ? vw / 2 : Math.max((intro.offsetLeft + intro.offsetWidth + pl) / 2, pl - 330), Y = phone ? (intro.offsetTop + intro.offsetHeight + panel.offsetTop) / 2 + 30 : vh * .53;
    S = Math.max(phone ? vh * .42 / chm : Math.min(vh * .8 / chm, (pl - intro.offsetLeft - intro.offsetWidth + 60) / ((hb[2] - hb[0]) * w)), X / cxm, (vw - X) / (w - cxm), Y / cym, (vh - Y) / (H - cym)); ox = X - cxm * S; oy = Y - cym * S; draw(); probe(); rain.resize();
  }
  const T0 = k => k.setTransform(dpr * S, 0, 0, dpr * S, dpr * ox, dpr * oy), T1 = k => k.setTransform(dpr, 0, 0, dpr, 0, 0), on = k => $('k-' + k).checked;
  function lines(k, list) { list.forEach(([e, p]) => { const major = e % 100 === 0; k.lineWidth = (major ? 1.3 : .7) / S; k.strokeStyle = `rgba(255,255,255,${isDark() ? (major ? .42 : .2) : major ? .62 : .34})`; k.stroke(p); }); }
  function draw() {
    T1(m); const dark = isDark(), fade = dark ? '12,13,15' : '8,38,80'; m.fillStyle = dark ? '#0E1012' : '#0A3566'; m.fillRect(0, 0, vw, vh); T0(m); m.imageSmoothingQuality = 'high';
    if (on('relief')) { m.drawImage(dark ? gc : rc, 0, 0); if (!dark) { m.fillStyle = 'rgba(8,38,80,.5)'; m.fillRect(0, 0, w, H); } }
    m.save(); m.clip(city); if (on('relief')) m.drawImage(rc, 0, 0); else { m.fillStyle = '#0A3566'; m.fillRect(0, 0, w, H); } m.restore();
    if (on('contours')) lines(m, levels.slice(0, shown));
    m.lineJoin = 'round';
    if (on('streams')) { m.save(); m.clip(city); m.lineWidth = 2.2 / S; m.strokeStyle = '#7fd4ff'; m.stroke(streams); m.restore(); }
    if (on('hot')) { m.imageSmoothingEnabled = false; m.drawImage(hot, hb[0] * w, hb[1] * H, (hb[2] - hb[0]) * w, (hb[3] - hb[1]) * H); m.imageSmoothingEnabled = true; }
    m.lineWidth = 2.6 / S; m.strokeStyle = '#fff'; m.stroke(city);
    if (on('places')) for (const p of J.places) { m.beginPath(); m.arc(p[0] * w, p[1] * H, 5 / S, 0, 7); m.fillStyle = '#F6D64A'; m.fill(); m.lineWidth = 1.5 / S; m.strokeStyle = '#101B2B'; m.stroke(); }
    T1(m); const phone = vw <= 900, g = phone ? m.createLinearGradient(0, 60, 0, vh * .5) : m.createLinearGradient(0, 0, vw * .5, 0);
    g.addColorStop(0, `rgba(${fade},.94)`); g.addColorStop(phone ? .72 : .5, `rgba(${fade},.8)`); g.addColorStop(1, `rgba(${fade},0)`); m.fillStyle = g; m.fillRect(0, 0, vw, phone ? vh * .5 : vh);
    if (!phone) { /* graticule ticks */ m.fillStyle = m.strokeStyle = '#fff'; m.font = '400 14px Antonio'; m.lineWidth = 1; for (let lo = 77.8; lo < 78.34; lo += .05) { const x = ox + (lo * Math.PI / 180 * R - a) / (c - a) * w * S; if (x < vw * .46 || x > pl - 60) continue; m.fillRect(x, 60, 1, 10); m.fillText(lo.toFixed(2) + '° E', x + 5, 76); }
      for (let la = 30.2; la < 30.5; la += .05) { const y = oy + (d - R * Math.asinh(Math.tan(la * Math.PI / 180))) / (d - b) * H * S; T0(m); const taken = [64, 36, 8].some(e => m.isPointInPath(city, (pl - e) * dpr, y * dpr)); T1(m); if (y < 90 || y > vh - 20 || taken) continue; m.fillRect(pl - 10, y, 10, 1); m.fillText(la.toFixed(2) + '° N', pl - 64, y + 5); } }
  }
  function probe() {
    if (!cur) { const x = (78.0419 * Math.PI / 180 * R - a) / (c - a) * w, y = (d - R * Math.asinh(Math.tan(30.3244 * Math.PI / 180))) / (d - b) * H; cur = [x, y]; }
    const [x, y] = cur, e = at(x, y); T1(q); q.clearRect(0, 0, vw, vh);
    T0(q); q.lineWidth = 2.4 / S; q.strokeStyle = isDark() ? '#FF9A4D' : '#FF8A6B'; q.lineCap = 'round'; q.stroke(trace(e + .013)); T1(q);
    if (vw <= 900) q.clearRect(0, 0, vw, vh * .38); else { q.globalCompositeOperation = 'destination-out'; const g = q.createLinearGradient(vw * .28, 0, vw * .46, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); q.fillStyle = g; q.fillRect(0, 0, vw * .46, vh); q.globalCompositeOperation = 'source-over'; }
    const X = ox + x * S, Y = oy + y * S; q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(X, Y, 9, 0, 7); q.moveTo(X - 18, Y); q.lineTo(X - 5, Y); q.moveTo(X + 5, Y); q.lineTo(X + 18, Y); q.moveTo(X, Y - 18); q.lineTo(X, Y - 5); q.moveTo(X, Y + 5); q.lineTo(X, Y + 18); q.stroke();
    const lo = (a + x / w * (c - a)) / R * 180 / Math.PI, la = Math.atan(Math.sinh((d - y / H * (d - b)) / R)) * 180 / Math.PI;
    $('r-m').textContent = Math.round(e); $('r-la').textContent = la.toFixed(4) + '° N'; $('r-lo').textContent = lo.toFixed(4) + '° E';
    if (ch) slice(x, y, e);
  }
  /* the ground along a west to east line through the pointer, for the part of the map in view */
  function slice(x, y, e) {
    const x0 = (vw * .36 - ox) / S, x1 = (pl - ox) / S, top = 16, low = ch - 16, h = []; for (let i = 0; i <= cw; i++) h.push(at(x0 + (x1 - x0) * i / cw, y));
    const p = Math.max(5, Math.min(cw - 5, (x - x0) / (x1 - x0) * cw)); h[Math.round(p)] = e;
    const a = Math.min(...h, e), b = Math.max(...h, e), Y = v => low - (v - a) / Math.max(b - a, 60) * (low - top - 6);
    const dark = isDark(), tone = o => dark ? `rgba(255,255,255,${o})` : `rgba(21,28,40,${o})`, mark = dark ? '#FF9A4D' : '#C2410C';
    ct.setTransform(dpr, 0, 0, dpr, 0, 0); ct.clearRect(0, 0, cw, ch); ct.lineWidth = 1; ct.strokeStyle = tone(.13); ct.beginPath(); for (const g of [top, (top + low) / 2, low]) { ct.moveTo(0, Math.round(g) + .5); ct.lineTo(cw, Math.round(g) + .5); } ct.stroke();
    ct.beginPath(); h.forEach((v, i) => ct.lineTo(i, Y(v))); ct.strokeStyle = tone(.95); ct.lineWidth = 1.5; ct.lineJoin = 'round'; ct.stroke(); ct.lineTo(cw, low); ct.lineTo(0, low); ct.fillStyle = dark ? tone(.07) : 'rgba(5,99,193,.12)'; ct.fill();
    /* dashed: the height at the pointer. The pale band marks where the pointer is */
    ct.fillStyle = tone(.09); ct.fillRect(p - 9, top, 18, low - top); ct.setLineDash([4, 4]); ct.strokeStyle = tone(.45); ct.lineWidth = 1; ct.beginPath(); ct.moveTo(0, Y(e)); ct.lineTo(cw, Y(e)); ct.stroke(); ct.setLineDash([]);
    ct.font = '400 12px Outfit'; ct.fillStyle = dark ? '#A9ADB3' : '#4A586B'; ct.fillText(`${Math.round(b)} m highest`, 0, 11); ct.fillText(`${Math.round(a)} m lowest`, 0, ch - 2);
    ct.beginPath(); ct.arc(p, Y(e), 5, 0, 7); ct.fillStyle = mark; ct.fill(); ct.lineWidth = 2; ct.strokeStyle = dark ? '#17191C' : '#fff'; ct.stroke();
  }
  let wait = 0; const move = e => { const r = Q.getBoundingClientRect(); cur = [(e.clientX - r.left - ox) / S, (e.clientY - r.top - oy) / S]; if (!wait) wait = requestAnimationFrame(() => { wait = 0; probe(); }); };
  Q.addEventListener('pointermove', move); Q.addEventListener('pointerdown', move);
  panel.addEventListener('change', draw); addEventListener('look', () => { draw(); probe(); });
  /* rain button, and a click on the map to pour water */
  const rb = $('k-rain'), names = calm ? ['Show where rain gathers', 'Hide rain paths'] : ['Start the rain', 'Stop the rain'], hint = $('r-hint'), said = hint.textContent; let wetOn = false;
  const rl = rb.firstElementChild; rl.textContent = names[0]; rb.disabled = false;
  rb.onclick = () => { wetOn = !wetOn; rl.textContent = names[+wetOn]; rb.classList.toggle('on', wetOn); hint.textContent = !wetOn ? said : calm ? 'Lines show where water would gather, from the shape of the land.' : 'Drops follow the shape of the land. Click the map to pour water.'; rain.set(wetOn); };
  Q.addEventListener('click', e => { const r = Q.getBoundingClientRect(); rain.pour((e.clientX - r.left - ox) / S, (e.clientY - r.top - oy) / S); });
  size(); addEventListener('resize', () => { if (hero.clientWidth !== vw || Math.abs(hero.clientHeight - vh) > 90) size(); foot(); });
  document.fonts?.ready.then(() => { draw(); probe(); });
  if (!calm) { const t0 = performance.now(); (function grow(t) { const n = Math.min(levels.length, Math.max(1, Math.round((t - t0) / 1700 * levels.length))); if (n !== shown) { shown = n; draw(); } if (n < levels.length) requestAnimationFrame(grow); })(t0); }
  function foot() { const f = $('foot'), k = f.getContext('2d'), W1 = f.clientWidth, H1 = f.clientHeight; f.width = W1 * dpr; f.height = H1 * dpr; const s = Math.max(W1 / w, H1 / H) * 1.5; k.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W1 - w * s) * .9, 0); k.strokeStyle = 'rgba(255,255,255,.13)'; k.lineWidth = 1 / s; levels.forEach(l => k.stroke(l[1])); }
  foot(); document.body.dataset.ready = 1;
}).catch(e => console.error('map', e));
}
