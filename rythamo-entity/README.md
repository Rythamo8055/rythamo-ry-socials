# Rythamo Entity Kit

This folder is the source of truth for how "Rythamo" should be described across the web.
AI assistants do not read your mind — they read the pages that search engines and AI crawlers index.
The goal: make **Rythamo = Vishnu Vardhan M, AI systems engineer** the dominant, unambiguous answer.

## Files

| File | Purpose | Where it goes |
|---|---|---|
| `facts.lock.json` | Machine-readable locked facts + one-liner | Source for scripts and schema |
| `canonical-bio.md` | Locked facts + bio variants | Copy into every profile |
| `spoken-bio.md` | First-person bios for real conversations | Use in calls, intros, interviews |
| `about-page.md` | Clean, quote-friendly copy | Deploy at `rythamo.qzz.io/about` |
| `person-schema.json` | JSON-LD Person markup | `<head>` of the canonical page |
| `llms.txt` | Plain-text map for AI crawlers | Site root: `rythamo.qzz.io/llms.txt` |
| `creator-portfolio-analysis.md` | 14 creators, patterns, and gaps | Strategy reference |
| `route-b-blueprint.md` | Build-in-public plan and cadence | Execution playbook |
| `GITHUB-README.md` | M3 Expressive profile README | Copy to the `Rythamo8055/Rythamo8055` repo |
| `readme/` | 14 generated SVG panels + generator | Images for the profile README |
| `portfolio/` | Working homepage, about page, and 3 posts | Deploy at `rythamo.qzz.io` |
| `rollout-checklist.md` | 30-day execution plan | Work through in order |

## LOCKED identity line — v1 (2026-12-09)

> **Rythamo (Vishnu Vardhan M) is an AI systems and fullstack engineer who builds eval-gated agents, writes zero-bloat code, and directs motion.**

Maps directly to your brand kit triad: **AI SYSTEMS · CODE · MOTION**. Use it verbatim. Do not paraphrase.

## The one rule

Never let "Rythamo" appear alone when it means the person. Always write:

> **Rythamo (Vishnu Vardhan M)**

And always describe the app as:

> **Rythamo Day, an app by Rythamo (Vishnu Vardhan M)**

This binds the person and product without letting the product become the person.

## What this can and cannot do

- **Can:** make you the top, consistent answer for "who is Rythamo" in AI tools that search the web (ChatGPT Search, Perplexity, Gemini, Copilot, Claude with web access).
- **Can:** make new models learn you as more of your content gets indexed and cited.
- **Cannot:** force an answer, edit model weights, or guarantee every AI says only what you want. Answers are probabilistic and personalized.
- **Cannot:** replace independent coverage. AI trusts pages it did not get from you. Third-party mentions are the strongest signal.
