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

One light look. Text contrast is 4.5:1 or more; ink text on yellow.

## Type
Antonio 700 for headings, 400 for figures and coordinates. Lato 400/700 for text, 17px, lines under 68 characters.
Scale: 14, 17, 20, 26, 36, 52, clamp to 104 for the name.

## Space and shape
8px steps. Sections 96px (56 on phones). Content 1240px. Corners square, like sheets and plots. No shadows.

## Components
Buttons are 48px high: solid ink or outlined. Focus is a 3px `hot` outline. Layer switches are real checkboxes. Images with fine detail open full size.

## Motion
Contours draw once from low to high ground. Layers follow the scroll. All of it stops with "reduce motion".
- **Rain:** off until the visitor presses the button. Drops take the downhill path from the elevation data, and a line gets wider as more drops share it. With "reduce motion" the button shows a still picture of the same paths.
- **Layout plan:** builds up once, in about 4 seconds: river, roads, zones, buildings. It finishes at once if someone tabs into it.
- **Route:** both lines are drawn by the scroll, over a pale track that is always visible.
- **Sea level:** the slider stops only at the four heights in the report. Figures change at once and never count through values that are not in the report. One dot is one million people.

## Report bands
After a project with a report: white band, one finding as heading, one table, one bar chart in the project's colour, then its maps. Covers are shown whole on a tint of the project colour.
