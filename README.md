# ApplyIQ

AI-powered resume builder, ATS score analyzer, application tracker, and auto-apply
assistant built for the Indian job market. React + Vite + Tailwind, runs entirely
client-side — no backend server required.

## Getting started

```bash
npm install
cp .env.example .env
```

Then open `.env` and add an OpenAI API key:

```
VITE_OPENAI_API_KEY=sk-...
```

Get one at https://platform.openai.com/api-keys. Without a key the app still
runs — the resume builder, editor, tracker, and templates all work — but the
AI-powered features (resume parsing from an upload, AI summary/skills
enhancement, ATS deep scan, resume optimization, and auto-apply generation)
will show an error until a key is set.

```bash
npm run dev
```

Open the printed local URL (typically http://localhost:5173) in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint the codebase |
| `npm run lint:fix` | Lint and auto-fix |
| `npm run typecheck` | Type-check with `tsc` (JS files, via `jsconfig.json`) |

## How it works

- **No backend, no login server.** "Account" is just a profile stored in
  `localStorage` (`src/lib/AuthContext.jsx`) — there's nothing to sign up for.
- **AI calls** go straight from the browser to the OpenAI API
  (`src/api/aiClient.js`) using your `VITE_OPENAI_API_KEY`. This is convenient
  for local/personal use, but it means the key is visible to anyone who opens
  devtools on your machine — don't deploy this build publicly with a real key
  baked in without adding a backend proxy first.
- **Resume file parsing** (PDF/DOCX/TXT) happens entirely client-side via
  PDF.js and Mammoth, loaded on demand (`src/lib/fileExtract.js`), then the
  extracted text is sent to the AI to structure into resume fields.
- **Application tracker** data is stored in `localStorage` per browser.

## Project structure

```
src/
  api/            AI client (OpenAI wrapper)
  components/     UI building blocks (shadcn/ui-based) + feature components
  hooks/          Shared React hooks
  lib/            Auth context, resume state, templates, file extraction, utils
  pages/          Route-level pages (Landing, ResumeBuilder, AtsAnalyzer, ...)
```
