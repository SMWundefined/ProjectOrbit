"""Project previews: one subatomic particle per project, drawn simply —
the particle's own character and glow, one light hint of the project in
particles and waves only (no boxes), and a shared Heisenberg motif: a faint
probability bell under each particle, its position smeared into a cloud.
640x400 SVGs, shown in the hover preview beside the cursor.

The particle lives in <g class="pv-glow">; the page brings it in dim and
lets it bloom. Ids are prefixed per file (all SVGs share one document).

Run: python3 scripts/make_previews.py  (writes src/assets/previews/*.svg)"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "previews"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 640, 400
INK = "rgba(242,238,226,0.7)"
MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
CX, CY = 320, 172  # where each particle sits


def dust(seed, n=34):
    r = random.Random(seed)
    return "".join(
        f'<circle cx="{r.uniform(10, W - 10):.0f}" cy="{r.uniform(10, H - 10):.0f}" r="{r.choice([0.7, 0.9, 1.1])}" fill="#fff" opacity="{r.uniform(0.12, 0.4):.2f}"/>'
        for _ in range(n))


def uncertainty(p, color, seed, cx=CX, cy=CY, spread=58):
    """Heisenberg: a probability bell beneath, a gaussian smear of positions"""
    r = random.Random(seed)
    bell = " L ".join(
        f"{cx + x:.0f} {300 - 62 * math.exp(-(x / spread) ** 2 / 2):.1f}" for x in range(-190, 191, 6))
    smear = "".join(
        f'<circle cx="{cx + r.gauss(0, spread * 0.55):.0f}" cy="{cy + r.gauss(0, spread * 0.32):.0f}" r="{r.uniform(0.8, 1.6):.1f}" fill="{color}" opacity="{r.uniform(0.25, 0.7):.2f}"/>'
        for _ in range(26))
    bell_svg = (f'<path d="M {bell}" fill="none" stroke="{color}" stroke-width="1.3" opacity="0.38"/>'
                f'<line x1="{cx - 200}" y1="300" x2="{cx + 200}" y2="300" stroke="rgba(242,238,226,0.16)" stroke-width="1"/>'
                f'<line x1="{cx}" y1="238" x2="{cx}" y2="300" stroke="{color}" stroke-width="1" stroke-dasharray="2 4" opacity="0.45"/>')
    return bell_svg, smear


def wave(x0, y0, x1, y1, amp, cycles, envelope=True, steps=90, phase=0.0):
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    pts = []
    for i in range(steps + 1):
        t = i / steps
        a = amp * (math.exp(-((t - 0.5) / 0.22) ** 2) if envelope else 1)
        o = a * math.sin(t * cycles * math.tau + phase)
        pts.append(f"{x0 + dx * t + nx * o:.1f} {y0 + dy * t + ny * o:.1f}")
    return "M " + " L ".join(pts)


def curl_along(points, loops, r):
    """a gluon: loops riding a polyline path"""
    seg = []
    for i in range(len(points) - 1):
        seg.append((points[i], points[i + 1], math.dist(points[i], points[i + 1])))
    total = sum(s[2] for s in seg)
    out = []
    steps = loops * 20
    for k in range(steps + 1):
        t = k / steps
        d = t * total
        for (a, b, l) in seg:
            if d <= l or (a, b, l) == seg[-1]:
                u = min(1, d / l)
                x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
                ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l
                break
            d -= l
        ang = t * loops * math.tau
        out.append(f"{x + ux * r * math.cos(ang) - uy * r * math.sin(ang):.1f} {y + uy * r * math.cos(ang) + ux * r * math.sin(ang):.1f}")
    return "M " + " L ".join(out)


def glow(d, color, width, p, opacity=1.0):
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width * 4}" stroke-linecap="round" opacity="{0.5 * opacity:.2f}" filter="url(#{p}-blur)"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" opacity="{opacity}"/>')


def svg(p, seed, accent, particle, hint, caption, extra_defs=""):
    bell, smear = uncertainty(p, accent, seed + 100)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">
<defs>{extra_defs}
<radialGradient id="{p}-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="{accent}" stop-opacity="0.32"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>
<filter id="{p}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="#04060a"/>
{dust(seed)}
<g>{bell}</g>
<g fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round">{hint}</g>
<g class="pv-glow"><ellipse cx="{CX}" cy="{CY}" rx="190" ry="120" fill="url(#{p}-halo)"/>{smear}{particle}</g>
<text x="32" y="362" font-family="{MONO}" font-size="24" letter-spacing="5" fill="{accent}">{caption}</text>
</svg>
"""


