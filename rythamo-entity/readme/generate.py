#!/usr/bin/env python3
"""Generate M3 Expressive SVG panels for the Rythamo GitHub profile README.

Design constraints:
- GitHub sanitizes custom CSS, so each panel is a self-contained SVG.
- Dark surface (#0F1220) reads on both GitHub light and dark themes.
- Display type uses system fonts so the SVGs render without external fonts.
- Every SVG has a <title> and <desc> for accessibility.
"""

from __future__ import annotations

import html
import math
from pathlib import Path

OUT = Path(__file__).resolve().parent

INK = "#090B15"
SURFACE = "#0F1220"
SURFACE_2 = "#14182A"
CREAM = "#FFF7E8"
MUTED = "#A9A3BC"
GOLD = "#FFE08A"
GOLD_2 = "#FFC44D"
CYAN = "#5CC8FF"
PURPLE = "#B99AFF"
GREEN = "#4EE38A"
PINK = "#FF7EC6"
ORANGE = "#FF8C52"

DISPLAY = "Arial Black, Arial, Helvetica, sans-serif"
BODY = "Helvetica, Arial, sans-serif"


def esc(value: str) -> str:
    return html.escape(value, quote=True)


def text(
    x: float,
    y: float,
    value: str,
    size: float,
    fill: str,
    *,
    font: str = "body",
    weight: str = "normal",
    anchor: str = "start",
    spacing: float = 0,
    opacity: float = 1,
) -> str:
    family = DISPLAY if font == "display" else BODY
    return (
        f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" '
        f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
        f'letter-spacing="{spacing}" opacity="{opacity}">{esc(value)}</text>'
    )


def flower(cx: float, cy: float, radius: float, color: str, opacity: float) -> str:
    petals = []
    for i in range(8):
        angle = i * math.pi / 4
        px = cx + math.cos(angle) * radius * 0.55
        py = cy + math.sin(angle) * radius * 0.55
        petals.append(
            f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{radius * 0.42:.1f}" fill="{color}"/>'
        )
    return f'<g opacity="{opacity}">{"".join(petals)}</g>'


def background(width: int, height: int, accent: str, radius: int = 36) -> str:
    dots = (
        '<pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">'
        '<circle cx="2" cy="2" r="1.2" fill="#FFF7E8" opacity="0.05"/></pattern>'
    )
    clip = f'<clipPath id="clip"><rect width="{width}" height="{height}" rx="{radius}"/></clipPath>'
    return f'''<defs>{dots}{clip}</defs>
  <rect width="{width}" height="{height}" rx="{radius}" fill="{SURFACE}"/>
  <rect width="{width}" height="{height}" rx="{radius}" fill="url(#dots)"/>
  <circle cx="{width - 40}" cy="10" r="230" fill="{accent}" opacity="0.07"/>
  <g clip-path="url(#clip)">{flower(width - 90, 40, 150, accent, 0.08)}</g>
  <rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="{radius - 1}" fill="none" stroke="{GOLD}" stroke-opacity="0.18" stroke-width="2"/>'''


