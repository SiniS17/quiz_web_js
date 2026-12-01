# CLAUDE.md

## Project
Aviation Quiz App: Next.js (pages router) shell around a vanilla JS app in `public/js/`.
Quiz files are `.txt` in `public/list quizzes/`.

## Work log

### 2026-12-01: Admin mode for validation flags
Goal: only the owner sees the red/violet validation flags; regular users never do.

**How it works**
- Sign in at `/admin` (not linked publicly). Password = `ADMIN_PASSWORD` env var.
- `pages/api/admin.js` checks it and sets a signed, HttpOnly cookie (30 days).
  Changing the password signs out all sessions. No env var = no admin.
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
- Vercel: Project Settings → Environment Variables → `ADMIN_PASSWORD`, then redeploy.
- Replit: add `ADMIN_PASSWORD` in Secrets, then restart.
- Local: put `ADMIN_PASSWORD=...` in `.env.local` (never commit it).

**Limits**
- This hides the display, it is not data protection: `validation-cache.json` and the
  quiz files (including `@@` answers) are still publicly downloadable.
- No rate limit beyond a 1 s delay on wrong passwords, so use a long password.
