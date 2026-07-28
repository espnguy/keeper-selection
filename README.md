# Keeper Selection

A small app for the league to pick next season's keeper. Each team picks their
team name from a dropdown, selects one eligible player to keep (or "Keep No
Player"), and submits. An admin report at `/admin` shows every team's current
pick plus the full submission history (timestamp, IP, user agent).

Eligible players and their keeper price come from
`data/keeperOptions.js`, generated from the season's transaction/draft/roster
analysis (see the `yahoo_fantasy` project). To refresh it for a future
season, regenerate that CSV and re-run `yahoo_fantasy/gen_keeper_data_js.py`.

## Local development

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL — see below
npm run dev             # Vite dev server on :5173, proxies /api and /admin to :3000
node server.js          # in a second terminal — the actual API/admin server on :3000
```

You need a real Postgres database for the submission flow and `/admin` to
work — a free [Neon](https://neon.tech) database (same as the sibling RSVP
project uses) or Railway's built-in Postgres both work. Paste the connection
string into `.env` as `DATABASE_URL`. Without it, the site itself still
loads and renders fine (team select, player list), but submitting a pick or
loading `/admin` returns a 500.

## Production build

```bash
npm run build   # outputs to dist/
npm start       # node server.js — serves dist/ + the API
```

## Deploying (Railway)

This repo includes `railway.toml` (`startCommand = "node server.js"`),
matching the sibling RSVP project's setup:

1. Create a new Railway project from this repo.
2. Add a Postgres plugin — Railway sets `DATABASE_URL` automatically.
3. Railway runs `npm install && npm run build` then `node server.js`.

## Notes on the current rules

- **No per-team PIN** — anyone can submit for any team from the dropdown
  (honor system, per league preference).
- **Resubmission is allowed** — a team can change their pick as many times
  as they want; `/admin` shows both the latest pick per team and the full
  history of every submission.
- **`/admin` has no login** — it's an unlisted URL, not password-protected.
  Use the "Close submissions" button there once picks are final; the public
  form then goes read-only.