def icon(name: str, x: float, y: float, size: float, color: str) -> str:
    paths = {
        "ai": (
            '<circle cx="16" cy="18" r="6"/><circle cx="48" cy="18" r="6"/>'
            '<circle cx="32" cy="48" r="6"/><path d="M22 18h20M19 23l10 19M45 23L35 42"/>'
            '<path d="M54 8v8M50 12h8"/>'
        ),
        "cube": (
            '<path d="M32 7l22 12v26L32 57 10 45V19z"/><path d="M10 19l22 12 22-12M32 31v26"/>'
            '<path d="M32 22v10M27 27l5 5 5-5"/>'
        ),
        "motion": (
            '<path d="M24 18l24 14-24 14z"/><path d="M8 16c-4 10-4 22 0 32M56 16c4 10 4 22 0 32"/>'
        ),
        "mic": (
            '<rect x="24" y="8" width="16" height="30" rx="8"/>'
            '<path d="M16 30c0 9 7 16 16 16s16-7 16-16M32 46v10M24 56h16"/>'
        ),
        "search": (
            '<path d="M8 14h48M8 24h48M8 34h30"/><circle cx="44" cy="40" r="12"/>'
            '<path d="M53 49l7 7"/>'
        ),
        "shield": (
            '<path d="M32 6l22 8v16c0 14-9 24-22 28-13-4-22-14-22-28V14z"/>'
            '<circle cx="32" cy="30" r="6"/><path d="M32 36v10"/>'
        ),
        "gamepad": (
            '<rect x="8" y="20" width="48" height="26" rx="12"/>'
            '<path d="M20 28v10M15 33h10"/><circle cx="44" cy="30" r="3"/><circle cx="50" cy="38" r="3"/>'
        ),
        "browser": (
            '<rect x="8" y="10" width="48" height="44" rx="8"/><path d="M8 22h48"/>'
            '<circle cx="16" cy="16" r="2"/><circle cx="23" cy="16" r="2"/>'
            '<path d="M16 30h24M16 38h32"/>'
        ),
        "folder": (
            '<path d="M8 18a6 6 0 016-6h12l6 6h18a6 6 0 016 6v22a6 6 0 01-6 6H14a6 6 0 01-6-6z"/>'
            '<path d="M40 32l4 4-4 4M48 32l-4 4 4 4"/>'
        ),
        "branch": (
            '<circle cx="18" cy="16" r="5"/><circle cx="18" cy="48" r="5"/><circle cx="46" cy="32" r="5"/>'
            '<path d="M18 21v22M23 16h12a6 6 0 016 6v5"/>'
        ),
        "people": (
            '<circle cx="24" cy="22" r="7"/><circle cx="44" cy="26" r="5"/>'
            '<path d="M10 52c0-8 6-14 14-14s14 6 14 14M40 38c7 0 12 5 12 12"/>'
        ),
        "target": (
            '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="3"/>'
            '<path d="M32 6v8M32 50v8M6 32h8M50 32h8"/>'
        ),
        "hammer": (
            '<path d="M14 44l20-20M26 18l8-8 18 18-8 8zM10 50l6 6"/>'
        ),
        "rocket": (
            '<path d="M32 6c10 8 14 20 14 30l-14 12-14-12c0-10 4-22 14-30z"/>'
            '<circle cx="32" cy="26" r="5"/><path d="M18 36l-8 10 12-2M46 36l8 10-12-2M28 52l4 6 4-6"/>'
        ),
        "book": (
            '<path d="M32 14c-6-4-14-6-22-4v38c8-2 16 0 22 4 6-4 14-6 22-4V10c-8-2-16 0-22 4z"/>'
            '<path d="M32 14v38"/>'
        ),
        "briefcase": (
            '<rect x="8" y="20" width="48" height="30" rx="6"/>'
            '<path d="M24 20v-6a4 4 0 014-4h8a4 4 0 014 4v6M8 32h48"/>'
        ),
        "chat": (
            '<path d="M8 12h48v30H30l-12 10v-10H8z"/><path d="M18 24h28M18 32h18"/>'
        ),
        "pen": (
            '<path d="M12 52l4-14L40 14l10 10-24 24z"/><path d="M36 18l10 10M12 52l14-4"/>'
        ),
        "arrow": '<path d="M16 48L48 16M24 16h24v24"/>',
    }
    scale = size / 64
    return (
        f'<g transform="translate({x:.2f},{y:.2f}) scale({scale:.4f})" '
        f'fill="none" stroke="{color}" stroke-width="3" stroke-linecap="round" '
        f'stroke-linejoin="round">{paths[name]}</g>'
    )


def icon_badge(x: float, y: float, size: float, accent: str, name: str) -> str:
    return (
        f'<rect x="{x}" y="{y}" width="{size}" height="{size}" rx="{size * 0.3:.1f}" '
        f'fill="{accent}" opacity="0.10" stroke="{accent}" stroke-opacity="0.35" stroke-width="2"/>'
        + icon(name, x + size * 0.2, y + size * 0.2, size * 0.6, accent)
    )


