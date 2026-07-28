import postgres from 'postgres';

let _sql;
let _schemaReady = false;

export function getSql() {
  if (_sql) return _sql;
  const conn =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL;
  if (!conn) {
    throw new Error('No DATABASE_URL set. Add a Postgres database (Railway/Neon) and set it locally in .env.');
  }
  _sql = postgres(conn);
  return _sql;
}

export async function ensureSchema() {
  if (_schemaReady) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS keeper_submissions (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      team_name TEXT NOT NULL,
      player_name TEXT,
      price INT,
      ip_address TEXT,
      user_agent TEXT
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS player_overrides (
      team_name TEXT NOT NULL,
      player_name TEXT NOT NULL,
      price INT NOT NULL,
      eligible BOOLEAN NOT NULL DEFAULT true,
      PRIMARY KEY (team_name, player_name)
    )
  `;
  _schemaReady = true;
}

function overrideKey(team, player) {
  return team + '::' + player;
}

export async function getOverridesMap(sql) {
  const rows = await sql`SELECT team_name, player_name, price, eligible FROM player_overrides`;
  const map = new Map();
  for (const row of rows) {
    map.set(overrideKey(row.team_name, row.player_name), { price: row.price, eligible: row.eligible });
  }
  return map;
}

export function applyOverrides(baseOptions, overridesMap, { eligibleOnly = false } = {}) {
  const result = {};
  for (const [team, players] of Object.entries(baseOptions)) {
    const list = [];
    for (const p of players) {
      const override = overridesMap.get(overrideKey(team, p.player));
      const eligible = override ? override.eligible : true;
      const price = override ? override.price : p.price;
      if (eligibleOnly && !eligible) continue;
      list.push({ player: p.player, price, eligible });
    }
    result[team] = list;
  }
  return result;
}

export async function saveOverride(sql, team, player, price, eligible, basePrice) {
  if (price === basePrice && eligible === true) {
    await sql`DELETE FROM player_overrides WHERE team_name = ${team} AND player_name = ${player}`;
    return;
  }
  await sql`
    INSERT INTO player_overrides (team_name, player_name, price, eligible)
    VALUES (${team}, ${player}, ${price}, ${eligible})
    ON CONFLICT (team_name, player_name) DO UPDATE SET price = EXCLUDED.price, eligible = EXCLUDED.eligible
  `;
}

export async function getSubmissionsOpen(sql) {
  const rows = await sql`SELECT value FROM app_settings WHERE key = 'submissions_open' LIMIT 1`;
  if (rows.length === 0) return true; // open by default until explicitly closed
  return rows[0].value !== 'false';
}

export async function setSubmissionsOpen(sql, open) {
  await sql`
    INSERT INTO app_settings (key, value) VALUES ('submissions_open', ${open ? 'true' : 'false'})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
}

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || null;
}
