import { getSql, ensureSchema, getOverridesMap, applyOverrides, saveOverride } from './db.js';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderPage({ effective }) {
  const teams = Object.keys(KEEPER_OPTIONS).sort();
  let rowIndex = 0;
  const rowFields = [];

  const teamSections = teams
    .map((team) => {
      const rows = effective[team]
        .map((p) => {
          const i = rowIndex++;
          rowFields.push({ i, team, player: p.player });
          const overridden = p.price !== KEEPER_OPTIONS[team].find((o) => o.player === p.player).price || !p.eligible;
          return `<tr class="${overridden ? 'overridden' : ''}">
            <td>${escapeHtml(p.player)}</td>
            <td>
              <input type="hidden" name="team_${i}" value="${escapeHtml(team)}" />
              <input type="hidden" name="player_${i}" value="${escapeHtml(p.player)}" />
              <input type="number" min="0" step="1" name="price_${i}" value="${p.price}" />
            </td>
            <td>
              <input type="checkbox" name="eligible_${i}" ${p.eligible ? 'checked' : ''} />
            </td>
          </tr>`;
        })
        .join('\n');
      return `<h2>${escapeHtml(team)}</h2>
      <table>
        <thead><tr><th>Player</th><th>Price</th><th>Eligible</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Manage Players</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 960px; margin: 40px auto; padding: 0 16px; color: #1a1a1a; }
  h1 { margin-bottom: 4px; }
  h2 { margin-top: 32px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #e3e3e3; font-size: 14px; }
  th { background: #f5f5f5; }
  tr.overridden { background: #fff8e1; }
  input[type="number"] { width: 70px; }
  .top-nav { margin-bottom: 16px; }
  .top-nav a { color: #1e6fb0; text-decoration: none; }
  button { padding: 10px 20px; border-radius: 6px; border: none; cursor: pointer; font-weight: 600; background: #1e7e34; color: white; margin-top: 24px; }
</style>
</head>
<body>
  <div class="top-nav"><a href="/admin">&larr; Back to admin report</a></div>
  <h1>Manage Players</h1>
  <p>Rows highlighted in yellow have a manual override active. Set price back to the default and check Eligible to clear an override.</p>
  <form method="POST" action="/admin/players">
    ${teamSections}
    <button type="submit">Save Changes</button>
  </form>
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

    let i = 0;
    while (body[`team_${i}`] !== undefined) {
      const team = body[`team_${i}`];
      const player = body[`player_${i}`];
      const basePriceEntry = KEEPER_OPTIONS[team]?.find((o) => o.player === player);
      if (basePriceEntry) {
        const parsedPrice = parseInt(body[`price_${i}`], 10);
        const price = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : basePriceEntry.price;
        const eligible = body[`eligible_${i}`] !== undefined;
        await saveOverride(sql, team, player, price, eligible, basePriceEntry.price);
      }
      i++;
    }

    res.setHeader('Location', '/admin/players');
    return res.status(303).end();
  }

  const overrides = await getOverridesMap(sql);
  const effective = applyOverrides(KEEPER_OPTIONS, overrides, { eligibleOnly: false });

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(renderPage({ effective }));
}