def metric_chip(x: float, y: float, label: str, accent: str, size: float = 16) -> str:
    width = len(label) * (size * 0.62) + 34
    return (
        f'<rect x="{x}" y="{y}" width="{width:.1f}" height="{size + 20}" rx="{(size + 20) / 2:.1f}" '
        f'fill="{accent}" opacity="0.08" stroke="{accent}" stroke-opacity="0.35" stroke-width="1.5"/>'
        + text(x + 17, y + size + 6, label, size, accent, spacing=1.2, weight="bold")
    )


def svg(width: int, height: int, title: str, desc: str, body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img">'
        f"<title>{esc(title)}</title><desc>{esc(desc)}</desc>{body}</svg>"
    )


# ---------------------------------------------------------------------------
# Project cards
# ---------------------------------------------------------------------------

PROJECTS = [
    {
        "file": "project-arthiv.svg",
        "category": "VOICE AI / 2025",
        "title": "ARTHIV",
        "desc": ["Real-time voice and resume agent,", "full-duplex over WebSocket."],
        "metric": "FULL-DUPLEX VOICE",
        "stack": "GOOGLE ADK · FASTAPI · NEXT.JS",
        "icon": "mic",
        "accent": GOLD,
        "index": "01",
        "alt": "ARTHIV: real-time voice and resume agent, full-duplex over WebSocket. Stack: Google ADK, FastAPI, Next.js.",
    },
    {
        "file": "project-nexara.svg",
        "category": "RAG / EVALS",
        "title": "NEXARA",
        "desc": ["Hybrid retrieval with cross-encoder", "reranking, measured with Ragas."],
        "metric": "0.982 CONTEXT PRECISION",
        "stack": "BM25 · MINILM · RAGAS",
        "icon": "search",
        "accent": CYAN,
        "index": "02",
        "alt": "Nexara: hybrid retrieval with cross-encoder reranking, 0.982 context precision. Stack: BM25, MiniLM, Ragas.",
    },
    {
        "file": "project-breachkit.svg",
        "category": "AI SECURITY",
        "title": "BREACHKIT",
        "desc": ["OWASP LLM Top 10 attack lab with", "an eval-gated defense pipeline."],
        "metric": "100% TO 0% ATTACK SUCCESS",
        "stack": "RAG · GUARDRAILS · CI",
        "icon": "shield",
        "accent": PINK,
        "index": "03",
        "alt": "BreachKit: OWASP LLM Top 10 attack lab with an eval-gated defense pipeline, attack success reduced from 100 percent to 0 percent.",
    },
    {
        "file": "project-1mb-arcade.svg",
        "category": "TINY SOFTWARE",
        "title": "1MB ARCADE",
        "desc": ["100 complete arcade games, 45 in 3D,", "inside one sub-1MB binary."],
        "metric": "848 KB / 100 GAMES",
        "stack": "C · RAYLIB · PROCEDURAL ASSETS",
        "icon": "gamepad",
        "accent": GREEN,
        "index": "04",
        "alt": "1MB Arcade: 100 complete arcade games, 45 in 3D, inside one 848 kilobyte binary. Stack: C and raylib.",
    },
    {
        "file": "project-ryth-browser.svg",
        "category": "TINY SOFTWARE",
        "title": "RYTH BROWSER",
        "desc": ["Arc-style desktop browser with spaces,", "split view, and reader mode."],
        "metric": "~70 KB",
        "stack": "C · GTK3 · WEBKITGTK",
        "icon": "browser",
        "accent": PURPLE,
        "index": "05",
        "alt": "Ryth Browser: Arc-style desktop browser with spaces, split view, and reader mode, packaged in roughly 70 kilobytes. Stack: C, GTK3, WebKitGTK.",
    },
    {
        "file": "project-file-janitor.svg",
        "category": "LOCAL-FIRST",
        "title": "FILE JANITOR",
        "desc": ["Offline duplicate finder that hashes", "with BLAKE3 and uploads nothing."],
        "metric": "5–15 MB",
        "stack": "TAURI · RUST · BLAKE3",
        "icon": "folder",
        "accent": ORANGE,
        "index": "06",
        "alt": "File Janitor: offline duplicate finder that hashes with BLAKE3 and uploads nothing, a 5 to 15 megabyte app. Stack: Tauri, Rust, BLAKE3.",
    },
]


