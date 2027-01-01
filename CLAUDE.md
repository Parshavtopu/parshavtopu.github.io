# Parshav Topu portfolio website

Live at https://parshavtopu.github.io/. GitHub Pages serves the `main` branch as it is, usually within a minute or two of a push. There is no build step: plain HTML, CSS and JavaScript.

## Run it
`python3 -m http.server 8000` (on Windows: `py -m http.server 8000`), then open http://localhost:8000. Opening `index.html` directly does not work, because the map loads its data with `fetch`.

## Where things are
- `index.html`: page structure, opening screen, flood study, dashboard, contact
- `js/site.js`: one plain script in a block. In order: project data (`jobs`, `detail`, and `info` for the i button that closes each project), layout plan SVG, report tables and maps, sea level slider, career route, bar chart growth, dashboard views, scroll layer stack and top bar, light and dark switch, buttons, contour map with its side panel (`slice()` draws the ground profile)
- `js/rain.js`: rain on the opening map. Works out one downhill neighbour per cell from the elevation, then moves the drops. Loaded before `site.js`
- `js/marsh.js`: the moving drawing of the ten land cover classes: ground, plants in the wind, fish and insects, on one canvas per half. Loaded before `site.js`
- `js/govern.js`: "Who governs what", the flowchart under the district plan. Offices and links are nested lists at the top, read off `img/hier.webp`. Columns are levels from 1100px up, an indented list for one sector below that. Loaded after `site.js`
- `js/book.js`: the two reports as books that open from their covers. Pages at rest are pictures, the turning leaf is a canvas. A3 pages fold out over two sides. Loaded after `govern.js`
- `js/pictures.js`: the main picture of each project builds up once. Loaded last. It uses see-through patches in the same frame as the picture: `img/gwl-city3d-water` and `-homes`, `img/delta-map-1` to `-3`, `img/d_water-bare`. If one of those pictures changes, make its patches again or remove its lines here
- `css/site.css`: tokens at the top, light in `:root` and dark in `[data-look=dark]`. Check every change in both. Breakpoints are 900px and 700px
- `data/dem.png`: elevation. Height in metres = (red * 256 + green) / 2
- `data/hero.json`, `data/hotbox.json`: city outline, streams and places, as 0 to 1 positions on the opening map
- `img/l1` to `l5` and `img/l_*`: the twelve map layers in the scroll stack of the flood study, all in the same 900 by 1119 frame. Order, names, notes and colour keys are in `index.html`, one picture and one step per layer. The `l_*` maps were drawn from the study's own rasters in `Dehradun_Layers` (owner's Google Drive)
- `js/flood.js`: "Then I moved the test cells": chart, scores and map. Loaded after `site.js`. Scores come from the study's table `T12_gap_distance`; `data/cells.png` holds the cells of one fold, explained at the top of the file
- `img/pad-*.webp`: eight close-ups for the vegetation carousel, each as a plain Sentinel-2 image and a `-marks` copy with the digitised areas of `img/vegmap.webp` on top. Both must keep the same frame, 300 by 200 pixels of that map. Places and notes are `spots` in `js/site.js`
- `img/gwl-*.webp` and `cwin`: the maps in the Gwalior viewer, each with a 360 by 240 `-s` copy for the row of small maps. The list is `city` in `js/site.js`; to add a map, add both pictures and one line there. `gwl-city3d-water` and `gwl-city3d-homes` are not maps, see `js/pictures.js`. Tall maps must keep the same frame
- `reports/`: PDFs linked from the site. `reports/arctic/` and `reports/tripura/` hold the page pictures, text and sections for the books. After changing a PDF, run `python3 tools/pages.py`, or the book will show the old pages
- `reports/Parshav_Topu_Resume.pdf`: the resume behind the two Resume buttons. It is the web copy, without the phone number and home address. Take both out of any new version, text and not only the look, before it is committed
- `DESIGN.md`: colours, type, spacing. Follow it, and update it when a decision changes

## Rules
- Facts, dates and numbers come from the owner's reports and resume. Never invent or round them differently. Ask when something is missing.
- Do not add a phone number or home address.
- The flood article is unpublished: keep "Article in preparation" and "Results may change".
- Sea level figures are what-if heights, not dated forecasts.
- Storm simulations on the dashboard are not calibrated: keep that note.
- Work on a branch and show the owner a preview. Push to `main` only when the owner says so, because that publishes.

## Animation
- Movement should explain something: water flowing downhill, layers stacking, a route being drawn. Avoid fading in every block.
- Everything must stop under `prefers-reduced-motion`, and the page must make sense without it. `calm` in `js/site.js` holds that setting.
- Animate `transform` and `opacity`, or draw on a canvas. Pause canvas loops when off screen or when the tab is hidden.
- `draw()` paints the opening map and `probe()` paints the moving contour on a second canvas. Rain has its own canvas between them. Put a new animated layer on its own canvas, so the contours are not redrawn every frame.
- Prefer no library. If one is needed, keep a pinned copy in the repository.

## Check before showing
Widths 360, 390, 820 and 1440 with no sideways scroll, keyboard only, reduced motion, no console errors, every image and PDF loading.
