# Draws content/posts/2026-12-archypix-story/federation.svg, with a subset of Domine embedded:
# an SVG shown through <img> cannot load the page's fonts. Needs uv (runs fonttools through it).
#   python3 scripts/archypix-federation-diagram.py content/posts/2026-12-archypix-story/federation.svg public/fonts/domine.ttf
import base64, subprocess, sys, os, re, tempfile

OUT = sys.argv[1]
FONT = sys.argv[2]

pink = dict(darker='#36252f', dark='#4e3844', c='#7c4c67', mid='#bc84a4', light='#f7cae2', lighter='#f9ddec', bg='#fbf0f6')
blue = dict(darker='#1f2d39', dark='#304251', c='#376285', mid='#6e9ec7', light='#b9deff', lighter='#d3e9fd', bg='#ebf5fd')
ink = '#2c2824'
grey = '#6f665d'
white = '#fefdfa'

parts = []
add = parts.append

def text(x, y, s, size=13, weight=400, fill=ink, anchor='middle', mono=False, italic=False):
    fam = 'class="m"' if mono else ''
    st = ' font-style="italic"' if italic else ''
    add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" {fam}{st}>{s}</text>')

def box(x, y, w, h, title, sub, users, c):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{white}" stroke="{c["mid"]}" stroke-width="1.5"/>')
    cx = x + w / 2
    text(cx, y + 31, title, 17, 700, c['darker'])
    text(cx, y + 54, sub, 13.5, fill=c['c'], mono=True)
    if users:
        text(cx, y + 87, users, 14.5, fill=c['dark'], italic=True)

def badge(x, y, n, c):
    add(f'<circle cx="{x}" cy="{y}" r="10" fill="{c}"/>')
    text(x, y + 4.5, n, 12.5, 700, white)

def label(x, y, n, lines, c, anchor='start'):
    """A numbered step: badge, then one or more lines of text"""
    if anchor == 'start':
        badge(x + 10, y - 4.5, n, c)
        for i, l in enumerate(lines):
            text(x + 26, y + i * 18, l, 14, fill=c, anchor='start')
    else:  # centred block, badge on the first line
        badge(x - 4 - len(lines[0]) * 3.3 - 12, y - 4.5, n, c)
        for i, l in enumerate(lines):
            text(x + (8 if i == 0 else 0), y + i * 17, l, 13, fill=c)

W, H = 1050, 556

# Domains
add(f'<rect x="16" y="104" width="600" height="436" rx="18" fill="{pink["bg"]}" stroke="{pink["light"]}" stroke-width="1.5"/>')
text(40, 140, 'archypix.com', 21, 700, pink['darker'], 'start')
text(40, 163, 'One identity domain, several backends', 14, fill=pink['c'], anchor='start')
add(f'<rect x="668" y="104" width="366" height="436" rx="18" fill="{blue["bg"]}" stroke="{blue["light"]}" stroke-width="1.5"/>')
text(692, 140, 'example.com', 21, 700, blue['darker'], 'start')
text(692, 163, 'Self-hosted: one backend, no resolver', 14, fill=blue['c'], anchor='start')

# Arrowheads
add('<defs>')
for name, c in [('grey', grey), ('pink', pink['c']), ('pinkmid', pink['mid']), ('blue', blue['c'])]:
    add(f'<marker id="a-{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="{c}"/></marker>')
add('</defs>')

# Client, outside both domains
add(f'<rect x="320" y="16" width="240" height="48" rx="24" fill="{white}" stroke="{grey}" stroke-width="1.5"/>')
text(440, 45, 'Web app / WebDAV client', 15, 700, ink)

# archypix.com: a resolver in front of two backends
add(f'<rect x="110" y="196" width="260" height="72" rx="10" fill="{white}" stroke="{pink["mid"]}" stroke-width="1.5"/>')
text(240, 226, 'Resolver', 17, 700, pink['darker'])
text(240, 250, 'archypix.com/archypix-resolver', 13.5, fill=pink['c'], mono=True)
box(40, 400, 210, 110, 'Backend 1', 'b1.archypix.com', '@dave / @erin', pink)
box(360, 400, 220, 110, 'Backend 2', 'b2.archypix.com', '@alice', pink)