def project_card(project: dict) -> str:
    w, h = 800, 430
    accent = project["accent"]
    body = background(w, h, accent)
    body += text(56, 56, project["category"], 17, MUTED, spacing=2.2, weight="bold")
    body += icon("arrow", 708, 32, 30, GOLD)
    body += icon_badge(56, 84, 96, accent, project["icon"])
    body += text(56, 242, project["title"], 54, CREAM, font="display", weight="900", spacing=0.5)
    body += text(56, 288, project["desc"][0], 25, MUTED)
    body += text(56, 318, project["desc"][1], 25, MUTED)
    body += metric_chip(56, 336, project["metric"], accent, size=17)
    body += text(56, 408, project["stack"], 15, MUTED, spacing=1.4)
    body += text(752, 418, project["index"], 100, accent, font="display", weight="900", anchor="end", opacity=0.05)
    return svg(w, h, f'{project["title"]} — project card', project["alt"], body)


# ---------------------------------------------------------------------------
# What I build
# ---------------------------------------------------------------------------

PILLARS = [
    {
        "title": "AI SYSTEMS",
        "body": ["Eval-gated agents, hybrid RAG,", "and real-time voice AI."],
        "proof": "ARTHIV · NEXARA · AEGIS",
        "icon": "ai",
        "accent": GOLD,
        "num": "01",
    },
    {
        "title": "ZERO-BLOAT",
        "body": ["Small binaries, local-first tools,", "no unnecessary dependencies."],
        "proof": "848 KB · ~70 KB · 5–15 MB",
        "icon": "cube",
        "accent": CYAN,
        "num": "02",
    },
    {
        "title": "MOTION",
        "body": ["Interfaces and films that explain", "hierarchy and state."],
        "proof": "KINETIC TYPE · REMOTION",
        "icon": "motion",
        "accent": PURPLE,
        "num": "03",
    },
]


def pillars_panel() -> str:
    w, h = 1600, 600
    body = background(w, h, GOLD)
    body += text(48, 56, "CAPABILITIES / 01", 17, GOLD, spacing=3, weight="bold")
    body += text(48, 96, "Three ways I make software legible.", 30, CREAM, font="display", weight="900")

    for i, pillar in enumerate(PILLARS):
        x = 48 + i * 512
        y = 126
        cw, ch = 480, 430
        accent = pillar["accent"]
        body += (
            f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="32" fill="{SURFACE_2}" '
            f'stroke="{accent}" stroke-opacity="0.22" stroke-width="2"/>'
        )
        body += icon_badge(x + 36, y + 36, 86, accent, pillar["icon"])
        body += text(x + 36, y + 188, pillar["title"], 40, CREAM, font="display", weight="900")
        body += text(x + 36, y + 238, pillar["body"][0], 21, MUTED)
        body += text(x + 36, y + 268, pillar["body"][1], 21, MUTED)
        body += metric_chip(x + 36, y + 316, pillar["proof"], accent, size=14)
        body += text(x + cw - 32, y + ch - 24, pillar["num"], 96, accent, font="display", weight="900", anchor="end", opacity=0.06)

    return svg(
        w,
        h,
        "What Rythamo builds",
        "Three pillars: AI systems, zero-bloat code, and motion.",
        body,
    )


# ---------------------------------------------------------------------------
# Receipts strip
# ---------------------------------------------------------------------------

PROOF = [
    ("7", "MERGED PRS TO SKTIME", "branch", GOLD),
    ("10", "CLIENT BUILDS", "people", CYAN),
    ("0.982", "RAG CONTEXT PRECISION", "target", PURPLE),
    ("848 KB", "FOR 100 ARCADE GAMES", "cube", GREEN),
]


