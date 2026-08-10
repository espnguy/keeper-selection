import { getSql, ensureSchema } from './db.js';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';
import { escapeHtml, fmtDate, getCurrentPicks } from './shared.js';

function renderPage({ currentPicks }) {
  const rows = currentPicks
    .map(({ teamName, pick }) => {
      const noPickYet = !pick;
      const keptNone = pick && pick.player_name === null;
      const label = noPickYet
        ? '<span class="muted">— no submission yet —</span>'
        : keptNone
        ? '<span class="muted">Keeping no player</span>'
        : `${escapeHtml(pick.player_name)} <span class="muted">($${pick.price})</span>`;
      const when = pick ? fmtDate(pick.created_at) : '';
      return `<tr>
        <td>${escapeHtml(teamName)}</td>
        <td>${label}</td>
        <td class="muted">${escapeHtml(when)}</td>
      </tr>`;
    })
    .join('\n');

  const submittedCount = currentPicks.filter((p) => p.pick).length;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Current Picks — Keeper Selection</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 16px; color: #1a1a1a; }
  h1 { margin-bottom: 4px; }
  p.subtitle { color: #555; margin-top: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e3e3e3; font-size: 14px; }
  th { background: #f5f5f5; }
  .muted { color: #777; }
  .back-link { display: inline-block; margin-top: 24px; color: #1e7e34; text-decoration: none; font-weight: 600; }
  .back-link:hover { text-decoration: underline; }
</style>
</head>
<body>
  <h1>Current Picks</h1>
  <p class="subtitle">${submittedCount} / ${currentPicks.length} teams submitted</p>
  <table>
    <thead><tr><th>Team</th><th>Pick</th><th>Last updated</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <a class="back-link" href="/">&larr; Back to keeper selection</a>
</body>
</html>`;
}

export default async function handler(req, res) {
  await ensureSchema();
  const sql = getSql();

  const currentPicks = await getCurrentPicks(sql, Object.keys(KEEPER_OPTIONS));

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(renderPage({ currentPicks }));
}
