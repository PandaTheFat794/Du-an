import {
  BANNED_CHEMICALS_CATALOG,
  BANNED_CHEMICAL_GROUPS,
} from '../src/data/bannedChemicals.js';

export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      total: BANNED_CHEMICALS_CATALOG.length,
      groups: BANNED_CHEMICAL_GROUPS,
      items: BANNED_CHEMICALS_CATALOG,
    })
  );
}