def proof_strip() -> str:
    w, h = 1600, 300
    body = background(w, h, CYAN)
    body += text(48, 48, "PROOF / 2026", 17, GOLD, spacing=3, weight="bold")

    for i, (number, label, icon_name, accent) in enumerate(PROOF):
        x = 48 + i * 384
        y = 82
        cw, ch = 352, 170
        body += (
            f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="28" fill="{SURFACE_2}" '
            f'stroke="{accent}" stroke-opacity="0.2" stroke-width="2"/>'
        )
        body += icon_badge(x + 24, y + 24, 48, accent, icon_name)
        body += text(x + 24, y + 118, number, 52, accent, font="display", weight="900")
        body += text(x + 24, y + 148, label, 14, MUTED, spacing=1.2, weight="bold")

    return svg(
        w,
        h,
        "Rythamo receipts",
        "7 merged PRs to sktime, 10 client builds, 0.982 RAG context precision, 848 KB for 100 arcade games.",
        body,
    )


# ---------------------------------------------------------------------------
# Now status board
# ---------------------------------------------------------------------------

NOW = [
    ("BUILDING", "File Janitor v0.2 — offline duplicate finder in Tauri + Rust", "hammer", GOLD),
    ("LAUNCHING", "1MB Arcade — 100 games, 45 in 3D, 848 KB", "rocket", GREEN),
    ("LEARNING", "LLM agents, RAG systems, system design, Rust", "book", CYAN),
    ("OPEN TO", "6-month internship + PPO, or full-time AI systems/fullstack roles", "briefcase", PURPLE),
    ("ASK ME ABOUT", "Flutter · Python · AI/ML · Next.js · Tauri · Rust", "chat", ORANGE),
]


def now_panel() -> str:
    w, h = 1600, 740
    body = background(w, h, GREEN)
    body += text(48, 56, "NOW / DECEMBER 2026", 17, GOLD, spacing=3, weight="bold")
    body += (
        f'<rect x="1352" y="32" width="200" height="44" rx="22" fill="{GREEN}" opacity="0.10" '
        f'stroke="{GREEN}" stroke-opacity="0.4" stroke-width="1.5"/>'
    )
    body += f'<circle cx="1378" cy="54" r="7" fill="{GREEN}"/>'
    body += text(1398, 61, "SHIPPING", 15, GREEN, spacing=2, weight="bold")

    for i, (label, value, icon_name, accent) in enumerate(NOW):
        y = 112 + i * 122
        body += icon_badge(48, y, 64, accent, icon_name)
        body += text(136, y + 28, label, 15, accent, spacing=2.4, weight="bold")
        body += text(136, y + 62, value, 25, CREAM)
        if i < len(NOW) - 1:
            body += (
                f'<path d="M48 {y + 98}h1504" stroke="{GOLD}" stroke-opacity="0.10" stroke-width="1"/>'
            )

    body += text(48, 718, "Gooty → Malla Reddy Engineering College → building in public.", 17, MUTED)
    return svg(
        w,
        h,
        "Rythamo now",
        "Building File Janitor v0.2, launching 1MB Arcade, learning LLM agents and RAG, open to roles, ask about Flutter, Python, AI/ML, Next.js, Tauri, and Rust.",
        body,
    )


# ---------------------------------------------------------------------------
# Build log panel
# ---------------------------------------------------------------------------

LOG = [
    ("001", "Why 100 games fit in 848 KB", "TINY SOFTWARE · 6 MIN", GOLD),
    ("002", "The eval gate that blocks bad agents", "AI SYSTEMS · 7 MIN", CYAN),
    ("003", "Motion is part of the system", "MOTION · 5 MIN", PURPLE),
]


