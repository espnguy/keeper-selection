import { z } from 'zod';
import { getSql, ensureSchema, getSubmissionsOpen, clientIp, getOverridesMap, applyOverrides } from './db.js';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';

const SubmitSchema = z
  .object({
    teamName: z.string().min(1),
    playerName: z.union([z.string().min(1), z.null()]),
  })
  .strict();

function bad(res, status, message) {
  res.status(status).json({ error: message });
}

async function getCurrentPick(sql, teamName) {
  const rows = await sql`
    SELECT player_name, price, created_at
    FROM keeper_submissions
    WHERE team_name = ${teamName}
    ORDER BY created_at DESC
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    playerName: row.player_name,
    price: row.price,
    createdAt: row.created_at,
  };
}

export default async function handler(req, res) {
  await ensureSchema();
  const sql = getSql();

  if (req.method === 'GET') {
    const teamName = req.query?.team;
    if (!teamName || !KEEPER_OPTIONS[teamName]) {
      return bad(res, 400, 'Unknown team.');
    }
    const [currentPick, submissionsOpen] = await Promise.all([
      getCurrentPick(sql, teamName),
      getSubmissionsOpen(sql),
    ]);
    return res.status(200).json({ currentPick, submissionsOpen });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return bad(res, 405, 'Method not allowed.');
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return bad(res, 400, 'Invalid JSON body.');
    }
  }

  const parsed = SubmitSchema.safeParse(body);
  if (!parsed.success) {
    return bad(res, 400, 'Invalid request.');
  }
  const { teamName, playerName } = parsed.data;

  const options = KEEPER_OPTIONS[teamName];
  if (!options) {
    return bad(res, 400, 'Unknown team.');
  }

  const overrides = await getOverridesMap(sql);
  const effectiveOptions = applyOverrides(KEEPER_OPTIONS, overrides, { eligibleOnly: true })[teamName];

  let price = null;
  if (playerName !== null) {
    const match = effectiveOptions.find((o) => o.player === playerName);
    if (!match) {
      return bad(res, 400, 'That player is not an eligible keeper for this team.');
    }
    price = match.price;
  }

  const submissionsOpen = await getSubmissionsOpen(sql);
  if (!submissionsOpen) {
    return bad(res, 403, 'Keeper submissions are closed.');
  }

  const ip = clientIp(req);
  const userAgent = req.headers['user-agent'] || null;

  const rows = await sql`
    INSERT INTO keeper_submissions (team_name, player_name, price, ip_address, user_agent)
    VALUES (${teamName}, ${playerName}, ${price}, ${ip}, ${userAgent})
    RETURNING created_at
  `;

  return res.status(200).json({
    success: true,
    currentPick: { playerName, price, createdAt: rows[0].created_at },
  });
}
