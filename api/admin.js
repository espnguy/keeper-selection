import { getSql, ensureSchema, getSubmissionsOpen, setSubmissionsOpen } from './db.js';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';

const ET = 'America/New_York';

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtDate(d) {
  return new Date(d).toLocaleString('en-US', {
    timeZone: ET,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
}

async function getCurrentPicks(sql) {
  const rows = await sql`
    SELECT DISTINCT ON (team_name) team_name, player_name, price, created_at
    FROM keeper_submissions
    ORDER BY team_name, created_at DESC
  `;
  const byTeam = new Map(rows.map((r) => [r.team_name, r]));
  return Object.keys(KEEPER_OPTIONS)
    .sort()
    .map((team) => ({
      teamName: team,
      pick: byTeam.get(team) || null,
    }));
}

async function getHistory(sql) {
  return sql`
    SELECT team_name, player_name, price, ip_address, user_agent, created_at
    FROM keeper_submissions
    ORDER BY created_at DESC
  `;
}

function renderPage({ currentPicks, history, submissionsOpen }) {
  const picksRows = currentPicks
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

  const historyRows = history
    .map((row) => {
      const label =
        row.player_name === null
          ? '<span class="muted">Keeping no player</span>'
          : `${escapeHtml(row.player_name)} <span class="muted">($${row.price})</span>`;
      return `<tr>
        <td class="muted">${escapeHtml(fmtDate(row.created_at))}</td>
        <td>${escapeHtml(row.team_name)}</td>
        <td>${label}</td>
        <td class="muted">${escapeHtml(row.ip_address)}</td>
        <td class="muted small">${escapeHtml(row.user_agent)}</td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Keeper Admin</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 960px; margin: 40px auto; padding: 0 16px; color: #1a1a1a; }
  h1 { margin-bottom: 4px; }
  h2 { margin-top: 40px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e3e3e3; font-size: 14px; }
  th { background: #f5f5f5; }
  .muted { color: #777; }
  .small { font-size: 12px; max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .status-banner { padding: 12px 16px; border-radius: 8px; margin-top: 12px; font-weight: 600; }
  .status-open { background: #e6f4ea; color: #1e7e34; }
  .status-closed { background: #fdeaea; color: #b02a2a; }
  form { display: inline; }
  button { padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 600; }
  .btn-close { background: #b02a2a; color: white; }
  .btn-open { background: #1e7e34; color: white; }
</style>
</head>
<body>
  <h1>Keeper Selection — Admin</h1>
  <div class="status-banner ${submissionsOpen ? 'status-open' : 'status-closed'}">
    Submissions are currently ${submissionsOpen ? 'OPEN' : 'CLOSED'}
  </div>
  <form method="POST" action="/admin">
    <input type="hidden" name="action" value="toggle" />
    <button class="${submissionsOpen ? 'btn-close' : 'btn-open'}" type="submit">
      ${submissionsOpen ? 'Close submissions' : 'Reopen submissions'}
    </button>
  </form>
  <p><a href="/admin/players">Manage Players &rarr;</a></p>

  <h2>Current Picks (${currentPicks.filter((p) => p.pick).length} / ${currentPicks.length} teams submitted)</h2>
  <table>
    <thead><tr><th>Team</th><th>Pick</th><th>Last updated</th></tr></thead>
    <tbody>${picksRows}</tbody>
  </table>

  <h2>Full Submission History (${history.length} total)</h2>
  <table>
    <thead><tr><th>Timestamp</th><th>Team</th><th>Pick</th><th>IP</th><th>User agent</th></tr></thead>
    <tbody>${historyRows}</tbody>
  </table>
</body>
</html>`;
}

export default async function handler(req, res) {
  await ensureSchema();
  const sql = getSql();

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = Object.fromEntries(new URLSearchParams(body));
      } catch {
        body = {};
      }
    }
    if (body?.action === 'toggle') {
      const currentlyOpen = await getSubmissionsOpen(sql);
      await setSubmissionsOpen(sql, !currentlyOpen);
    }
    res.setHeader('Location', '/admin');
    return res.status(303).end();
  }

  const [currentPicks, history, submissionsOpen] = await Promise.all([
    getCurrentPicks(sql),
    getHistory(sql),
    getSubmissionsOpen(sql),
  ]);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(renderPage({ currentPicks, history, submissionsOpen }));
}