def buildlog_panel() -> str:
    w, h = 1600, 480
    body = background(w, h, GOLD)
    body += text(48, 56, "BUILD LOG / WEEKLY", 17, GOLD, spacing=3, weight="bold")
    body += text(48, 108, "What shipped, what broke,", 34, CREAM, font="display", weight="900")
    body += text(48, 146, "and what the benchmark said.", 34, CREAM, font="display", weight="900")
    body += (
        f'<rect x="1324" y="42" width="228" height="46" rx="23" fill="{GOLD}" opacity="0.10" '
        f'stroke="{GOLD}" stroke-opacity="0.4" stroke-width="1.5"/>'
    )
    body += text(1348, 71, "READ THE LOG", 14, GOLD, spacing=2, weight="bold")
    body += icon("arrow", 1500, 50, 26, GOLD)

    for i, (num, title, meta, accent) in enumerate(LOG):
        y = 210 + i * 82
        body += text(48, y, num, 26, accent, font="display", weight="900")
        body += text(136, y, title, 26, CREAM, weight="bold")
        body += text(1552, y, meta, 14, MUTED, anchor="end", spacing=1.2)
        if i < len(LOG) - 1:
            body += (
                f'<path d="M48 {y + 26}h1504" stroke="{GOLD}" stroke-opacity="0.10" stroke-width="1"/>'
            )

    body += text(48, 452, "All three issues live in the portfolio folder.", 15, MUTED)
    return svg(
        w,
        h,
        "Rythamo build log",
        "Three build log issues: why 100 games fit in 848 KB, the eval gate that blocks bad agents, and motion as part of the system.",
        body,
    )



# ---------------------------------------------------------------------------
# Mobile variants
# ---------------------------------------------------------------------------

def pillars_mobile() -> str:
    w, h = 800, 1500
    body = background(w, h, GOLD)
    body += text(40, 60, "CAPABILITIES / 01", 16, GOLD, spacing=3, weight="bold")
    body += text(40, 102, "Three ways I make software legible.", 28, CREAM, font="display", weight="900")

    for i, pillar in enumerate(PILLARS):
        x, y = 40, 140 + i * 440
        cw, ch = 720, 410
        accent = pillar["accent"]
        body += (
            f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="32" fill="{SURFACE_2}" '
            f'stroke="{accent}" stroke-opacity="0.22" stroke-width="2"/>'
        )
        body += icon_badge(x + 32, y + 32, 76, accent, pillar["icon"])
        body += text(x + 32, y + 164, pillar["title"], 42, CREAM, font="display", weight="900")
        body += text(x + 32, y + 214, pillar["body"][0], 25, MUTED)
        body += text(x + 32, y + 246, pillar["body"][1], 25, MUTED)
        body += metric_chip(x + 32, y + 304, pillar["proof"], accent, size=15)
        body += text(x + cw - 28, y + ch - 20, pillar["num"], 80, accent, font="display", weight="900", anchor="end", opacity=0.06)

    return svg(w, h, "What Rythamo builds", "Three pillars: AI systems, zero-bloat code, and motion.", body)


def proof_mobile() -> str:
    w, h = 800, 900
    body = background(w, h, CYAN)
    body += text(40, 60, "PROOF / 2026", 16, GOLD, spacing=3, weight="bold")

    for i, (number, label, icon_name, accent) in enumerate(PROOF):
        x, y = 40, 110 + i * 190
        cw, ch = 720, 170
        body += (
            f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="28" fill="{SURFACE_2}" '
            f'stroke="{accent}" stroke-opacity="0.2" stroke-width="2"/>'
        )
        body += icon_badge(x + 24, y + 24, 48, accent, icon_name)
        body += text(x + 120, y + 100, number, 56, accent, font="display", weight="900")
        body += text(x + 120, y + 138, label, 18, MUTED, spacing=1.2, weight="bold")

    return svg(
        w,
        h,
        "Rythamo receipts",
        "7 merged PRs to sktime, 10 client builds, 0.982 RAG context precision, 848 KB for 100 arcade games.",
        body,
    )


MOBILE_NOW = [
    ("BUILDING", ["File Janitor v0.2 — offline duplicate", "finder in Tauri + Rust"], "hammer", GOLD),
    ("LAUNCHING", ["1MB Arcade — 100 games, 45 in 3D, 848 KB"], "rocket", GREEN),
    ("LEARNING", ["LLM agents, RAG systems, system design, Rust"], "book", CYAN),
    ("OPEN TO", ["6-month internship + PPO, or full-time AI", "systems/fullstack roles"], "briefcase", PURPLE),
    ("ASK ME ABOUT", ["Flutter · Python · AI/ML · Next.js · Tauri · Rust"], "chat", ORANGE),
]


