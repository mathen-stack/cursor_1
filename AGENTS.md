<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

Single Next.js 16 (App Router) product, **TailorCV**. Standard scripts are in `package.json` and `README.md` (`npm run dev|build|start|lint`). The dev server runs on `http://localhost:3000`.

- **Only the Next.js dev server is required.** Supabase and OpenAI are optional; the core flow (Profile → Job → Generate → Editor → Download) runs with no external services.
- **Do NOT `cp .env.example .env.local` verbatim.** `.env.example` sets `OPENAI_API_KEY=sk-...` (a placeholder), which makes `/api/generate` attempt a real OpenAI call and fail with a `401`. For offline dev, either run with no `.env.local` at all, or set `OPENAI_API_KEY=` (empty). When `OPENAI_API_KEY` is unset/empty, `/api/generate` uses the deterministic demo generator (`src/lib/demo-generate.ts`).
- **Persistence is browser `localStorage`** (no server DB by default). On the Profile page you must click the **"Continue to job description"** button to persist profile data; navigating via the top nav links does NOT save it. Keep this in mind when testing the flow end to end.
