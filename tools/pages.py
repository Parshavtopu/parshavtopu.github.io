"""Turns the report PDFs into the page pictures and text that the books on the site show.
Run it again after a PDF changes:  python3 tools/pages.py
Needs pdftoppm and pdftotext (poppler) and Pillow."""
import json, re, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'reports'
WIDE = 1400  # pixels across one A4 sheet
# folder: PDF, pages before printed page 1, pages that hold the table of contents
BOOKS = {'arctic': ('Arctic_Ice_Melt_Report.pdf', 7, (3, 4)), 'tripura': ('Tripura_Inception_Report.pdf', 6, (3, 3))}
# spelling and capitals in the section menu only, the pages stay as they are
NAMES = {'Litrature review': 'Literature review', 'MAPS & ANALYSIS': 'Maps and analysis', 'ANNEXTURES': 'Annexures', 'Combine Population Risk Density': 'Combined population risk density'}


def text(pdf, a, b, *how):
    return subprocess.run(['pdftotext', *how, '-f', str(a), '-l', str(b), str(pdf), '-'], capture_output=True, text=True, check=True).stdout


for name, (file, front, toc) in BOOKS.items():
    pdf, out = ROOT / file, ROOT / name
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir()
    last = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', str(pdf)], capture_output=True, text=True, check=True).stdout)[1])
    with tempfile.TemporaryDirectory() as tmp:
        def page(n):
            subprocess.run(['pdftoppm', '-r', '200', '-f', str(n), '-l', str(n), '-singlefile', '-png', str(pdf), f'{tmp}/{n}'], check=True)
            im = Image.open(f'{tmp}/{n}.png').convert('RGB')
            sheets = 2 if im.width > 2500 else 1  # A3 pages fold out over two sheets
            im = im.resize((WIDE * sheets, round(im.height * WIDE * sheets / im.width)), Image.LANCZOS)
            im.save(out / f'{n:03}.webp', quality=62, method=6)
            return {'w': im.width, 'h': im.height, 't': re.sub(r'\s+', ' ', text(pdf, n, n)).strip()}
        with ThreadPoolExecutor() as pool:
            pages = list(pool.map(page, range(1, last + 1)))
    menu = []
    for line in text(pdf, *toc, '-layout').splitlines():
        m = re.match(r'\s*((?:\d+|[A-Z])(?:\.\d+)?)\.?\s+(\S.*?)\s*[._]{3,}\s*(\d+)\s*$', line)
        if m and (m[1].count('.') or not line.startswith(' ')):
            title = NAMES.get(m[2], m[2])
            menu.append([m[1], title, int(m[3]) + front])
    (out / 'book.json').write_text(json.dumps({'pages': pages, 'menu': menu}, ensure_ascii=False, separators=(',', ':')))
    print(name, len(pages), 'pages', sum(f.stat().st_size for f in out.iterdir()) // 1024, 'KB')
    for no, title, p in menu:
        found = re.sub(r'\W', '', title.lower())[:14] in re.sub(r'\W', '', pages[p - 1]['t'].lower())
        print(' ', no, title, p, '' if found else '<- heading not found on this page')
