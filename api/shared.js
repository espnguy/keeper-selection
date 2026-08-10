const ET = 'America/New_York';

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function fmtDate(d) {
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

export async function getCurrentPicks(sql, teamNames) {
  const rows = await sql`
    SELECT DISTINCT ON (team_name) team_name, player_name, price, created_at
    FROM keeper_submissions
    ORDER BY team_name, created_at DESC
  `;
  const byTeam = new Map(rows.map((r) => [r.team_name, r]));
  return [...teamNames]
    .sort()
    .map((team) => ({
      teamName: team,
      pick: byTeam.get(team) || null,
    }));
}
