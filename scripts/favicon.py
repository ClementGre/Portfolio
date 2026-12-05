# Draws the favicons from the "CG" of the menu bar, in the site's outline font (Inter Bold, overlap-free):
#   public/favicon.svg          for modern browsers
#   public/favicon.ico          16, 32 and 48 px, for the rest
#   public/apple-touch-icon.png 180 px, for home screens
#   app/components/Monogram.vue the same letters for the menu bar, outlined in the text colour
# The letters are woven: the C passes over the G at the top and under it at the bottom. It never shows
# inside the G: it stops at the G's inner line at the top and at its silhouette at the bottom.
# The PNGs are rendered by sharp (already a dependency, through Node). Run from the repository root:
#   ~/.local/bin/uv run --with fonttools --with brotli --with skia-pathops python3 scripts/favicon.py
import json, re, struct, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import pathops

FONT = 'public/fonts/inter-700-outline.woff2'
BG = '#cfefe5'       # green, lighter
STROKE = '#2b463f'   # green, dark (the menu bar outline)
NARROW = .96         # letters slightly narrower than the font's, so they can be a little taller
OVERLAP = .32        # how much of the C's width the G covers

font = TTFont(FONT)
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()


def glyph(ch, dx=0):
    p = pathops.Path()
    glyphs[cmap[ord(ch)]].draw(TransformPen(p.getPen(), (NARROW, 0, 0, 1, dx, 0)))
    return p


def points(p, n=16):
    """Points along a path, its curves sampled, so a hull follows the curves rather than their control points."""
    pts, cur = [], None
    for verb, seg in p.segments:
        if verb in ('moveTo', 'lineTo'):
            cur = seg[0]; pts.append(cur)
        elif verb == 'qCurveTo':
            *offs, end = seg
            ons = [cur] + [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(offs, offs[1:])] + [end]
            for c, a, b in zip(offs, ons, ons[1:]):
                for k in range(1, n + 1):
                    t = k / n
                    pts.append(tuple((1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i] for i in (0, 1)))
            cur = end
        elif verb == 'curveTo':
            c1, c2, end = seg
            for k in range(1, n + 1):
                t = k / n; u = 1 - t
                pts.append(tuple(u ** 3 * cur[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t ** 3 * end[i] for i in (0, 1)))
            cur = end
    return pts


def hull(p):
    """The convex hull of a letter: its silhouette with the counters filled in."""
    pts = sorted(set(points(p)))
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for q in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], q) <= 0: lo.pop()
        lo.append(q)
    for q in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], q) <= 0: up.pop()
        up.append(q)
    h = pathops.Path(); pen = h.getPen()
    poly = lo[:-1] + up[:-1]
    pen.moveTo(poly[0]); [pen.lineTo(q) for q in poly[1:]]; pen.closePath()
    return h


def d(p):
    pen = SVGPathPen(None); p.draw(pen)
    return re.sub(r'-?\d+\.\d+', lambda m: str(round(float(m.group(0)))), pen.getCommands())


c = glyph('C')
g = glyph('G', glyphs[cmap[ord('C')]].width * NARROW * (1 - OVERLAP))
c_under = pathops.op(c, hull(g), pathops.PathOp.DIFFERENCE)   # the C cut where the G covers it
counter = pathops.op(hull(g), g, pathops.PathOp.DIFFERENCE)
c_over = pathops.op(c, counter, pathops.PathOp.DIFFERENCE)     # the C stopping at the G's inner line
both = pathops.Path(); both.addPath(c); both.addPath(g)
xmin, ymin, xmax, ymax = both.bounds
w, h = xmax - xmin, ymax - ymin
mid = (ymin + ymax) / 2


def svg(stroke, rounded=True):
    """The icon on a 64 unit square: the letters outlined only, like the menu bar, filled with the background
    so the letter on top hides the one below. `stroke` is the outline width in those 64 units."""
    scale = 48 / w                       # letters 48 units wide, centred
    tx = (64 - w * scale) / 2 - xmin * scale
    ty = (64 + h * scale) / 2 + ymin * scale
    st = f'fill="{BG}" stroke="{STROKE}" stroke-width="{stroke / scale:.0f}" stroke-linejoin="round"'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            f'<rect width="64" height="64" rx="{14 if rounded else 0}" fill="{BG}"/>'
            f'<g transform="translate({tx:.3f} {ty:.3f}) scale({scale:.5f} {-scale:.5f})">'
            # The C under the G everywhere, then the top half of the C drawn again over it. A single clipped
            # layer leaves no seam where the halves meet, as two would where their antialiased edges touch.
            f'<defs><clipPath id="top"><rect x="{xmin - 400:.0f}" y="{mid:.0f}" width="{w + 800:.0f}" height="{ymax - mid + 400:.0f}"/></clipPath></defs>'
            f'<path d="{d(c_under)}" {st}/><path d="{d(g)}" {st}/>'
            f'<path clip-path="url(#top)" d="{d(c_over)}" {st}/></g></svg>')


open('public/favicon.svg', 'w').write(svg(2.8) + '\n')

# The menu bar's letters have no background to hide the letter below, so the weave is cut into the shapes:
# above the middle the G stops where the C crosses it, below it the C stops where the G covers it.
# The two halves of each letter match along the middle, so their union leaves no line there.
def half(p, top):
    r = pathops.Path(); pen = r.getPen()
    y0, y1 = (mid, ymax + 100) if top else (ymin - 100, mid)
    pen.moveTo((xmin - 100, y0)); pen.lineTo((xmax + 100, y0)); pen.lineTo((xmax + 100, y1)); pen.lineTo((xmin - 100, y1)); pen.closePath()
    return pathops.op(p, r, pathops.PathOp.INTERSECTION)
menu_c = pathops.op(half(c_over, True), half(c_under, False), pathops.PathOp.UNION)
menu_g = pathops.op(half(pathops.op(g, c_over, pathops.PathOp.DIFFERENCE), True), half(g, False), pathops.PathOp.UNION)
pad = 20
box = f'{xmin - pad:.0f} {-ymax - pad:.0f} {w + 2 * pad:.0f} {h + 2 * pad:.0f}'
open('app/components/Monogram.vue', 'w').write(f'''<!-- Generated by scripts/favicon.py: the woven CG of the favicon. Outlined in currentColor, filled with --fill. -->
<template>
  <svg class="monogram" viewBox="{box}" aria-hidden="true">
    <g transform="scale(1 -1)">
      <path d="{d(menu_c)}" />
      <path d="{d(menu_g)}" />
    </g>
  </svg>
</template>

<style scoped lang="stylus">
.monogram
  height .{round(h / font['head'].unitsPerEm * 1000):03d}em   // the letters' height in Inter, so 1em of font-size matches the text
  overflow visible

  path
    fill var(--fill, transparent)
    stroke currentColor
    stroke-width 1px
    stroke-linejoin round
    vector-effect non-scaling-stroke
    transition fill .3s ease
</style>
''')

# Render each size with sharp; the home screen icon is square, as the system rounds its corners itself
RENDER = """
const sharp = require('sharp')
const jobs = JSON.parse(process.argv[1])
Promise.all(jobs.map(([svg, size]) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()))
  .then(bufs => process.stdout.write(JSON.stringify(bufs.map(b => b.toString('base64')))))
"""
sizes = [16, 32, 48, 180]
out = subprocess.run(['node', '-e', RENDER, json.dumps([[svg(2.8 if n == 180 else 3.6, rounded=n != 180), n] for n in sizes])], capture_output=True, check=True, text=True).stdout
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
