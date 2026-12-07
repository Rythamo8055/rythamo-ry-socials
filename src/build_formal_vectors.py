import math
import os
import numpy as np


def sample_cubic_chain(segs, n_per_seg=120):
    pts = []
    for si, (p0, p1, p2, p3) in enumerate(segs):
        p0, p1, p2, p3 = map(lambda v: np.array(v, float), (p0, p1, p2, p3))
        ts = np.linspace(0.0, 1.0, n_per_seg)
        for j, t in enumerate(ts):
            if si > 0 and j == 0:
                continue
            mt = 1.0 - t
            pt = (mt**3) * p0 + 3 * (mt**2) * t * p1 + 3 * mt * (t**2) * p2 + (t**3) * p3
            u = (si + t) / len(segs)
            pts.append((float(pt[0]), float(pt[1]), float(u)))
    return pts


def build_ribbon_svg_path(segs, width_fn, start_cap='round', end_cap='round', n_per_seg=120):
    """Build a watertight SVG polygon path representing a variable-width stroke."""
    raw = sample_cubic_chain(segs, n_per_seg=n_per_seg)
    xs = np.array([p[0] for p in raw])
    ys = np.array([p[1] for p in raw])
    us = np.array([p[2] for p in raw])

    # Smooth finite-difference tangents
    tx = np.gradient(xs)
    ty = np.gradient(ys)
    lens = np.hypot(tx, ty)
    lens = np.maximum(lens, 1e-6)
    tx /= lens
    ty /= lens
    nx = -ty
    ny = tx

    rs = np.array([width_fn(u) * 0.5 for u in us])

    left_pts = list(zip(xs + nx * rs, ys + ny * rs))
    right_pts = list(zip(xs - nx * rs, ys - ny * rs))

    def cap_arc(cx, cy, tx0, ty0, r, style):
        if style == 'chisel':
            # Subtle 2.5px chamfered architectural cap perpendicular to stroke direction
            c_pts = []
            ang0 = math.atan2(ty0, tx0)
            for k in range(1, 8):
                a = math.pi * k / 8.0
                # Superellipse exponent p=3.6 gives flat crisp architectural chisel with smooth corners
                ca = math.cos(a)
                sa = math.sin(a)
                lx = math.copysign(abs(sa) ** 0.55, sa) * r * 0.72
                ly = math.copysign(abs(ca) ** 0.55, ca) * r
                # Rotated into tangent frame: along (tx0, ty0) and normal (-ty0, tx0)
                px = cx + lx * tx0 + ly * (-ty0)
                py = cy + lx * ty0 + ly * tx0
                c_pts.append((px, py))
            return c_pts
        # Smooth semicircular cap
        c_pts = []
        ang0 = math.atan2(ny_from_t(tx0, ty0)[1], ny_from_t(tx0, ty0)[0])
        for k in range(1, 12):
            a = -math.pi * 0.5 + math.pi * k / 12.0
            # Sweep around outward normal from left rail to right rail
            px = cx + (math.cos(a) * tx0 - math.sin(a) * (-ty0)) * r
            py = cy + (math.cos(a) * ty0 - math.sin(a) * tx0) * r
            c_pts.append((px, py))
        return c_pts

    # Direct clean trigonometric cap in tangent/normal basis:
    # From normal (+N) outward (+T) back to (-N)
    def make_cap(cx, cy, t_out_x, t_out_y, n_x, n_y, r, style, forward=True):
        # forward=True sweeps +N -> +T_out -> -N
        out = []
        steps = 12 if style == 'round' else 8
        for k in range(1, steps):
            theta = (math.pi * k) / steps
            if style == 'chisel':
                sn = math.sin(theta)
                cn = math.cos(theta)
                c_t = (abs(sn) ** 0.52) * 0.65 * r
                c_n = math.copysign(abs(cn) ** 0.52, cn) * r
            else:
                c_t = math.sin(theta) * r
                c_n = math.cos(theta) * r
            if not forward:
                c_n = -c_n
            out.append((cx + t_out_x * c_t + n_x * c_n, cy + t_out_y * c_t + n_y * c_n))
        return out

    end_c = make_cap(xs[-1], ys[-1], tx[-1], ty[-1], nx[-1], ny[-1], rs[-1], end_cap, forward=True)
    start_c = make_cap(xs[0], ys[0], -tx[0], -ty[0], nx[0], ny[0], rs[0], start_cap, forward=False)

    # Decimate slightly to keep clean compact SVG while remaining sub-pixel smooth (<0.6px step)
    ring = left_pts[::2] + end_c + right_pts[::-2] + start_c
    parts = [f"M {ring[0][0]:.2f} {ring[0][1]:.2f}"]
    for x, y in ring[1:]:
        parts.append(f"L {x:.2f} {y:.2f}")
    parts.append("Z")
    return " ".join(parts)


