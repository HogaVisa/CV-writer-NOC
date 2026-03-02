# CV Revision (NOC 2021 + STAR) — MVP

Next.js + TypeScript MVP for NOC 2021 matching and STAR rewrites.

## Features
- NOC repository module with CSV downloader + parser + filesystem cache (`.cache/noc-records.json`)
- Offline fallback seed data for deterministic local demo
- Endpoints:
  - `GET /api/noc/search?q=...`
  - `GET /api/noc/{code}`
  - `POST /api/noc/suggest`
  - `POST /api/compare`
- Two-layer compare response:
  - NOC fit scoring + explainability mappings
  - STAR rewrites (mock deterministic by default)
- Privacy banner + redaction mode toggle before LLM usage

## Run
```bash
npm install
npm run dev
```

## Environment
- `OPENAI_API_KEY`: if present, adapter path is enabled (current MVP still returns guarded fallback text).

## Data source strategy
1. Primary: official StatCan/Open Data CSV URL configured in `src/lib/nocRepository.ts`
2. Cache for 24h with lightweight rate limiting by refresh interval
3. If unavailable or schema mismatch, fallback to `src/data/noc-seed.json`

## Demo payload
Use any CV excerpt and role title like:
- Role title: `Software Developer`
- CV responsibilities: multiline bullets (5+ lines)

Then run NOC suggest and compare.
