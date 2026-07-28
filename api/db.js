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
  _schemaReady = true;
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