# 1. The app asks the resolver which backend holds Alice
add(f'<path d="M352 64L322 193" stroke="{grey}" stroke-width="1.8" fill="none" marker-end="url(#a-grey)"/>')
label(346, 130, '1', ['where is', '@alice:archypix.com?'], grey)
# 2. Then talks to that backend directly
add(f'<path d="M532 64V397" stroke="{grey}" stroke-width="1.8" fill="none" marker-end="url(#a-grey)"/>')
label(442, 300, '2', ['REST,', 'WebDAV'], grey)

# Backends register with the resolver, and look users up through it
add(f'<path d="M145 400L200 271" stroke="{pink["mid"]}" stroke-width="1.6" fill="none" marker-end="url(#a-pinkmid)"/>')
add(f'<path d="M430 400L300 271" stroke="{pink["mid"]}" stroke-width="1.6" fill="none" marker-end="url(#a-pinkmid)"/>')
text(278, 322, 'register at startup,', 13.5, fill=pink['c'])
text(278, 340, 'look up users', 13.5, fill=pink['c'])
# Federation also links backends of the same domain
add(f'<path d="M253 466H357" stroke="{pink["mid"]}" stroke-width="1.6" stroke-dasharray="5 4" fill="none" marker-start="url(#a-pinkmid)" marker-end="url(#a-pinkmid)"/>')
text(305, 455, 'federation', 13, fill=pink['c'])

# example.com: only /archypix-resolver is forwarded to the backend, which always answers with itself
add(f'<rect x="740" y="222" width="270" height="68" rx="10" fill="{white}" fill-opacity=".6" stroke="{blue["mid"]}" stroke-width="1.5" stroke-dasharray="6 4"/>')
text(875, 251, 'example.com/archypix-resolver', 13.5, fill=blue['c'], mono=True)
text(875, 273, 'only this path is forwarded', 13, fill=blue['c'], italic=True)
box(745, 400, 260, 110, 'Backend', 'archypix-back.example.com', '@bob', blue)
add(f'<path d="M780 290V397" stroke="{blue["c"]}" stroke-width="1.6" fill="none" marker-end="url(#a-blue)"/>')
text(793, 336, 'answers with itself:', 13.5, fill=blue['c'], anchor='start')
text(793, 356, 'archypix-back.example.com', 13.5, fill=blue['c'], anchor='start', mono=True)

# 3. Backend 2 asks example.com where Bob lives, 4. then shares with his backend
add(f'<path d="M583 418H640V256H737" stroke="{pink["c"]}" stroke-width="1.8" stroke-dasharray="6 4" fill="none" marker-end="url(#a-pink)"/>')
label(690, 204, '3', ['where is @bob:example.com?'], pink['c'])
add(f'<path d="M586 480H742" stroke="{pink["c"]}" stroke-width="2.4" fill="none" marker-start="url(#a-pink)" marker-end="url(#a-pink)"/>')
label(682, 529, '4', ['federated share'], pink['c'])

body = '\n'.join(parts)

# Subset Domine to the characters used, keeping its weight axis
chars = ''.join(sorted(set(re.sub(r'<[^>]+>', '', body))))
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, 'f.woff2')
    subprocess.run([os.path.expanduser('~/.local/bin/uv'), 'tool', 'run', '--from', 'fonttools', '--with', 'brotli', 'pyftsubset', FONT,
                    f'--text={chars}', '--flavor=woff2', f'--output-file={out}', '--layout-features=kern,liga'], check=True)
    font = base64.b64encode(open(out, 'rb').read()).decode()

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t">
<title id="t">Archypix federation: archypix.com runs a resolver in front of two backends, while example.com forwards its resolver path to a single self-hosted backend</title>
<style>
@font-face {{ font-family: D; font-weight: 400 700; src: url(data:font/woff2;base64,{font}) format("woff2"); }}
text {{ font-family: D, Georgia, serif; }}
.m {{ font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }}
</style>
{body}
</svg>
'''
open(OUT, 'w').write(svg)
print(len(svg) // 1024, 'KB')