def now_mobile() -> str:
    w, h = 800, 1250
    body = background(w, h, GREEN)
    body += text(40, 60, "NOW / DECEMBER 2026", 16, GOLD, spacing=3, weight="bold")
    body += (
        f'<rect x="560" y="34" width="200" height="44" rx="22" fill="{GREEN}" opacity="0.10" '
        f'stroke="{GREEN}" stroke-opacity="0.4" stroke-width="1.5"/>'
    )
    body += f'<circle cx="584" cy="56" r="7" fill="{GREEN}"/>'
    body += text(604, 63, "SHIPPING", 15, GREEN, spacing=2, weight="bold")

    for i, (label, values, icon_name, accent) in enumerate(MOBILE_NOW):
        y = 120 + i * 210
        body += icon_badge(40, y + 8, 56, accent, icon_name)
        body += text(116, y + 40, label, 16, accent, spacing=2.4, weight="bold")
        for j, value in enumerate(values):
            body += text(116, y + 80 + j * 34, value, 24, CREAM)
        if i < len(MOBILE_NOW) - 1:
            body += f'<path d="M40 {y + 180}h720" stroke="{GOLD}" stroke-opacity="0.10" stroke-width="1"/>'

    body += text(40, 1210, "Gooty → Malla Reddy Engineering College", 16, MUTED)
    return svg(
        w,
        h,
        "Rythamo now",
        "Building File Janitor v0.2, launching 1MB Arcade, learning LLM agents and RAG, open to roles, ask about Flutter, Python, AI/ML, Next.js, Tauri, and Rust.",
        body,
    )


def buildlog_mobile() -> str:
    w, h = 800, 900
    body = background(w, h, GOLD)
    body += text(40, 60, "BUILD LOG / WEEKLY", 16, GOLD, spacing=3, weight="bold")
    body += text(40, 112, "What shipped, what broke,", 32, CREAM, font="display", weight="900")
    body += text(40, 150, "and what the benchmark said.", 32, CREAM, font="display", weight="900")
    body += (
        f'<rect x="560" y="40" width="200" height="44" rx="22" fill="{GOLD}" opacity="0.10" '
        f'stroke="{GOLD}" stroke-opacity="0.4" stroke-width="1.5"/>'
    )
    body += text(584, 69, "READ THE LOG", 14, GOLD, spacing=2, weight="bold")
    body += icon("arrow", 718, 48, 24, GOLD)

    for i, (num, title, meta, accent) in enumerate(LOG):
        y = 230 + i * 190
        body += text(40, y, num, 30, accent, font="display", weight="900")
        body += text(116, y, title, 24, CREAM, weight="bold")
        body += text(116, y + 44, meta, 14, MUTED, spacing=1.2)
        if i < len(LOG) - 1:
            body += f'<path d="M40 {y + 90}h720" stroke="{GOLD}" stroke-opacity="0.10" stroke-width="1"/>'

    body += text(40, 860, "All three issues live in the portfolio folder.", 14, MUTED)
    return svg(
        w,
        h,
        "Rythamo build log",
        "Three build log issues: why 100 games fit in 848 KB, the eval gate that blocks bad agents, and motion as part of the system.",
        body,
    )

def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "pillars.svg").write_text(pillars_panel(), encoding="utf-8")
    (OUT / "proof.svg").write_text(proof_strip(), encoding="utf-8")
    (OUT / "now.svg").write_text(now_panel(), encoding="utf-8")
    (OUT / "buildlog.svg").write_text(buildlog_panel(), encoding="utf-8")
    (OUT / "pillars-mobile.svg").write_text(pillars_mobile(), encoding="utf-8")
    (OUT / "proof-mobile.svg").write_text(proof_mobile(), encoding="utf-8")
    (OUT / "now-mobile.svg").write_text(now_mobile(), encoding="utf-8")
    (OUT / "buildlog-mobile.svg").write_text(buildlog_mobile(), encoding="utf-8")
    for project in PROJECTS:
        (OUT / project["file"]).write_text(project_card(project), encoding="utf-8")
    print(f"Wrote {len(PROJECTS) + 8} SVGs to {OUT}")


if __name__ == "__main__":
    main()
