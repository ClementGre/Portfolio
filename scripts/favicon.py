# Draws the favicons from the "CG" of the menu bar, in the site's outline font (Inter Bold, overlap-free):
#   public/favicon.svg         for modern browsers
#   public/favicon.ico         16, 32 and 48 px, for the rest
#   public/apple-touch-icon.png 180 px, for home screens
# The PNGs are rendered by sharp (already a dependency, through Node). Run from the repository root:
#   ~/.local/bin/uv run --with fonttools --with brotli python3 scripts/favicon.py
import json, struct, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

FONT = 'public/fonts/inter-700-outline.woff2'
BG = '#cfefe5'       # green, lighter
STROKE = '#2b463f'   # green, dark (the menu bar outline)

font = TTFont(FONT)
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font['head'].unitsPerEm

# Lay out C and G side by side, slightly tightened like the menu bar (letter-spacing -.02em)
paths, x, boxes = [], 0, []
for ch in 'CG':
    name = cmap[ord(ch)]
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    paths.append((x, pen.getCommands()))
    b = BoundsPen(glyphs)
    glyphs[name].draw(b)
    gx0, gy0, gx1, gy1 = b.bounds
    boxes.append((x + gx0, gy0, x + gx1, gy1))
    x += glyphs[name].width - upm * .02
xmin, ymin = min(b[0] for b in boxes), min(b[1] for b in boxes)
xmax, ymax = max(b[2] for b in boxes), max(b[3] for b in boxes)
w, h = xmax - xmin, ymax - ymin


def svg(stroke, rounded=True):
    """The icon on a 64 unit square: the letters outlined only, like the menu bar.
    `stroke` is the outline width in those 64 units. The SVG and the home screen icon share one width;
    the ICO's small sizes get a thicker one, where a thin one would disappear."""
    scale = 46 / w                       # letters 46 units wide, centred
    tx = (64 - w * scale) / 2 - xmin * scale
    ty = (64 + h * scale) / 2 + ymin * scale
    body = ''.join(f'<path transform="translate({px:.1f} 0)" d="{d}"/>' for px, d in paths)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            f'<rect width="64" height="64" rx="{14 if rounded else 0}" fill="{BG}"/>'
            f'<g transform="translate({tx:.3f} {ty:.3f}) scale({scale:.5f} {-scale:.5f})" fill="none" '
            f'stroke="{STROKE}" stroke-width="{stroke / scale:.1f}" stroke-linejoin="round">{body}</g></svg>')


open('public/favicon.svg', 'w').write(svg(2.4) + '\n')

# Render each size with sharp; the home screen icon is square, as the system rounds its corners itself
RENDER = """
const sharp = require('sharp')
const jobs = JSON.parse(process.argv[1])
Promise.all(jobs.map(([svg, size]) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()))
  .then(bufs => process.stdout.write(JSON.stringify(bufs.map(b => b.toString('base64')))))
"""
sizes = [16, 32, 48, 180]
out = subprocess.run(['node', '-e', RENDER, json.dumps([[svg(2.4 if n == 180 else 3.6, rounded=n != 180), n] for n in sizes])], capture_output=True, check=True, text=True).stdout
import base64
pngs = dict(zip(sizes, (base64.b64decode(b) for b in json.loads(out))))

# An ICO file holding PNG images: a header, one directory entry per size, then the images
ico_sizes = [16, 32, 48]
header = struct.pack('<HHH', 0, 1, len(ico_sizes))
offset = 6 + 16 * len(ico_sizes)
entries, data = b'', b''
for n in ico_sizes:
    entries += struct.pack('<BBBBHHII', n % 256, n % 256, 0, 0, 1, 32, len(pngs[n]), offset + len(data))
    data += pngs[n]
open('public/favicon.ico', 'wb').write(header + entries + data)
open('public/apple-touch-icon.png', 'wb').write(pngs[180])
print('ok')
