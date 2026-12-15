import { askAgriMentorAi } from '../../server/ragService.js';

async function parseBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (typeof req.body === 'object') {
      return req.body;
    }
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  let body;
  try {
    body = await parseBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Dữ liệu JSON gửi lên không hợp lệ.' }));
    return;
  }

  try {
    const basicOnly = Boolean(body.basicOnly);
    const result = await askAgriMentorAi({
      question: body.question,
      cropId: body.cropId,
      cropName: body.cropName,
      cropAgeDays: body.cropAgeDays,
      targetStandard: body.targetStandard,
      region: body.region,
      terrain: body.terrain,
      capitalBudget: body.capitalBudget,
      areaHa: body.areaHa,
      fertilizerMethod: body.fertilizerMethod,
      cultivationMethod: body.cultivationMethod,
      phiStatus: body.phiStatus,
      imageDataUrl: basicOnly ? null : body.imageDataUrl,
      history: basicOnly ? [] : body.history,
      isAuthenticated: !basicOnly,
    });

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ...result,
        safetyLog: null,
        accessTier: basicOnly ? 'basic' : 'pro',
        runtime: 'vercel-serverless',
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        error: err?.message || 'Lỗi xử lý AI trên Vercel Serverless.',
      })
    );
  }
}
