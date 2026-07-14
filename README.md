# TailorCV

MVP platform for generating tailored resumes and cover letters from a fixed candidate profile + job description.

## MVP screens

1. **Profile Builder** — name, location, email, phone, LinkedIn, experience (repeatable), education, optional certifications
2. **Job Description Input** — job title/company/description plus generation controls (length, tone, template, seniority, ATS keywords)
3. **Resume & Cover Letter Editor** — form-based editing of the generated draft
4. **Download Page** — export DOCX (`docx.js`) and PDF (`@react-pdf/renderer`)

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js (App Router) + TypeScript + Tailwind |
| Backend | Next.js Route Handlers |
| Database / Auth / Storage | Supabase (schema included; local mode works without it) |
| AI | OpenAI structured JSON (`OPENAI_API_KEY`) with offline demo fallback |
| Hosting | Vercel-ready |
| Payments | Stripe later |

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Supabase or OpenAI keys, the app still runs:

- Profile + documents persist in `localStorage`
- `/api/generate` uses a deterministic demo generator when `OPENAI_API_KEY` is missing

## Environment

See `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default `gpt-4o-mini`)

## Supabase setup

1. Create a Supabase project
2. Run `supabase/schema.sql` in the SQL editor
3. Enable Email auth
4. Add the public URL + anon key to `.env.local`

Auth pages (`/login`, `/signup`) are wired for Supabase Auth. Document sync to Postgres/Storage can be layered on after the local MVP flow.

## Core flow

```
Profile → Job + options → POST /api/generate → Editor → Download (DOCX/PDF)
```

Generation options baked into the prompt:

- resume length (`one_page` / `two_page`)
- tone
- template style hint
- seniority level
- prioritize ATS keywords

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```
