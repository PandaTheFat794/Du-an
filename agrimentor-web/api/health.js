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

  const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
  const envModel = (process.env.GEMINI_MODEL || '').trim();
  const geminiModel =
    envModel && envModel !== 'gemini-2.5-flash' && envModel !== 'gemini-2.5-flash-lite'
      ? envModel
      : 'gemini-3.8-flash';

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      service: 'agrimentor-vercel-api',
      runtime: 'vercel-serverless',
      geminiConfigured: Boolean(geminiApiKey),
      geminiModel,
      timestamp: new Date().toISOString(),
    })
  );
}
