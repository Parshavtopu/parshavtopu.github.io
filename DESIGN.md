# Design: Parshav Topu portfolio website

**Idea:** the site is a map sheet. The opening screen is a working contour map, projects sit on a land-use plan, methods are map layers, and the career is a route map.
**Basis:** the existing portfolio (Antonio, blue, half-bleed images) and the drawing conventions of survey maps and master plans. No comparison sites were used.

## Colour (roles follow map and planning conventions)
| Token | Value | Role |
|---|---|---|
| water | `#0563C1` | main colour, links, flood and water projects |
| deep | `#0A3566` | opening map, footer |
| ink | `#101B2B` | text |
| soft | `#4A586B` | secondary text |
| paper / street | `#FFFFFF` / `#E6EAEF` | page / roads, rules |
| hot | `#FF5A36` | what is selected or flagged on a map |
| climate `#5B4B9A`, land `#2F7A4B`, civic `#B8321C`, visit `#F6D64A` | | one per project type, as on a zoning plan |

**Two themes.** `data-look` on `<html>` is `light` or `dark`. It follows the device until the visitor uses the switch, then their choice is kept in the browser. Every token has a value for each theme at the top of `css/site.css`; use tokens, not raw colours. `coal #101B2B` is the one dark that never flips, for text on white. Light: blue opening map, pale glass bar and panel, white pages. Dark: charcoal map with the city in blue, orange `#FF9A4D` at the pointer, charcoal pages, project colours toned down.

Text contrast is 4.5:1 or more; ink text on yellow.

## Type
Antonio 700 for headings, 400 for figures and coordinates. Lato 400/700 for text, 17px, lines under 68 characters.
Outfit (300 for large figures, 400 and 500 for labels) is used only in the side panel, for thin large figures.
Scale: 14, 17, 20, 26, 36, 52, clamp to 104 for the name.

## Space and shape
8px steps. Sections 96px (56 on phones). Content 1240px. Corners square, like sheets and plots. Exception: map controls (side panel, layer switches, top bar links) and the two opening buttons are round: 16px cards, pill buttons. No shadows.

## Components
**Top bar:** translucent `glass`, so the page passes under it, with the name and no icon. Hover shows a faint pill, the section on screen a solid one. The theme switch sits at the right end.
**Side panel:** height at the pointer, a west to east slice of the ground, position, layers, rain. A column on the right above 900px, a sheet at the bottom below that. In the slice, the dashed line is the height at the pointer. All figures come from `data/dem.png`.
Buttons are 48px high: solid ink or outlined. Focus is a 3px `hot` outline. The opening screen has three pill buttons on one line at every width; phones drop their icons. Layer switches are real checkboxes. Images with fine detail open full size.

**Flowchart (Who governs what):** levels run left to right, sectors top to bottom, the level names stay in view. One tint of the governance colour per level, darkest at the state. Resting the mouse on a sector button shows that sector, a click or the arrow keys do the same. Tracing an office dims the rest and writes its line above the chart. Below 1100px it is an indented list, one sector at a time.

**Books (the two reports):** the cover on the project is the closed book. It opens in place, on a desk in the project's pale tint, filling the screen under the top bar. Two pages side by side from 820px when the desk is wider than tall, one page otherwise. Paper stays white in both themes. Soft shade is allowed here only: at the fold and under a turning leaf. The PDF link stays beside the button.

## Motion
Contours draw once from low to high ground. Layers follow the scroll. All of it stops with "reduce motion".
- **Theme switch:** the new theme opens as a circle from the switch. With "reduce motion" it changes at once.
- **Buttons:** water rises on hover, a ring spreads from the click like a drop on the map, the button gives a little when pressed. Icons move the way the link goes: down the page, or out of the site. Pictures that open full size carry a plus.
- **Rain:** off until the visitor presses the button. Drops take the downhill path from the elevation data, and a line gets wider as more drops share it. With "reduce motion" the button shows a still picture of the same paths.
- **Layout plan:** builds up once, in about 4 seconds: river, roads, zones, buildings. It finishes at once if someone tabs into it.
- **Flowchart:** each sector is drawn once as it comes into view, from the state towards the block. A traced line gets an orange pulse that runs down it three times. With "reduce motion" the whole chart is simply there.
- **Bar charts:** bars grow from the axis once, one after the other, when the chart comes into view. The figures beside them are there from the start and never count up.
- **Books:** the cover travels to the desk and opens, and flies back on close. A leaf bends as it turns and follows the finger or mouse when dragged; the edges of the book show how much is left. A jump turns one leaf. With "reduce motion" pages change at once.
- **Route:** both lines are drawn by the scroll, over a pale track that is always visible.
- **Land cover classes:** plants come up once, from the water to the high ground, so the drawing reads as a wet to dry order. A label with a nib follows the cursor and gives the class and its rule; there is no list below. A soft wind crosses the land; stems curve, tips trail, and the cursor stirs them as it passes, grass most and conifers least. Fish keep to the water and swim off when the cursor comes near; dragonflies, midges and butterflies stay over the marsh, and butterflies rest on the thistles. "Pause movement" stops it, and with "reduce motion" the drawing is still. The animals are decoration, not project data. The drawing is an explanation, not a survey, and says so.
- **Marked places:** eight close-ups of the digitised map laid over a satellite image, in a carousel you can swipe, step through with arrows, or pick from the numbered map. Letters on the image match the notes beside it. The switch wipes the digitised areas off, so the ground under them can be compared. It never moves on its own. Notes name colours by where they fall; name a class only when the project's colour key confirms it.
- **Map by map (Gwalior):** a row of small maps to pick from, and the chosen map large below it, with a note beside it: what the map answers, its colour key, and where the data came from. Resting the mouse on a small map shows it; a click, a tap or the arrow keys do the same. The row stays above the map so it does not move when a wide map follows a tall one; up to 900px it scrolls sideways. The tall maps share one frame, so the city stays in place when switching. The sheet stays white in both themes, because the maps are drawn on white.
- **Main pictures:** each builds up once when it comes into view, in the order it is read, and then stays still. Dashboard: the twelve areas land on the map, darkest first, and a new view wipes over the last. Reports: the cover opens far enough to show the contents page, then closes. Gwalior: ground, then water, then buildings. Delta: satellite image, then the digitised areas in three groups of colours. Offices: level by level, from the sectors to the block. The flood study has its own scroll stack. The order is only a way to read the picture, not a change over time.
- **The i button:** every project ends with one small full-width row (44px high, 14px text), a round i and "Sources, data use and disclaimer", which opens in place. Credits go there. Notes a reader needs in order not to misread a figure stay beside the figure as well, such as "Results may change" and "not calibrated".
- **Flood study stack:** twelve sheets in five groups. Sheets already read sink into a tight pile and the one being read floats above it. The list of layers is the way in: names on the left above 900px, a strip of ticks under the maps below that. Every step has a colour key and, for model layers, its share of influence. "Flat map" shows the current sheet square on; the last one turns flat by itself.
- **Test cells:** the ring grows outwards from the test cells on the map while the chart marks the same distance. Model colours are blue `#0563C1`, amber `#C9781A`, plum `#A03A78` (dark: `#4A92E6`, `#D08A2E`, `#C25A96`), checked for colour blindness. Near-perfect scores from a random split are described in words only, at the owner's request.
- **Sea level:** the slider stops only at the four heights in the report. Figures change at once and never count through values that are not in the report. One dot is one million people.

## Report bands
After a project with a report: white band, one finding as heading, one table, one bar chart in the project's colour, then its maps. Covers are shown whole on a tint of the project colour.
