# CLAUDE.md

## Project
Aviation Quiz App: Next.js (pages router) shell around a vanilla JS app in `public/js/`.
Quiz files are `.txt` in `public/list quizzes/`.

## Work log

### 2026-12-01: Admin mode for validation flags
Goal: only the owner sees the red/violet validation flags; regular users never do.

**How it works**
- Sign in at `/admin` (not linked publicly). Login `admin` / `admin` by default.
- `pages/api/admin.js` checks it and sets a signed, HttpOnly cookie (30 days).
  `ADMIN_USER` / `ADMIN_PASSWORD` env vars override the default. Changing either signs out all sessions.
- `public/js/modules/admin.js` asks the server on startup; `shouldShowViolation()`
  there is the only rule for showing flags.

**Files**
- New: `pages/admin.js`, `pages/api/admin.js`, `public/js/modules/admin.js`, `.gitignore`
- Changed: `public/js/main.js`, `public/js/config.js`,
  `public/js/modules/ui/navigation.js`, `public/js/modules/ui/quiz-display.js`

**Behavior**
- `VALIDATION_DISPLAY` now selects what the admin sees (both `true`).
- Users do not load the validation cache and can answer every question.
- Admin sees flagged questions blocked and excluded from scoring, as before with the config on.
- Files ending in ` (-).txt` stay unflagged, as before.

**Setup**
- None needed: deploy and sign in with `admin` / `admin`.
- To make it private, set `ADMIN_PASSWORD` (Vercel env vars, Replit Secrets or `.env.local`) and redeploy.

**Limits**
- This hides the display, it is not data protection: `validation-cache.json` and the
  quiz files (including `@@` answers) are still publicly downloadable.
- The default login is public and guessable: anyone who finds `/admin` can see the flags
  until `ADMIN_PASSWORD` is set. No rate limit beyond a 1 s delay on wrong logins.
