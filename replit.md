# COLOURIA 2.0

Aplikasi web pendidikan warna interaktif dalam Bahasa Melayu untuk pelajar sekolah rendah — mengajar pencampuran warna melalui permainan, kamera, dan eksperimen.

## Run & Operate

- `pnpm --filter @workspace/colouria2 run dev` — run COLOURIA 2.0 (port auto, previewPath: /colouria2/)
- `pnpm --filter @workspace/colouria run dev` — run COLOURIA 1.0 React app (port auto, previewPath: /)
- `pnpm --filter @workspace/api-server run dev` — run the API server
- Required env: `DATABASE_URL` — Postgres connection string (for API server only)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- COLOURIA 2.0: Vanilla HTML/CSS/JS single-file SPA served by Vite (no React framework)
- COLOURIA 1.0: React + Vite + TypeScript
- API: Express 5, PostgreSQL + Drizzle ORM

## Where things live

- `artifacts/colouria2/index.html` — entire COLOURIA 2.0 SPA (inline CSS + JS, no external deps)
- `artifacts/colouria/src/` — COLOURIA 1.0 React source
- `artifacts/api-server/src/` — Express API routes
- `lib/db/src/schema/` — Drizzle DB schema

## Architecture decisions

- COLOURIA 2.0 is fully self-contained in one `index.html` with inline `<style>` and `<script>` — no bundler processing, no imports, works as pure vanilla JS
- Progress is stored in `localStorage` under key `c2_prog` — no backend needed
- Color name lookup uses nearest-neighbor Euclidean RGB distance against a 29-color NAMED table
- Smart Mix uses canvas pointer events with a 420px stir-distance threshold to detect "stirring"
- Color harmony in Smart Suggest computed from HSL (complementary +180°, analogous ±30°, triadic ±120°/+240°)

## Product

- **Lens Mode**: Camera API or image upload → tap to sample pixel color → shows name, category (Hangat/Sejuk/Neutral), hex, and mixing info
- **Smart Mix**: Choose 2 paint tubes, stir the canvas mixing bowl, reveals secondary/tertiary color result with explanation
- **Smart Suggest**: Pick any base color → displays 5 harmonized colors (complementary, 2 analogous, 2 triadic)
- **Experiment Lab**: Free mixing of up to 5 colors with real-time average-RGB blending and color naming
- **Progress**: localStorage-based XP tracking, 5-level system, learned colors gallery
- **Game Mode**: Placeholder (coming soon)

## User preferences

- All UI text strictly in Bahasa Melayu
- Plain HTML/CSS/JS (no React framework) for COLOURIA 2.0
- Target audience: primary school students

## Gotchas

- COLOURIA 2.0's `index.html` references no `src/main.tsx` — Vite serves it as plain HTML; do not add module script imports or the TSX pipeline will break
- Two separate artifacts at different paths: COLOURIA 1.0 at `/`, COLOURIA 2.0 at `/colouria2/`
- Camera in Lens Mode requires HTTPS in production (works in Replit preview via mTLS proxy)

## Pointers

- See the `pnpm-workspace` skill for workspace structure and TypeScript setup
