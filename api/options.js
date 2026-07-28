import { getSql, ensureSchema, getOverridesMap, applyOverrides } from './db.js';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  await ensureSchema();
  const sql = getSql();
  const overrides = await getOverridesMap(sql);
  const effective = applyOverrides(KEEPER_OPTIONS, overrides, { eligibleOnly: true });

  const stripped = {};
  for (const [team, players] of Object.entries(effective)) {
    stripped[team] = players.map(({ player, price }) => ({ player, price }));
  }

  return res.status(200).json(stripped);
}