def ny_from_t(tx0, ty0):
    return (-ty0, tx0)


# Exact anchored geometry fitted directly onto grid_03_r1_3 & grid_04_r2_1 (centered cleanly around 0,0)
def specs_03():
    dx, dy = -12.0, -4.0
    stem = [((-32+dx, -150+dy), (-32+dx, -84+dy), (-32+dx, -16+dy), (-32+dx, 46+dy))]
    # Dead-flat architectural top overhang + clean G2 smooth elliptical R bowl
    crown_bowl = [
        ((-120+dx, -150+dy), (-58+dx, -150+dy), (0+dx, -150+dy), (54+dx, -150+dy)),
        ((54+dx, -150+dy), (104+dx, -150+dy), (110+dx, -104+dy), (94+dx, -78+dy)),
        ((94+dx, -78+dy), (74+dx, -50+dy), (20+dx, -38+dy), (-30+dx, -34+dy)),
    ]
    leg = [
        ((-30+dx, -34+dy), (18+dx, -32+dy), (62+dx, -18+dy), (76+dx, 18+dy)),
        ((76+dx, 18+dy), (86+dx, 44+dy), (96+dx, 68+dy), (104+dx, 86+dy)),
    ]
    yslash = [
        ((150+dx, -60+dy), (132+dx, -8+dy), (104+dx, 74+dy), (76+dx, 166+dy)),
    ]
    return stem, crown_bowl, leg, yslash


def specs_04(variant='balanced'):
    dx, dy = -2.0, -2.0
    # Slight wider eyelet separation in open/atelier variants
    eye_bot = -14.0 if variant == 'open' else -18.0
    eye_top = -46.0 if variant == 'open' else -44.0
    y_upper_rx = 92.0 if variant == 'open' else 88.0
    y_upper_lx = 62.0 if variant == 'open' else 66.0

    stem = [((-46+dx, -108+dy), (-46+dx, -60+dy), (-46+dx, -12+dy), (-45+dx, 36+dy))]
    crown_eyelet = [
        ((-78+dx, -86+dy), (-94+dx, -68+dy), (-124+dx, -80+dy), (-122+dx, -112+dy)),
        ((-122+dx, -112+dy), (-120+dx, -158+dy), (-50+dx, -174+dy), (18+dx, -168+dy)),
        ((18+dx, -168+dy), (58+dx, -164+dy), (62+dx, -98+dy), (44+dx, -66+dy)),
        ((44+dx, -66+dy), (22+dx, -32+dy), (-32+dx, eye_bot+dy), (-78+dx, eye_bot+dy)),
        ((-78+dx, eye_bot+dy), (-102+dx, eye_bot+dy), (-102+dx, eye_top+dy), (-64+dx, eye_top+dy)),
        ((-64+dx, eye_top+dy), (-34+dx, eye_top+dy), (-18+dx, -22+dy), (-6+dx, 2+dy)),
    ]
    valley_y = [
        ((-6+dx, 2+dy), (6+dx, 26+dy), (28+dx, 42+dy), (58+dx, 34+dy)),
        ((58+dx, 34+dy), (80+dx, 28+dy), (y_upper_rx+dx+4, -20+dy), (y_upper_rx+dx, -48+dy)),
        ((y_upper_rx+dx, -48+dy), (y_upper_rx+dx-2, -68+dy), (y_upper_lx+dx+4, -68+dy), (y_upper_lx+dx, -44+dy)),
        ((y_upper_lx+dx, -44+dy), (y_upper_lx+dx-2, -12+dy), (80+dx, 18+dy), (54+dx, 114+dy)),
        ((54+dx, 114+dy), (36+dx, 178+dy), (6+dx, 186+dy), (0+dx, 152+dy)),
        ((0+dx, 152+dy), (-4+dx, 118+dy), (28+dx, 56+dy), (124+dx, -36+dy)),
    ]
    return stem, crown_eyelet, valley_y


