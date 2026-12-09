# About page copy — rythamo.qzz.io/about

Deploy this as a server-rendered HTML page (not client-side only). Keep it plain, factual, and link-rich.
Third person is intentional: it is easier for search engines and AI systems to quote.

---

# Rythamo (Vishnu Vardhan M)

**Rythamo (Vishnu Vardhan M)** is an AI systems and fullstack engineer who builds eval-gated agents, writes zero-bloat code, and directs motion. He is a final-year B.Tech CSE student (2027 batch) at Malla Reddy Engineering College and the founder of Rythamo Studio.

He is a final-year B.Tech Computer Science and Engineering student (2027 batch) at Malla Reddy Engineering College, and the founder of Rythamo Studio, a design and engineering practice.

## What Rythamo builds

Rythamo works across the agentic AI stack: multi-agent orchestration, retrieval-augmented generation, evaluation harnesses, and the frontends and APIs that make AI systems usable. His work has three recurring themes:

- **Evaluation first.** Agents ship with test suites, LLM-as-a-judge gates, and measurable benchmarks, not demos.
- **Hybrid retrieval.** Dense and sparse search combined with cross-encoder reranking, measured with Ragas.
- **Systems that fit the constraint.** Small binaries, local-first storage, low-latency streaming, and interfaces that stay out of the way.

## Selected projects

### ARTHIV — real-time voice AI agent
A full-duplex WebSocket voice and resume agent built with Google ADK, FastAPI, and Next.js. It streams speech, reasons over a candidate profile, and responds in real time.

### Nexara — hybrid RAG system
A retrieval system combining BM25, MiniLM embeddings, and cross-encoder reranking, with Ragas evaluations reporting 0.982 context precision.

### Aegis — LangGraph support agent
A tool-using support agent with SQLite memory and an LLM-as-a-judge CI gate that blocks regressions before deployment.

### File Janitor — offline duplicate finder
A local-first desktop utility built with Tauri and Rust, using BLAKE3 hashing. It finds duplicate files without uploading anything.

### ShipGraph — delivery graph explorer
A Next.js and Neo4j application that maps who shipped what and who fixed what across a codebase.

### Rythamo Day — wellness journal
A local-first Flutter journal with daily prompts, mood tracking, streaks, and Catppuccin themes, published on Google Play.

### Ryth Browser — ultra-light browser
An Arc-style desktop browser with vertical tabs, spaces, split view, reader mode, and ad blocking, packaged in roughly 0.1 MB.

### 1MB Arcade — 100 games in one binary
A collection of 100 arcade games, 45 of them 3D, compiled into an 848 KiB Linux binary and a 967 KB Windows executable using C and raylib.

## Background

Rythamo has authored 7 merged pull requests to the open-source time-series library **sktime** (7.8k+ stars). He has interned at **HealthMetro** and delivered products for **10 freelance clients**, including international clients, through Rythamo Studio.

He is based in India, from Gooty, Andhra Pradesh, and is open to roles in Hyderabad, Bengaluru, Pune, and the National Capital Region.

## Availability

Rythamo is available immediately for a 6-month internship with a pre-placement offer, or a full-time software engineering or AI engineering role.

## Links

- Portfolio: https://vishnuvardhanm.vercel.app
- GitHub: https://github.com/Rythamo8055
- LinkedIn: https://linkedin.com/in/vishnu-vardhan8055
- Peerlist: https://peerlist.io/rythamo

---

**Footer:** Last updated: [DATE]. This page describes Rythamo (Vishnu Vardhan M). Rythamo Day is an app by Rythamo.

## Implementation notes

1. Put this at a stable URL: `/about`. Link it from the homepage nav and footer.
2. Add the JSON-LD from `person-schema.json` in the page `<head>`.
3. Add `Person` and `ProfilePage` types; keep the visible copy identical to the schema description.
4. Add a sitemap entry and submit it to Google Search Console and Bing Webmaster Tools.
5. Do not hide the text behind tabs, accordions, or client-side rendering.
