import json
import math
import os
import sys

# Reuse watertight variable-width SVG builder from build_formal_vectors.py
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_formal_vectors import build_ribbon_svg_path


def specs_04_bold(eye_pad=0.0, y_pad=0.0):
    """Exact 04B_atelier Bezier spine with tuned counter opening for thick bold strokes."""
    dx, dy = -2.0, -4.0
    # Widen horizontal left eyelet & upper y loop proportionally so heavy ink never pinches counters
    eye_bot = -14.0 + eye_pad * 0.55
    eye_top = -48.0 - eye_pad * 0.55
    eye_left = -104.0 - eye_pad * 0.45

    y_rx = 94.0 + y_pad * 0.50
    y_lx = 60.0 - y_pad * 0.50

    stem = [((-46 + dx, -108 + dy), (-46 + dx, -60 + dy), (-46 + dx, -12 + dy), (-45 + dx, 36 + dy))]

    crown_eyelet = [
        ((-78 + dx, -86 + dy), (-94 + dx, -68 + dy), (-126 + dx, -80 + dy), (-124 + dx, -112 + dy)),
        ((-124 + dx, -112 + dy), (-122 + dx, -158 + dy), (-50 + dx, -176 + dy), (18 + dx, -170 + dy)),
        ((18 + dx, -170 + dy), (58 + dx, -166 + dy), (62 + dx, -98 + dy), (44 + dx, -66 + dy)),
        ((44 + dx, -66 + dy), (22 + dx, -32 + dy), (-32 + dx, eye_bot + dy), (-80 + dx, eye_bot + dy)),
        ((-80 + dx, eye_bot + dy), (eye_left + dx, eye_bot + dy), (eye_left + dx, eye_top + dy), (-64 + dx, eye_top + dy)),
        ((-64 + dx, eye_top + dy), (-34 + dx, eye_top + dy), (-18 + dx, -22 + dy), (-6 + dx, 2 + dy)),
    ]

    # Slightly fuller lower teardrop interior width cleanly balanced against bold stroke
    valley_y = [
        ((-6 + dx, 2 + dy), (6 + dx, 26 + dy), (26 + dx, 42 + dy), (56 + dx, 34 + dy)),
        ((56 + dx, 34 + dy), (78 + dx, 28 + dy), (y_rx + dx + 4, -20 + dy), (y_rx + dx, -48 + dy)),
        ((y_rx + dx, -48 + dy), (y_rx + dx - 2, -68 + dy), (y_lx + dx + 4, -68 + dy), (y_lx + dx, -44 + dy)),
        ((y_lx + dx, -44 + dy), (y_lx + dx - 2, -12 + dy), (80 + dx, 18 + dy), (56 + dx, 114 + dy)),
        ((56 + dx, 114 + dy), (36 + dx, 178 + dy), (4 + dx, 186 + dy), (-2 + dx, 152 + dy)),
        ((-2 + dx, 152 + dy), (-6 + dx, 118 + dy), (28 + dx, 56 + dy), (126 + dx, -36 + dy)),
    ]
    return stem, crown_eyelet, valley_y


def make_contrast_widths(w_stem, w_thin, w_swell, w_tail_end):
    w_s = lambda u: w_stem - 1.5 * abs(u - 0.5)
    w_c = lambda u: (
        w_thin + (w_swell - w_thin) * 0.72 * math.sin(min(1.0, u / 0.36) * math.pi * 0.5)
        if u < 0.36 else (
            w_thin + (w_swell - w_thin) * (0.72 + 0.28 * math.sin(((u - 0.36) / 0.24) * math.pi))
            if u < 0.60 else w_thin
        )
    )
    w_y = lambda u: (
        w_thin if u < 0.36 else (
            w_thin + (w_swell + 2.0 - w_thin) * math.sin(((u - 0.36) / 0.36) * math.pi)
            if u < 0.72 else
            w_thin + 2.0 - (w_thin + 2.0 - w_tail_end) * ((u - 0.72) / 0.28)
        )
    )
    return w_s, w_c, w_y


def main():
    out_dir = '/home/rythamo/.gemini/antigravity/scratch/m3-socials-kit/assets/atelier_bold_svgs'
    os.makedirs(out_dir, exist_ok=True)

    # 4 progressive big + bold refinements of 04B_atelier
    tiers = {
        '04B_bold_1_medium': {
            'drawScale': 1.15,
            'eye_pad': 4.0,
            'y_pad': 5.0,
            'widths': make_contrast_widths(w_stem=24.0, w_thin=17.5, w_swell=25.5, w_tail_end=11.0),
        },
        '04B_bold_2_hero': {
            'drawScale': 1.18,
            'eye_pad': 7.5,
            'y_pad': 8.0,
            'widths': make_contrast_widths(w_stem=27.5, w_thin=20.0, w_swell=29.0, w_tail_end=12.5),
        },
        '04B_bold_3_thick': {
            'drawScale': 1.20,
            'eye_pad': 10.5,
            'y_pad': 11.0,
            'widths': make_contrast_widths(w_stem=30.5, w_thin=22.5, w_swell=32.5, w_tail_end=14.0),
        },
        '04B_bold_4_heavy': {
            'drawScale': 1.22,
            'eye_pad': 13.0,
            'y_pad': 13.5,
            'widths': make_contrast_widths(w_stem=33.0, w_thin=24.5, w_swell=35.0, w_tail_end=15.5),
        },
    }

    manifest = {}
    for key, cfg in tiers.items():
        stem, crown, valley = specs_04_bold(cfg['eye_pad'], cfg['y_pad'])
        w_s, w_c, w_y = cfg['widths']
        paths = []
        for segs, wfn in [(stem, w_s), (crown, w_c), (valley, w_y)]:
            shifted = [tuple((p[0] + 220.0, p[1] + 220.0) for p in seg) for seg in segs]
            paths.append(build_ribbon_svg_path(shifted, wfn, start_cap='round', end_cap='round', n_per_seg=140))

        svg_doc = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" width="440" height="440">\n'
            + "\n".join(f'  <path d="{d}" fill="#090B15"/>' for d in paths)
            + "\n</svg>\n"
        )
        with open(os.path.join(out_dir, f'{key}.svg'), 'w') as f:
            f.write(svg_doc)
        manifest[key] = {'paths': paths, 'drawScale': cfg['drawScale']}
        print(f'Built {key}.svg (scale={cfg["drawScale"]})')

    with open(os.path.join(out_dir, 'paths.json'), 'w') as f:
        json.dump(manifest, f)
    print('Wrote atelier_bold_svgs/paths.json')


if __name__ == '__main__':
    main()