def write(name, text):
    (OUT / f"{name}.svg").write_text(text)
    print(f"{name}.svg  {len(text.encode())} B")


def core(color, r=5, p="", x=CX, y=CY):
    return f'<circle cx="{x}" cy="{y}" r="{r * 2.2}" fill="{color}" opacity="0.5" filter="url(#{p}-blur)"/><circle cx="{x}" cy="{y}" r="{r}" fill="#fff"/>'


# ---- ProjectOrbit — ELECTRON: orbitals around a bright core; satellites in orbit
p, c = "pe", "#9fdcff"
particle = (
    f'<g fill="none" stroke="{c}" stroke-width="1.6">'
    f'<ellipse cx="{CX}" cy="{CY}" rx="104" ry="32" transform="rotate(-22 {CX} {CY})"/>'
    f'<ellipse cx="{CX}" cy="{CY}" rx="104" ry="32" transform="rotate(38 {CX} {CY})"/></g>'
    + core("#e8f9ff", 6, p)
    + f'<circle cx="{CX + 96:.0f}" cy="{CY - 39:.0f}" r="4" fill="{c}"/><circle cx="{CX - 80:.0f}" cy="{CY - 64:.0f}" r="4" fill="{c}"/>')
hint = f'<circle cx="{CX}" cy="{CY}" r="150" stroke="rgba(242,238,226,0.22)" stroke-dasharray="2 7"/>'
write("orbit", svg(p, 11, c, particle, hint, "ELECTRON · ORBIT"))

# ---- Code Editor — PHOTON: a wave packet; the code it carries as </>
p, c = "pg", "#ffe39a"
particle = glow(wave(140, CY, 500, CY, 46, 6), c, 2.2, p) + core("#fffbe8", 4.5, p)
hint = (f'<text x="{CX}" y="96" text-anchor="middle" font-family="{MONO}" font-size="30" fill="rgba(242,238,226,0.55)" stroke="none">&lt;/&gt;</text>')
write("code-editor", svg(p, 12, c, particle, hint, "PHOTON · LIVE CODE"))

# ---- Employee Retention — QUARKS: a bound triplet; data clustering around it
p = "pq"
cols = ["#ff7a7a", "#6dffaa", "#7a95ff"]
verts = [(CX + 58 * math.cos(a), CY + 58 * math.sin(a)) for a in (-math.pi / 2, math.pi / 6, 5 * math.pi / 6)]
particle = "".join(
    f'<line x1="{verts[i][0]:.0f}" y1="{verts[i][1]:.0f}" x2="{verts[(i + 1) % 3][0]:.0f}" y2="{verts[(i + 1) % 3][1]:.0f}" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" stroke-dasharray="3 4"/>'
    for i in range(3))
for (x, y), col in zip(verts, cols):
    particle += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="16" fill="{col}" opacity="0.45" filter="url(#{p}-blur)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="{col}"/>'
r = random.Random(5)
hint = ""
for (cx, cy, col) in [(150, 110, cols[0]), (500, 100, cols[1]), (510, 230, cols[2])]:
    for _ in range(9):
        hint += f'<circle cx="{cx + r.gauss(0, 14):.0f}" cy="{cy + r.gauss(0, 10):.0f}" r="2.2" fill="{col}" stroke="none" opacity="0.65"/>'
write("employee-retention", svg(p, 13, "#e6e1ff", particle, hint, "QUARKS · CLUSTERS"))

