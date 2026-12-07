import json
import math
import os
import sys

# Reuse watertight variable-width SVG builder from build_formal_vectors.py
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_formal_vectors import build_ribbon_svg_path


def specs_04_bold(eye_pad=0.0, y_pad=0.0):
    """Exact 04B_atelier Bezier spine with open R-to-y channel separation & refined C1-smooth join bridge.

    Permanent Rule: R ('ar') and y stay linked cleanly via the bottom R->y bridge while maintaining
    deliberate breathing space between R's right outer bowl and y's upper-right loop.
    """
    dx, dy = -11.0, -4.0
    eye_bot = -14.0 + eye_pad * 0.55
    eye_top = -48.0 - eye_pad * 0.55
    eye_left = -104.0 - eye_pad * 0.45

    y_shift = 24.0
    y_top = -54.0
    y_lx = (60.0 + y_shift) - y_pad * 0.35
    y_rx = (94.0 + y_shift) + y_pad * 0.50

    stem = [((-46 + dx, -108 + dy), (-46 + dx, -60 + dy), (-46 + dx, -12 + dy), (-45 + dx, 36 + dy))]

    # Slightly tighter R bowl (right shoulder at x=34) leaves ~24px clear breathing room before y loop
    crown_eyelet = [
        ((-78 + dx, -86 + dy), (-94 + dx, -68 + dy), (-126 + dx, -80 + dy), (-124 + dx, -112 + dy)),
        ((-124 + dx, -112 + dy), (-122 + dx, -158 + dy), (-50 + dx, -176 + dy), (14 + dx, -170 + dy)),
        ((14 + dx, -170 + dy), (44 + dx, -165 + dy), (48 + dx, -102 + dy), (31 + dx, -66 + dy)),
        ((31 + dx, -66 + dy), (10 + dx, -34 + dy), (-32 + dx, eye_bot + dy), (-80 + dx, eye_bot + dy)),
        ((-80 + dx, eye_bot + dy), (eye_left + dx, eye_bot + dy), (eye_left + dx, eye_top + dy), (-64 + dx, eye_top + dy)),
        ((-64 + dx, eye_top + dy), (-34 + dx, eye_top + dy), (-18 + dx, -22 + dy), (-6 + dx, 2 + dy)),
    ]

    # Tangent-continuous R->y valley bridge into open right y loop, deep teardrop & sweeping exit flick
    valley_y = [
        ((-6 + dx, 2 + dy), (6 + dx, 26 + dy), (32 + y_shift * 0.35 + dx, 38 + dy), (58 + y_shift * 0.80 + dx, 31 + dy)),
        ((58 + y_shift * 0.80 + dx, 31 + dy), (82 + y_shift * 0.90 + dx, 20 + dy), (y_rx + dx + 4, y_top + 26 + dy), (y_rx + dx, y_top + 10 + dy)),
        ((y_rx + dx, y_top + 10 + dy), (y_rx + dx - 3, y_top - 12 + dy), (y_lx + dx + 5, y_top - 12 + dy), (y_lx + dx, y_top + 14 + dy)),
        ((y_lx + dx, y_top + 14 + dy), (y_lx + dx - 2, -10 + dy), (80 + y_shift * 0.65 + dx, 22 + dy), (58 + y_shift * 0.55 + dx, 114 + dy)),
        ((58 + y_shift * 0.55 + dx, 114 + dy), (38 + y_shift * 0.45 + dx, 178 + dy), (6 + y_shift * 0.35 + dx, 186 + dy), (0 + y_shift * 0.35 + dx, 152 + dy)),
        ((0 + y_shift * 0.35 + dx, 152 + dy), (-4 + y_shift * 0.35 + dx, 118 + dy), (38 + y_shift * 0.65 + dx, 54 + dy), (144 + dx, -34 + dy)),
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
