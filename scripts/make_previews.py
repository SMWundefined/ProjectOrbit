"""Project previews: one subatomic particle per project, each with its own
signature drawing and glow, behind a clean hairline skeleton of what the
project does. 640x400 SVGs, inlined at the top of each project card.

The particle lives in <g class="pv-glow">: the page keeps it at a subtle
glow and lets it bloom on hover. Every id is prefixed per file, because all
seven SVGs share one document once inlined.

Run: python3 scripts/make_previews.py  (writes src/assets/previews/*.svg)"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "previews"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 640, 400
INK = "rgba(242,238,226,0.78)"
SOFT = "rgba(242,238,226,0.4)"
MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"


def dust(seed, n=80):
    r = random.Random(seed)
    out = []
    for _ in range(n):
        x, y = r.uniform(8, W - 8), r.uniform(8, H - 8)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r.choice([0.6, 0.8, 1.0, 1.2])}" fill="#fff" opacity="{r.uniform(0.12, 0.5):.2f}"/>')
    return "".join(out)


def svg(p, seed, defs, particle, skeleton, caption, accent):
    """p: id prefix. particle goes in the glowing group; skeleton on top."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">
<defs>{defs}
<linearGradient id="{p}-vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient>
<filter id="{p}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="#04060a"/>
{dust(seed)}
<g class="pv-glow">{particle}</g>
<rect width="{W}" height="{H}" fill="url(#{p}-vig)"/>
<g fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{skeleton}</g>
<text x="28" y="374" font-family="{MONO}" font-size="17" letter-spacing="3.5" fill="{accent}">{caption}</text>
<rect x="0.75" y="0.75" width="{W - 1.5}" height="{H - 1.5}" rx="10" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="1.5"/>
</svg>
"""


def glow_line(d, color, width=2.2, blur_id=None, extra=""):
    """a luminous stroke: a blurred halo under a crisp core"""
    halo = f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width * 4}" stroke-linecap="round" opacity="0.55" filter="url(#{blur_id})"/>' if blur_id else ""
    return halo + f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" {extra}/>'


def wave(x0, y0, x1, y1, amp, cycles, envelope=True, steps=110, phase=0.0):
    """a sinusoid along a segment, optionally under a gaussian envelope"""
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    pts = []
    for i in range(steps + 1):
        t = i / steps
        a = amp * (math.exp(-((t - 0.5) / 0.22) ** 2) if envelope else 1)
        o = a * math.sin(t * cycles * math.tau + phase)
        pts.append(f"{x0 + dx * t + nx * o:.1f} {y0 + dy * t + ny * o:.1f}")
    return "M " + " L ".join(pts)


def curl(x0, y0, x1, y1, loops, r):
    """a gluon: a run of loops along a segment (Feynman's curly line)"""
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    pts = []
    steps = loops * 22
    for i in range(steps + 1):
        t = i / steps
        a = t * loops * math.tau
        along = L * t + r * 0.9 * math.cos(a + math.pi) + r * 0.9
        side = r * math.sin(a)
        pts.append(f"{x0 + ux * along - ux * r * 1.8 * t + nx * side:.1f} {y0 + uy * along - uy * r * 1.8 * t + ny * side:.1f}")
    return "M " + " L ".join(pts)


def write(name, text):
    (OUT / f"{name}.svg").write_text(text)
    print(f"{name}.svg  {len(text.encode())} B")


# ---- ProjectOrbit — ELECTRON: a probability cloud and its orbitals ------------
p = "pe"
defs = f"""<radialGradient id="{p}-cloud" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e8f9ff" stop-opacity="0.9"/><stop offset="0.3" stop-color="#8fd8ff" stop-opacity="0.45"/><stop offset="1" stop-color="#0a2233" stop-opacity="0"/></radialGradient>"""
particle = f"""
<ellipse cx="470" cy="150" rx="150" ry="110" fill="url(#{p}-cloud)"/>
<g fill="none" stroke="#8fd8ff" stroke-width="1.4" opacity="0.85">
  <ellipse cx="470" cy="150" rx="110" ry="34" transform="rotate(-24 470 150)"/>
  <ellipse cx="470" cy="150" rx="110" ry="34" transform="rotate(36 470 150)"/>
  <ellipse cx="470" cy="150" rx="72" ry="22" transform="rotate(96 470 150)" stroke-dasharray="3 5"/>
</g>
<circle cx="470" cy="150" r="9" fill="#ffffff" filter="url(#{p}-blur)"/><circle cx="470" cy="150" r="4.5" fill="#ffffff"/>
<circle cx="569" cy="107" r="3.2" fill="#dff6ff"/><circle cx="405" cy="81" r="3.2" fill="#dff6ff"/>"""
sk = """
<rect x="40" y="52" width="300" height="196" rx="8"/>
<line x1="40" y1="78" x2="340" y2="78" stroke="rgba(242,238,226,0.38)"/>
<circle cx="56" cy="65" r="3"/><circle cx="68" cy="65" r="3"/><circle cx="80" cy="65" r="3"/>
<path d="M58 104 l8 6 -8 6"/><line x1="76" y1="116" x2="210" y2="116"/>
<line x1="58" y1="140" x2="300" y2="140" stroke="rgba(242,238,226,0.38)"/>
<line x1="58" y1="158" x2="268" y2="158" stroke="rgba(242,238,226,0.38)"/>
<line x1="58" y1="176" x2="230" y2="176" stroke="rgba(242,238,226,0.38)"/>
<path d="M58 206 l8 6 -8 6"/><rect x="76" y="205" width="9" height="14" fill="rgba(242,238,226,0.78)" stroke="none"/>
<g transform="translate(372 286)">
  <rect x="0" y="0" width="70" height="34" rx="6"/>
  <line x1="78" y1="17" x2="104" y2="17"/><path d="M98 12 l6 5 -6 5"/>
  <ellipse cx="136" cy="5" rx="24" ry="6"/><path d="M112 5 v24 a24 6 0 0 0 48 0 v-24"/>
  <line x1="168" y1="17" x2="194" y2="17"/><path d="M188 12 l6 5 -6 5"/>
  <rect x="202" y="0" width="34" height="34" rx="4"/><rect x="211" y="9" width="16" height="16" rx="2" stroke="rgba(242,238,226,0.38)"/>
  <text x="11" y="22" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.7)" stroke="none">query</text>
</g>"""
write("orbit", svg(p, 11, defs, particle, sk, "ELECTRON · TERMINAL + RAG", "#a8e3ff"))

# ---- Code Editor — PHOTON: a gold-white wave packet ------------------------------
p = "pg"
defs = f"""<radialGradient id="{p}-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff4c2" stop-opacity="0.45"/><stop offset="1" stop-color="#3a2a05" stop-opacity="0"/></radialGradient>"""
d = wave(436, 318, 600, 236, 20, 5)
particle = f"""<ellipse cx="518" cy="277" rx="120" ry="64" transform="rotate(-27 518 277)" fill="url(#{p}-halo)"/>
{glow_line(d, "#ffe9a0", 2.2, f"{p}-blur")}
<circle cx="518" cy="277" r="4.5" fill="#fffbe8"/>"""
sk = """
<rect x="36" y="44" width="568" height="290" rx="8"/>
<line x1="36" y1="80" x2="604" y2="80" stroke="rgba(242,238,226,0.38)"/>
<rect x="48" y="52" width="70" height="22" rx="4"/><rect x="126" y="52" width="58" height="22" rx="4" stroke="rgba(242,238,226,0.38)"/><rect x="192" y="52" width="52" height="22" rx="4" stroke="rgba(242,238,226,0.38)"/>
<text x="60" y="68" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.85)" stroke="none">HTML</text>
<text x="138" y="68" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.5)" stroke="none">CSS</text>
<text x="202" y="68" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.5)" stroke="none">JS</text>
<line x1="320" y1="80" x2="320" y2="334" stroke="rgba(242,238,226,0.38)"/>
<g stroke="rgba(242,238,226,0.45)">
<line x1="58" y1="106" x2="66" y2="106"/><line x1="78" y1="106" x2="190" y2="106" stroke="#ffe9a0"/>
<line x1="58" y1="128" x2="66" y2="128"/><line x1="96" y1="128" x2="250" y2="128"/>
<line x1="58" y1="150" x2="66" y2="150"/><line x1="96" y1="150" x2="220" y2="150" stroke="#ffe9a0"/>
<line x1="58" y1="172" x2="66" y2="172"/><line x1="114" y1="172" x2="286" y2="172"/>
<line x1="58" y1="194" x2="66" y2="194"/><line x1="114" y1="194" x2="236" y2="194"/>
<line x1="58" y1="216" x2="66" y2="216"/><line x1="96" y1="216" x2="160" y2="216" stroke="#ffe9a0"/>
<line x1="58" y1="238" x2="66" y2="238"/><line x1="78" y1="238" x2="140" y2="238"/>
</g>
<rect x="348" y="104" width="228" height="34" rx="4"/>
<rect x="348" y="150" width="108" height="92" rx="4" stroke="rgba(242,238,226,0.45)"/>
<line x1="470" y1="160" x2="576" y2="160" stroke="rgba(242,238,226,0.45)"/><line x1="470" y1="180" x2="560" y2="180" stroke="rgba(242,238,226,0.45)"/><line x1="470" y1="200" x2="540" y2="200" stroke="rgba(242,238,226,0.45)"/>
<rect x="348" y="258" width="76" height="26" rx="13" stroke="#ffe9a0"/>"""
write("code-editor", svg(p, 12, defs, particle, sk, "PHOTON · LIVE EDITOR", "#ffe7a1"))

# ---- Employee Retention — QUARKS: a red-green-blue triplet, colour-neutral ------
p = "pq"
qx, qy = 470, 150
verts = [(qx + 70 * math.cos(a), qy + 70 * math.sin(a)) for a in (-math.pi / 2, math.pi / 6, 5 * math.pi / 6)]
cols = ["#ff6b6b", "#5dff9d", "#6b8bff"]
defs = f"""<radialGradient id="{p}-core" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.75"/><stop offset="0.4" stop-color="#e9e4ff" stop-opacity="0.25"/><stop offset="1" stop-color="#140b2a" stop-opacity="0"/></radialGradient>""" + "".join(
    f'<radialGradient id="{p}-q{i}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="{c}" stop-opacity="0.9"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
    for i, c in enumerate(cols))
springs = "".join(
    f'<path d="{curl(verts[i][0], verts[i][1], verts[(i + 1) % 3][0], verts[(i + 1) % 3][1], 5, 5)}" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>'
    for i in range(3))
particle = f"""<circle cx="{qx}" cy="{qy}" r="150" fill="url(#{p}-core)"/>{springs}
""" + "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="26" fill="url(#{p}-q{i})"/><circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#fff"/>' for i, (x, y) in enumerate(verts))
r = random.Random(5)
pts = []
for (cx, cy, n, col) in [(110, 150, 16, "#ff8f8f"), (190, 110, 12, "#7dffb4"), (200, 200, 14, "#8fa6ff")]:
    for _ in range(n):
        a, rr = r.uniform(0, math.tau), abs(r.gauss(0, 18))
        pts.append(f'<circle cx="{cx + math.cos(a) * rr:.1f}" cy="{cy + math.sin(a) * rr * 0.8:.1f}" r="2.6" fill="{col}" stroke="none"/>')
sk = f"""
<line x1="56" y1="250" x2="270" y2="250" stroke="rgba(242,238,226,0.38)"/><line x1="56" y1="60" x2="56" y2="250" stroke="rgba(242,238,226,0.38)"/>
{''.join(pts)}
<ellipse cx="110" cy="150" rx="40" ry="32" stroke-dasharray="4 5" stroke="rgba(255,143,143,0.6)"/>
<ellipse cx="190" cy="110" rx="34" ry="26" stroke-dasharray="4 5" stroke="rgba(125,255,180,0.55)"/>
<ellipse cx="200" cy="200" rx="38" ry="30" stroke-dasharray="4 5" stroke="rgba(143,166,255,0.6)"/>
<g transform="translate(320 230)">
  <line x1="0" y1="96" x2="270" y2="96" stroke="rgba(242,238,226,0.38)"/>
  <polyline points="0,70 30,60 60,74 90,48 120,56 150,34 180,42"/>
  <polyline points="180,42 210,28 240,34 270,16" stroke="#e9e4ff" stroke-dasharray="6 6"/>
</g>
<g transform="translate(64 276)" stroke="none">
  <rect x="0" y="0" width="150" height="7" rx="3.5" fill="rgba(242,238,226,0.7)"/>
  <rect x="0" y="16" width="112" height="7" rx="3.5" fill="rgba(242,238,226,0.45)"/>
  <rect x="0" y="32" width="80" height="7" rx="3.5" fill="rgba(242,238,226,0.3)"/>
</g>"""
write("employee-retention", svg(p, 13, defs, particle, sk, "QUARKS · CLUSTERS + FORECAST", "#e6e1ff"))

# ---- Facial Expression — GLUON: the curly line that binds -------------------------
p = "pl"
defs = f"""<linearGradient id="{p}-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5ca8"/><stop offset="1" stop-color="#ff9a5c"/></linearGradient>
<radialGradient id="{p}-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff7a8a" stop-opacity="0.35"/><stop offset="1" stop-color="#2a0814" stop-opacity="0"/></radialGradient>"""
gd = curl(392, 300, 612, 262, 9, 9)
particle = f"""<ellipse cx="500" cy="282" rx="150" ry="70" fill="url(#{p}-halo)"/>
<path d="{gd}" fill="none" stroke="url(#{p}-g)" stroke-width="8" opacity="0.5" filter="url(#{p}-blur)"/>
<path d="{gd}" fill="none" stroke="url(#{p}-g)" stroke-width="2.2"/>
<circle cx="392" cy="300" r="5" fill="#ffd0e6"/><circle cx="612" cy="262" r="5" fill="#ffe0cc"/>"""
face_cx, face_cy = 230, 178
landmarks = [(face_cx + 95 * math.cos(a), face_cy + 120 * math.sin(a)) for a in [i * math.tau / 18 for i in range(18)]]
inner = [(196, 150), (264, 150), (230, 186), (204, 224), (230, 232), (256, 224), (176, 140), (284, 140)]
allp = landmarks + inner
mesh = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="rgba(255,220,225,0.9)" stroke="none"/>' for (x, y) in allp)
tri = ""
for (x, y) in inner:
    for (nx, ny) in sorted(allp, key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2)[1:4]:
        tri += f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{nx:.1f}" y2="{ny:.1f}"/>'
sk = f"""
<ellipse cx="{face_cx}" cy="{face_cy}" rx="95" ry="120" stroke="rgba(242,238,226,0.45)"/>
<g stroke="rgba(255,170,200,0.35)" stroke-width="1.1">{tri}</g>
{mesh}
<rect x="170" y="128" width="54" height="36" rx="2" stroke="#ff9ac2" stroke-dasharray="5 4"/>
<rect x="238" y="128" width="54" height="36" rx="2" stroke="#ff9ac2" stroke-dasharray="5 4"/>
<rect x="190" y="208" width="82" height="38" rx="2" stroke="#ff9ac2" stroke-dasharray="5 4"/>
<g transform="translate(400 96)" stroke="none" font-family="ui-monospace, Menlo, monospace" font-size="13">
  <text x="0" y="10" fill="rgba(242,238,226,0.75)">happy</text><rect x="70" y="1" width="140" height="9" rx="4.5" fill="#ff9ac2"/>
  <text x="0" y="42" fill="rgba(242,238,226,0.5)">neutral</text><rect x="70" y="33" width="64" height="9" rx="4.5" fill="rgba(242,238,226,0.45)"/>
  <text x="0" y="74" fill="rgba(242,238,226,0.5)">surprise</text><rect x="70" y="65" width="34" height="9" rx="4.5" fill="rgba(242,238,226,0.3)"/>
  <text x="0" y="106" fill="rgba(242,238,226,0.5)">sad</text><rect x="70" y="97" width="18" height="9" rx="4.5" fill="rgba(242,238,226,0.22)"/>
</g>"""
write("facial-expression", svg(p, 14, defs, particle, sk, "GLUON · FACE LANDMARKS", "#ffa7c9"))

# ---- Hack the Outbreak — MUON: a track through detector layers -----------------
p = "pm"
cx, cy = 470, 190
layers = "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="rgba(183,139,255,0.22)" stroke-width="1.2" stroke-dasharray="2 5"/>' for r in (44, 76, 108, 140))
# the track: a gentle curve (a charged particle bending in the field)
track = f"M {cx} {cy} Q 560 150 628 40"
hits = ""
for r in (44, 76, 108, 140):
    # sample the quadratic for the point at radius r
    best = None
    for i in range(400):
        t = i / 400
        x = (1 - t) ** 2 * cx + 2 * (1 - t) * t * 560 + t * t * 628
        y = (1 - t) ** 2 * cy + 2 * (1 - t) * t * 150 + t * t * 40
        dr = abs(math.hypot(x - cx, y - cy) - r)
        if best is None or dr < best[0]:
            best = (dr, x, y)
    hits += f'<rect x="{best[1] - 4:.1f}" y="{best[2] - 4:.1f}" width="8" height="8" fill="#d9c4ff" transform="rotate(45 {best[1]:.1f} {best[2]:.1f})"/>'
defs = f"""<radialGradient id="{p}-v" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.4" stop-color="#b78bff" stop-opacity="0.5"/><stop offset="1" stop-color="#b78bff" stop-opacity="0"/></radialGradient>"""
particle = f"""{layers}
{glow_line(track, "#b78bff", 2.4, f"{p}-blur")}
{hits}
<circle cx="{cx}" cy="{cy}" r="18" fill="url(#{p}-v)"/>"""
sk = """
<rect x="96" y="118" width="150" height="110" rx="18"/>
<rect x="122" y="140" width="98" height="40" rx="5" stroke="rgba(242,238,226,0.5)"/>
<text x="134" y="166" font-family="ui-monospace, Menlo, monospace" font-size="15" fill="#d9c4ff" stroke="none">T 37.8°C</text>
<circle cx="136" cy="204" r="7"/><circle cx="206" cy="204" r="7"/>
<line x1="171" y1="118" x2="171" y2="92"/><circle cx="171" cy="86" r="6"/>
<circle cx="120" cy="244" r="16"/><circle cx="222" cy="244" r="16"/><circle cx="120" cy="244" r="4"/><circle cx="222" cy="244" r="4"/>
<path d="M246 150 l34 -20 l22 16"/><circle cx="302" cy="146" r="5"/>
<g transform="translate(340 250)">
  <rect x="0" y="0" width="14" height="52" rx="7"/><circle cx="7" cy="60" r="12"/><line x1="7" y1="14" x2="7" y2="56" stroke="#b78bff" stroke-width="4"/>
</g>
<g transform="translate(560 292)" stroke="rgba(217,196,255,0.75)">
  <circle cx="0" cy="0" r="6"/><path d="M14 -12 a18 18 0 0 1 0 24"/><path d="M24 -22 a32 32 0 0 1 0 44"/>
</g>"""
write("hack-the-outbreak", svg(p, 15, defs, particle, sk, "MUON · OUTBREAK ROBOT", "#cdb4ff"))

# ---- IoT Lab — NEUTRINO: three faint flavours, oscillating ------------------------
p = "pn"
defs = f"""<radialGradient id="{p}-src" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e9fff8" stop-opacity="0.8"/><stop offset="0.4" stop-color="#7dffd6" stop-opacity="0.25"/><stop offset="1" stop-color="#7dffd6" stop-opacity="0"/></radialGradient>"""
flav = [("#7dffd6", 0.0), ("#5fd1ff", 2.09), ("#b6ffe9", 4.19)]
particle = f'<circle cx="300" cy="128" r="40" fill="url(#{p}-src)"/>' + "".join(
    glow_line(wave(300, 128, 640, 150, 16, 3.5, envelope=False, phase=ph), c, 1.4, f"{p}-blur", 'opacity="0.75" stroke-dasharray="1 0"')
    for c, ph in flav)
pins = "".join(f'<line x1="{96 + i * 14}" y1="104" x2="{96 + i * 14}" y2="94"/>' for i in range(10))
pins += "".join(f'<line x1="{96 + i * 14}" y1="226" x2="{96 + i * 14}" y2="236"/>' for i in range(10))
sk = f"""
<rect x="80" y="104" width="160" height="122" rx="8"/>
<g stroke="rgba(242,238,226,0.45)">{pins}</g>
<rect x="132" y="140" width="52" height="40" rx="3" stroke="#7dffd6"/>
<circle cx="104" cy="200" r="6" stroke="rgba(242,238,226,0.5)"/>
<g transform="translate(400 262)">
  <circle cx="0" cy="0" r="14"/><circle cx="96" cy="-14" r="14"/><circle cx="64" cy="46" r="14"/>
  <line x1="14" y1="-3" x2="82" y2="-12" stroke="rgba(242,238,226,0.45)"/><line x1="10" y1="10" x2="52" y2="38" stroke="rgba(242,238,226,0.45)"/><line x1="90" y1="0" x2="70" y2="33" stroke="rgba(242,238,226,0.45)"/>
</g>
<path d="M500 58 a22 22 0 0 1 42 -6 a18 18 0 0 1 30 14 a16 16 0 0 1 -4 32 h-62 a20 20 0 0 1 -6 -40 z"/>
<text x="508" y="82" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.6)" stroke="none">IFTTT</text>
<text x="88" y="262" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.55)" stroke="none">BLE · LoRa · Wi-Fi</text>"""
write("iot-lab", svg(p, 16, defs, particle, sk, "NEUTRINO · DEVICE MESH", "#93ffdc"))

# ---- Supermarket List — HIGGS BOSON: the sombrero, and a two-photon decay ---------
p = "ph"
# the potential V(φ) = λ(φ² − v²)²: a hat with a ring-shaped trough
def hat(x):
    u = (x - 520) / 62
    return 150 - 46 * (1 - (u * u - 1) ** 2 / 1.0) + 0 * u
hat_pts = " L ".join(f"{x:.1f} {min(214, max(60, 150 + 26 * ((x - 520) / 64) ** 4 - 52 * ((x - 520) / 64) ** 2)):.1f}" for x in range(430, 611, 3))
defs = f"""<radialGradient id="{p}-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.4"/><stop offset="1" stop-color="#2a1a03" stop-opacity="0"/></radialGradient>"""
ball_x = 520 + 64
ball_y = 150 + 26 - 52
g1 = wave(520, 96, 458, 34, 4.5, 4, envelope=False)
g2 = wave(520, 96, 590, 40, 4.5, 4, envelope=False)
particle = f"""<ellipse cx="520" cy="130" rx="130" ry="90" fill="url(#{p}-halo)"/>
{glow_line("M " + hat_pts, "#ffb347", 2.2, f"{p}-blur")}
<circle cx="{ball_x}" cy="{ball_y - 7}" r="7" fill="#ffe2ad"/>
<circle cx="520" cy="96" r="4.5" fill="#fff3da"/>
{glow_line(g1, "#ffe9a0", 1.4, f"{p}-blur")}{glow_line(g2, "#ffe9a0", 1.4, f"{p}-blur")}"""
rows = ""
for i, (done, w) in enumerate([(True, 150), (True, 120), (False, 170), (False, 104)]):
    y = 132 + i * 40
    box = '<rect x="0" y="-9" width="18" height="18" rx="4"/>' + ('<path d="M4 0 l4 4 8 -9" stroke="#ffb347"/>' if done else "")
    col = "rgba(242,238,226,0.35)" if done else "rgba(242,238,226,0.8)"
    rows += f'<g transform="translate(96 {y})">{box}<line x1="34" y1="0" x2="{34 + w}" y2="0" stroke="{col}"/></g>'
sk = f"""
<rect x="70" y="56" width="330" height="282" rx="10"/>
<line x1="70" y1="88" x2="400" y2="88" stroke="rgba(242,238,226,0.38)"/>
<circle cx="88" cy="72" r="4"/><circle cx="102" cy="72" r="4"/><circle cx="116" cy="72" r="4"/>
<text x="150" y="77" font-family="ui-monospace, Menlo, monospace" font-size="12" fill="rgba(242,238,226,0.5)" stroke="none">File   Edit   List</text>
{rows}
<rect x="96" y="290" width="236" height="30" rx="6" stroke="rgba(242,238,226,0.45)"/>
<text x="110" y="310" font-family="ui-monospace, Menlo, monospace" font-size="13" fill="rgba(242,238,226,0.55)" stroke="none">+ add item</text>
<rect x="344" y="290" width="36" height="30" rx="6" stroke="#ffb347"/><path d="M356 305 h12 M362 299 v12" stroke="#ffb347"/>
<rect x="428" y="222" width="150" height="96" rx="8" stroke="rgba(242,238,226,0.45)"/>
<line x1="428" y1="244" x2="578" y2="244" stroke="rgba(242,238,226,0.3)"/>
<text x="444" y="238" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="rgba(242,238,226,0.5)" stroke="none">new window</text>"""
write("supermarket-list", svg(p, 17, defs, particle, sk, "HIGGS BOSON · DESKTOP LIST", "#ffc977"))