# ---- Facial Expression — GLUON: the curly line binding a face's landmarks
p, c = "pl", "#ff8fb8"
face = [(CX + 86 * math.cos(a), CY + 104 * math.sin(a)) for a in [i * math.tau / 16 for i in range(16)]]
eyes = [(CX - 32, CY - 26), (CX + 32, CY - 26)]
hint = "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="2.6" fill="rgba(255,225,235,0.85)" stroke="none"/>' for x, y in face + eyes)
smile = [(CX - 46, CY + 34), (CX - 16, CY + 54), (CX + 16, CY + 54), (CX + 46, CY + 34)]
particle = glow(curl_along(smile, 9, 7), c, 2, p) + "".join(
    f'<circle cx="{x}" cy="{y}" r="4.5" fill="#ffe0ec"/>' for (x, y) in (smile[0], smile[-1]))
write("facial-expression", svg(p, 14, c, particle, hint, "GLUON · EXPRESSION"))

# ---- Hack the Outbreak — MUON: a track through detector layers; a vital-sign pulse
p, c = "pm", "#c0a0ff"
layers = "".join(f'<circle cx="{CX}" cy="{CY}" r="{r}" stroke="rgba(192,160,255,0.28)" stroke-width="1.2" stroke-dasharray="2 6"/>' for r in (40, 72, 104))
track = f"M {CX - 150} {CY + 96} Q {CX - 10} {CY + 10} {CX + 170} {CY - 110}"
particle = glow(track, c, 2.4, p)
for t in (0.32, 0.47, 0.62, 0.77):
    x = (1 - t) ** 2 * (CX - 150) + 2 * (1 - t) * t * (CX - 10) + t * t * (CX + 170)
    y = (1 - t) ** 2 * (CY + 96) + 2 * (1 - t) * t * (CY + 10) + t * t * (CY - 110)
    particle += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4.5" fill="#e4d6ff"/>'
pulse = f"M 60 {CY + 4} L 120 {CY + 4} L 134 {CY - 30} L 148 {CY + 34} L 162 {CY + 4} L 200 {CY + 4}"
hint = layers + f'<path d="{pulse}" stroke="rgba(242,238,226,0.55)"/>'
write("hack-the-outbreak", svg(p, 15, c, particle, hint, "MUON · OUTBREAK"))

# ---- IoT Lab — NEUTRINO: three flavours oscillating, passing through devices
p, c = "pn", "#86ffd8"
flav = [("#86ffd8", 0.0), ("#66d4ff", 2.09), ("#c6fff0", 4.19)]
particle = "".join(glow(wave(70, CY, 570, CY, 24, 3, envelope=False, phase=ph), col, 1.4, p, 0.85) for col, ph in flav)
hint = "".join(f'<circle cx="{x}" cy="{CY}" r="11" stroke="rgba(242,238,226,0.6)"/><circle cx="{x}" cy="{CY}" r="2.5" fill="rgba(242,238,226,0.8)" stroke="none"/>' for x in (180, 320, 460))
write("iot-lab", svg(p, 16, c, particle, hint, "NEUTRINO · DEVICE MESH"))

# ---- Supermarket List — HIGGS: the sombrero potential; the list's items as particles
p, c = "ph", "#ffbe5c"
hat = " L ".join(f"{x:.0f} {CY + 34 + 24 * ((x - CX) / 70) ** 4 - 48 * ((x - CX) / 70) ** 2:.1f}" for x in range(CX - 104, CX + 105, 4))
particle = glow("M " + hat, c, 2.2, p) + f'<circle cx="{CX + 70}" cy="{CY + 34 + 24 - 48 - 8}" r="8" fill="#ffe2ad"/>'
particle += glow(wave(CX, CY - 40, CX - 70, CY - 120, 4.5, 4, envelope=False), "#ffe9a0", 1.4, p) + glow(wave(CX, CY - 40, CX + 70, CY - 120, 4.5, 4, envelope=False), "#ffe9a0", 1.4, p)
particle += core("#fff3da", 4.5, p, CX, CY - 40)
hint = "".join(f'<circle cx="96" cy="{y}" r="4" fill="rgba(242,238,226,0.7)" stroke="none"/><line x1="112" y1="{y}" x2="{150 + w}" y2="{y}" stroke="rgba(242,238,226,0.35)"/>' for y, w in ((120, 40), (150, 22), (180, 34)))
write("supermarket-list", svg(p, 17, c, particle, hint, "HIGGS · DESKTOP LIST"))
