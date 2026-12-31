# CLAUDE.md — ProjectOrbit

Guidance for AI coding agents working in this repo. Read the README for the
product; this file is the working manual. No personal data belongs here.

## Stack & commands
- Astro 5 (static output + `@astrojs/node` for `/api/*`), Tailwind 4, TypeScript.
  Python RAG sidecar (`scripts/rag_server.py`, ChromaDB, all-MiniLM-L6-v2). Node 22.
- `npm run dev` · `npm run build` · `npm test` (vitest: router + client IP).
- `astro check` is broken here (compiler bug): verify with `npm run build` + `npm test`.
- Data: `python scripts/ingest.py` locally; on the server, `bash scripts/update-data.sh`
  (S3 → EC2 → re-ingest; SSH if a key exists, otherwise AWS SSM).
- Previews: `python3 scripts/make_previews.py` regenerates `src/assets/previews/*.svg`.

## Where things live
- Terminal: `src/components/Terminal.astro`, `src/lib/terminal.ts`.
- Chat API: `src/pages/api/chat.ts`. Order: regex guards → router (`src/lib/router.ts`,
  beside retrieval) → retrieval + similarity gate → Groq/Ollama stream.
- `/retro` is ONE page: `src/pages/retro/index.astro` composes
  `src/components/retro/sections/*` (About, Lineage, Projects, Skills, Contact) inside
  `RetroShell.astro` (life star, rail, black-hole menu). Section order:
  `sections/sections.ts`.
- All `/retro` content: `src/data/retro-content.ts`. Templates hardcode nothing.
- Lineage chart geometry: `src/components/retro/constellation/chart.ts` (built at build
  time, deterministic).

## Conventions (keep them)
- **No personal data or secrets in source.** Identity comes from env vars and the
  gitignored `src/data/*.md`. Never put the phone number or street address anywhere.
- **Config is read at runtime** via `getSecret` in `chat.ts`. Never access
  `import.meta.env[key]` dynamically: Vite would inline every `.env` value, secrets
  included, into the server bundle.
- **Guard order is a security boundary**: a router failure must fall back to the regex
  path, never to the LLM.
- **Line endings are LF.** Some checkouts show whole-file CRLF churn. Check
  `git diff --ignore-cr-at-eol`, and never commit a CRLF rewrite.
- **Commits**: short subject, a few bullets, author only (no co-author trailers).
- Projects: give each card a fixed `glyph` (the terminal footer copies Facial
  Expression's glyph: 2 rings, 37°), optional `links`, `featured`, and a `preview` key.
- Previews are **hover-only**, floating beside the cursor. Don't move them inline.
- Motion: spring-damped, never snapping; respect `prefers-reduced-motion`. Loops sleep
  when settled or off-screen.

## Gotchas
- With an adapter, Astro `redirects` are served by the Node server, but `/retro/*` is
  served from S3. Old section URLs are static pages in `src/pages/retro/[section].astro`.
- Inlined SVGs share one document: prefix every `id` per file (the generator does).
- Zoomed SVG: use `vector-effect: non-scaling-stroke` on hairlines.
- Scoped `<style>` blocks are long. When cutting CSS, cut by exact selectors, never
  "from marker A to marker B". A range cut once deleted the RateMyAgent panel's styles.
  Afterwards, screenshot the whole section.
- Retrieval: MiniLM reads only about 256 tokens per chunk. Keep knowledge sections short
  and keyword-led ("the owner's hackathon project …") so they can be found.
- Groq may be unreachable from some dev networks (403). Test the router and generation
  on the server.

## Deploy
- Frontend: push to `main` → GitHub Actions → S3 sync + CloudFront invalidation.
- Server (`orbit-web`, `orbit-rag` systemd units on EC2): `git fetch && git reset --hard
  origin/main && npm ci && npm run build && sudo systemctl restart orbit-web`, or re-run
  `scripts/setup-ec2.sh`.
