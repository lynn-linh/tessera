# Generates the Tessera mark: a roughly round mosaic of hand-cut terracotta tiles
# that fit together, a centre stone ringed by six pieces, with soft wobbly edges.
# Run: python3 scripts/favicon.py > public/favicon.svg
import math

CX, CY = 32.0, 32.0
STROKE = 3.0      # same-colour stroke with round joins rounds every corner
GAP = 2.0 + STROKE  # geometric gap; the stroke eats STROKE of it, leaving ~2 of grout
TAU = 2 * math.pi

def r_out(t):   # outer edge: almost a circle, gently lumpy
    return 27.6 + 0.45 * math.sin(3 * t + 0.6) + 0.35 * math.sin(5 * t + 2.1)
def r_core(t):  # centre stone: an off-round pebble, nudged up and right
    return 10.8 + 0.9 * math.sin(2 * t + 1.1) + 0.5 * math.sin(3 * t - 0.4) + 0.8 * math.cos(t + 0.9)

def swirl(r, k):  # cuts bend a little as they run outward, like hand-nipped tile
    return k * (r - 10) / 18

CUTS = [(-1.62, 0.10), (-0.55, -0.12), (0.42, 0.14), (1.55, -0.08), (2.55, 0.12), (3.62, -0.10)]  # (angle, bend)
COLS = ['#E2AD52', '#D6835F'] * 3  # gold and clay around a light-gold centre
CORE = '#F2D59A'

def pt(r, t): return (CX + r * math.cos(t), CY + r * math.sin(t))

def piece(i):
    (a, ka), (b, kb) = CUTS[i], CUTS[(i + 1) % len(CUTS)]
    if b <= a: b += TAU
    pts = []
    ro_a = r_out(a); ro_b = r_out(b)
    t0 = a + swirl(ro_a, ka) + GAP / 2 / ro_a
    t1 = b + swirl(ro_b, kb) - GAP / 2 / ro_b
    n = 40
    for s in range(n + 1):  # outer arc
        t = t0 + (t1 - t0) * s / n
        pts.append(pt(r_out(t) - STROKE / 2, t))
    for s in range(1, 10):  # cut b, inward
        r = ro_b - (ro_b - r_core(b)) * s / 10
        pts.append(pt(r, b + swirl(r, kb) - GAP / 2 / r))
    rc_b, rc_a = r_core(b), r_core(a)
    u1 = b + swirl(rc_b, kb) - GAP / 2 / rc_b
    u0 = a + swirl(rc_a, ka) + GAP / 2 / rc_a
    for s in range(n + 1):  # inner arc, back along the centre stone
        t = u1 + (u0 - u1) * s / n
        pts.append(pt(r_core(t) + GAP / 2, t))
    for s in range(1, 10):  # cut a, outward
        r = rc_a + (ro_a - rc_a) * s / 10
        pts.append(pt(r, a + swirl(r, ka) + GAP / 2 / r))
    return pts

def core():
    return [pt(r_core(t) - GAP / 2, t) for t in (TAU * s / 90 for s in range(90))]

def d(pts): return 'M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + ' Z'

paths = [f'    <path d="{d(piece(i))}" fill="{c}" stroke="{c}"/>' for i, c in enumerate(COLS)]
paths.append(f'    <path d="{d(core())}" fill="{CORE}" stroke="{CORE}"/>')
print(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- A mosaic disc: a centre stone ringed by six hand-cut terracotta tiles. -->
  <g stroke-width="{STROKE}" stroke-linejoin="round" stroke-linecap="round">
''' + '\n'.join(paths) + '''
  </g>
</svg>''')