def build_all():
    out_dir = '/home/rythamo/.gemini/antigravity/scratch/m3-socials-kit/assets/formal_svgs'
    os.makedirs(out_dir, exist_ok=True)

    s03 = specs_03()
    s04_bal = specs_04('balanced')
    s04_open = specs_04('open')

    configs = {
        '03A_monoline': {
            'scale': 1.0,
            'strokes': [
                (s03[0], lambda u: 18.5, 'round', 'round'),
                (s03[1], lambda u: 18.0 - 2.0 * max(0.0, (u - 0.85) / 0.15), 'round', 'round'),
                (s03[2], lambda u: 17.5 - 2.5 * max(0.0, (u - 0.75) / 0.25), 'round', 'round'),
                (s03[3], lambda u: 18.5 - 1.5 * u, 'round', 'round'),
            ],
        },
        '03B_editorial': {
            'scale': 1.0,
            'strokes': [
                (s03[0], lambda u: 22.0, 'chisel', 'chisel'),
                (s03[1], lambda u: 15.0 + 4.0 * math.sin(min(1.0, max(0.0, (u - 0.25) / 0.5)) * math.pi), 'chisel', 'round'),
                (s03[2], lambda u: 15.5 + 3.0 * math.sin(u * math.pi), 'round', 'round'),
                (s03[3], lambda u: 22.0 - 6.0 * (u ** 1.3), 'chisel', 'chisel'),
            ],
        },
        '03C_chisel_bold': {
            'scale': 1.0,
            'strokes': [
                (s03[0], lambda u: 24.0, 'chisel', 'chisel'),
                (s03[1], lambda u: 21.0 + 2.0 * math.sin(u * math.pi) - 3.0 * max(0.0, (u - 0.88) / 0.12), 'chisel', 'round'),
                (s03[2], lambda u: 21.5 - 3.5 * max(0.0, (u - 0.78) / 0.22), 'round', 'round'),
                (s03[3], lambda u: 24.5 - 3.0 * u, 'chisel', 'chisel'),
            ],
        },
        '04A_monoline': {
            'scale': 0.96,
            'strokes': [
                (s04_bal[0], lambda u: 16.5, 'round', 'round'),
                (s04_bal[1], lambda u: 16.2, 'round', 'round'),
                (s04_bal[2], lambda u: 16.2 - 3.0 * max(0.0, (u - 0.88) / 0.12), 'round', 'round'),
            ],
        },
        '04B_atelier': {
            'scale': 0.96,
            'strokes': [
                # Thick sculpted upright stem, variable copperplate crown & eyelets, rich downstroke / delicate hairline exit!
                (s04_open[0], lambda u: 19.5 - 1.5 * abs(u - 0.5), 'round', 'round'),
                (s04_open[1], lambda u: (
                    13.0 + 4.5 * math.sin(min(1.0, u / 0.35) * math.pi * 0.5) if u < 0.35 else
                    (17.5 + 2.5 * math.sin(((u - 0.35) / 0.25) * math.pi) if u < 0.60 else 13.5)
                ), 'round', 'round'),
                (s04_open[2], lambda u: (
                    13.5 if u < 0.38 else
                    (13.5 + 7.5 * math.sin(((u - 0.38) / 0.34) * math.pi) if u < 0.72 else
                     14.5 - 6.0 * ((u - 0.72) / 0.28))
                ), 'round', 'round'),
            ],
        },
        '04C_emblem': {
            'scale': 0.94,
            'strokes': [
                (s04_open[0], lambda u: 18.5, 'round', 'round'),
                (s04_open[1], lambda u: 17.0, 'round', 'round'),
                (s04_open[2], lambda u: 17.5 - 3.5 * max(0.0, (u - 0.86) / 0.14), 'round', 'round'),
            ],
        },
    }

    manifest = {}
    for key, cfg in configs.items():
        sc = cfg['scale']
        paths = []
        for segs, wfn, scap, ecap in cfg['strokes']:
            # Apply uniform optical scale into [-200..200] viewport centered at (220, 220)
            scaled = [
                tuple((p[0]*sc + 220.0, p[1]*sc + 220.0) for p in seg)
                for seg in segs
            ]
            paths.append(build_ribbon_svg_path(scaled, lambda u, fn=wfn: fn(u) * sc, start_cap=scap, end_cap=ecap))
        svg_doc = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" width="440" height="440">\n'
            + "\n".join(f'  <path d="{d}" fill="#090B15"/>' for d in paths)
            + "\n</svg>\n"
        )
        svg_path = os.path.join(out_dir, f'{key}.svg')
        with open(svg_path, 'w') as f:
            f.write(svg_doc)
        manifest[key] = paths
        print(f'Built {key}.svg ({len(paths)} paths)')

    import json
    with open(os.path.join(out_dir, 'paths.json'), 'w') as f:
        json.dump(manifest, f)
    print('Wrote paths.json cleanly!')


if __name__ == '__main__':
    build_all()
