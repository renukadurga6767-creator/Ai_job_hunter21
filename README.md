# ApplyIQ

AI-powered resume builder, ATS score analyzer, application tracker, and auto-apply
assistant built for the Indian job market. React + Vite + Tailwind, with
Supabase for authentication and account data.

## Getting started

```bash
npm install
cp .env.example .env
```

Then open `.env` and add your keys:

```
VITE_OPENAI_API_KEY=sk-...
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

- OpenAI key: get one at https://platform.openai.com/api-keys. Without a key
  the app still runs — the resume builder, editor, tracker, and templates all
  work — but the AI-powered features (resume parsing from an upload, AI
  summary/skills enhancement, ATS deep scan, resume optimization, and
  auto-apply generation) will show an error until a key is set.
- Supabase URL/anon key: find these in your Supabase project under
  Settings → API. Use the **anon/public** key only — never the service_role
  key here. Without these set, sign-up/sign-in will show a configuration
  error instead of silently failing.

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

- **Authentication is real**, via Supabase (email + password only, no social
  login). `src/lib/supabaseClient.js` creates the client from your env vars;
  `src/lib/AuthContext.jsx` wraps `supabase.auth` (sign up, sign in, sign out,
  session restore, auth-state changes) behind the same `useAuth()` hook the
  rest of the app already used. `/builder`, `/resume-editor`, `/tracker`,
  `/auto-apply`, and `/account` require sign-in (see
  `src/components/auth/ProtectedRoute.jsx`); `/`, `/ats`, and `/pricing` stay
  public.
- **AI calls** go straight from the browser to the OpenAI API
  (`src/api/aiClient.js`) using your `VITE_OPENAI_API_KEY`. This is convenient
  for local/personal use, but it means the key is visible to anyone who opens
  devtools on your machine — don't deploy this build publicly with a real key
  baked in without adding a backend proxy first.
- **Resume file parsing** (PDF/DOCX/TXT) happens entirely client-side via
  PDF.js and Mammoth, loaded on demand (`src/lib/fileExtract.js`), then the
  extracted text is sent to the AI to structure into resume fields.
- **Resume drafts and the application tracker still use `localStorage`**
  per browser for now — that migration to Supabase is a separate follow-up
  phase, so no existing functionality was removed while auth was added.

## Project structure

```
src/
  api/            AI client (OpenAI wrapper)
  components/     UI building blocks (shadcn/ui-based) + feature components
    auth/         ProtectedRoute
  hooks/          Shared React hooks
  lib/            Auth context, Supabase client, resume state, templates, file extraction, utils
  pages/          Route-level pages (Landing, Login, ResumeBuilder, AtsAnalyzer, ...)
```
