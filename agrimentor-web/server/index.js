import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createDatabase,
  seedDatabase,
  hashPassword,
  verifyPassword,
  DEFAULT_DB_PATH,
} from './db.js';
import { askAgriMentorAi, getKnowledgeBase, upsertKnowledgeDoc } from './ragService.js';
import { BANNED_CHEMICALS_CATALOG, matchBannedChemical } from '../src/data/bannedChemicals.js';

const __serverDir = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__serverDir, '..', 'dist');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const ENV_PATH = path.resolve(__serverDir, '..', '.env');
if (fs.existsSync(ENV_PATH)) {
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const k = trimmed.slice(0, eqIdx).trim();
      const v = trimmed.slice(eqIdx + 1).trim();
      if (k && process.env[k] === undefined) {
        process.env[k] = v;
      }
    }
  }
}

const TOKEN_SECRET = process.env.AGRIMENTOR_SECRET || 'agrimentor_uet_nhom2_2026_secret';
const ADMIN_PASSCODE = process.env.AGRIMENTOR_ADMIN_PASSCODE || '2026';

function signToken(payload) {
  const data = { ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function toUserDto(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    identifier: row.identifier,
    organization: row.organization,
    region: row.region,
    specialty: row.specialty,
    plan: row.plan || (row.role === 'farmer' ? 'farmer_basic' : 'none'),
    createdAt: row.created_at,
  };
}

function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Dữ liệu gửi lên vượt quá giới hạn 5MB.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('JSON không hợp lệ.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-passcode',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  });
  res.end(body);
}

function getTodayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const CRITERIA_META = [
  { id: 'c1', weight: 12, mandatory: true },
  { id: 'c2', weight: 12, mandatory: true },
  { id: 'c3', weight: 12, mandatory: true },
  { id: 'c4', weight: 12, mandatory: true },
  { id: 'c5', weight: 12, mandatory: true },
  { id: 'c6', weight: 7, mandatory: false },
  { id: 'c7', weight: 7, mandatory: false },
  { id: 'c8', weight: 6, mandatory: false },
  { id: 'c9', weight: 3, mandatory: false },
  { id: 'c10', weight: 3, mandatory: false },
  { id: 'c11', weight: 3, mandatory: false },
  { id: 'c12', weight: 3, mandatory: false },
  { id: 'c13', weight: 4, mandatory: false },
  { id: 'c14', weight: 4, mandatory: false },
];

function inferExpertCategory(question = '') {
  const lower = String(question || '').toLowerCase();
  if (/thuốc|sâu|bệnh|bọ|đốm|nấm|sương mai|rầy|bvtv|ruồi/.test(lower)) {
    return 'Bảo vệ thực vật';
  }
  if (/đất|phân|đạm|urê|vôi|npk|ph|trichoderma/.test(lower)) {
    return 'Đất – Phân bón';
  }
  if (/thu hoạch|bảo quản|sơ chế|đóng thùng|rửa/.test(lower)) {
    return 'Sau thu hoạch';
  }
  if (/vietgap|asean|global|tcvn|qcvn|qr|mức 1|mức 2|kiểm định|mrl/.test(lower)) {
    return 'Tiêu chuẩn chất lượng';
  }
  return 'Trồng trọt';
}

function calculateDaysBetweenIso(isoDateStr) {
  if (!isoDateStr || !String(isoDateStr).includes('-')) return 0;
  const parts = String(isoDateStr).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const [y, m, d] = parts;
  const now = new Date();
  const target = new Date(y, m - 1, d);
  const ref = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.floor((ref.getTime() - target.getTime()) / 86400000));
}

function getFarmerLogs(db, userId = null) {
  if (userId && userId !== 'ACC-FARMER-01' && userId !== 'ACC-FARM-01') {
    return db
      .prepare('SELECT * FROM farming_logs WHERE user_id = ? ORDER BY date DESC, rowid DESC')
      .all(userId);
  }
  return db
    .prepare("SELECT * FROM farming_logs WHERE user_id IN ('ACC-FARMER-01', 'ACC-FARM-01') OR user_id IS NULL ORDER BY date DESC, rowid DESC")
    .all();
}

function getOrCreateFarmerPlot(db, user = null) {
  if (!user || user.role !== 'farmer') {
    return db.prepare('SELECT * FROM farms_plots WHERE id = ?').get('PLOT-01');
  }
  if (user.id === 'ACC-FARMER-01' || user.id === 'ACC-FARM-01') {
    return db.prepare('SELECT * FROM farms_plots WHERE id = ?').get('PLOT-01');
  }
  const existing = db.prepare('SELECT * FROM farms_plots WHERE user_id = ? LIMIT 1').get(user.id);
  if (existing) return existing;

  const plotId = `PLOT-${user.id}`;
  const farmName = user.organization ? `${user.fullName} — ${user.organization}` : user.fullName;
  const today = getTodayIso();
  db.prepare(`
    INSERT INTO farms_plots (id, user_id, farm_name, region, terrain, capital_budget, area_ha, crop_id, target_standard, planting_date, checked_ids_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    plotId,
    user.id,
    farmName,
    user.region || 'Đồng bằng sông Hồng',
    'Đất phù sa đồng bằng',
    '20 – 50 triệu đ/vụ',
    0.5,
    'rice',
    'VietGAP (TCVN 11892-1:2026)',
    today,
    '[]',
    today
  );
  return db.prepare('SELECT * FROM farms_plots WHERE id = ?').get(plotId);
}

function computeServerCompliance(db, userId = null) {
  const plot = userId
    ? db.prepare('SELECT checked_ids_json FROM farms_plots WHERE user_id = ? LIMIT 1').get(userId) ||
      db.prepare('SELECT checked_ids_json FROM farms_plots WHERE id = ?').get('PLOT-01')
    : db.prepare('SELECT checked_ids_json FROM farms_plots WHERE id = ?').get('PLOT-01');
  const checkedIds = plot ? JSON.parse(plot.checked_ids_json || '[]') : [];
  const mandatoryFailed = CRITERIA_META.filter((c) => c.mandatory && !checkedIds.includes(c.id));
  const totalScore = CRITERIA_META.reduce(
    (sum, c) => (checkedIds.includes(c.id) ? sum + c.weight : sum),
    0
  );

  const logs = getFarmerLogs(db, userId);
  const hasRiskyLog = logs.some((l) => Boolean(l.warning));
  const latestSpray = logs.find((l) => l.type === 'pesticide' && l.date);
  let phiValid = true;
  if (latestSpray) {
    const daysSinceLastSpray = calculateDaysBetweenIso(latestSpray.date);
    const requiredPhi = Number(latestSpray.phi_days) > 0 ? Number(latestSpray.phi_days) : 7;
    phiValid = daysSinceLastSpray >= requiredPhi;
  }

  return {
    checkedIds,
    mandatoryFailed,
    totalScore,
    phiValid,
    hasRiskyLog,
    qrUnlocked: mandatoryFailed.length === 0 && totalScore >= 80 && phiValid && !hasRiskyLog,
  };
}

const PLAN_ROLES = {
  farmer_basic: 'farmer',
  farmer_pro: 'farmer',
  enterprise: 'enterprise',
};

export function createApiServer({
  dbPath = process.env.AGRIMENTOR_DB_PATH || DEFAULT_DB_PATH,
  aiBasicDailyLimit = Number(process.env.AGRIMENTOR_AI_BASIC_DAILY_LIMIT) || 5,
} = {}) {
  if (dbPath && dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = createDatabase(dbPath);
  seedDatabase(db, false);

  const requireAuth = (req, res, allowedRoles = null) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const decoded = verifyToken(token);
    if (!decoded) {
      sendJson(res, 401, { error: 'Phiên đăng nhập hết hạn hoặc chưa đăng nhập.' });
      return null;
    }
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.sub);
    if (!userRow) {
      sendJson(res, 401, { error: 'Tài khoản không tồn tại.' });
      return null;
    }
    if (allowedRoles && !allowedRoles.includes(userRow.role)) {
      sendJson(res, 403, { error: `Vai trò "${userRow.role}" không có quyền thực hiện thao tác này.` });
      return null;
    }
    return toUserDto(userRow);
  };

  const getOptionalAuthUser = (req) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const decoded = verifyToken(token);
    if (!decoded) return null;
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.sub);
    return userRow ? toUserDto(userRow) : null;
  };

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-passcode',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      });
      res.end();
      return;
    }

    const reqUrl = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = reqUrl.pathname;

    try {
      // 1. Health check
      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          ok: true,
          db: 'sqlite',
          dbPath,
          geminiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
          geminiModel: (process.env.GEMINI_MODEL || '').trim() || 'gemini-3.8-flash',
        });
        return;
      }

      // 2. Auth: Register
      if (req.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const role = body.role;
        const fullName = String(body.fullName || '').trim();
        const identifier = String(body.identifier || '').trim().toLowerCase();
        const password = String(body.password || '');
        const organization = String(body.organization || '').trim();
        const region = String(body.region || 'Địa bàn thí điểm 1').trim();
        const specialty = String(body.specialty || '').trim();

        if (!['farmer', 'enterprise', 'expert'].includes(role)) {
          sendJson(res, 400, { error: 'Vai trò tài khoản không hợp lệ.' });
          return;
        }
        if (fullName.length < 2 || !identifier || password.length < 6) {
          sendJson(res, 400, { error: 'Vui lòng nhập họ tên, Email/SĐT và mật khẩu (≥ 6 ký tự).' });
          return;
        }
        const existing = db.prepare('SELECT id FROM users WHERE lower(identifier) = ?').get(identifier);
        if (existing) {
          sendJson(res, 409, { error: 'Email hoặc Số điện thoại này đã được đăng ký.' });
          return;
        }

        const id = `ACC-${Date.now().toString().slice(-6)}`;
        const createdAt = getTodayIso();
        const defaultPlan = role === 'farmer' ? 'farmer_basic' : 'none';
        db.prepare(`
          INSERT INTO users (id, role, full_name, identifier, organization, region, specialty, plan, password_hash, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, role, fullName, identifier, organization, region, specialty, defaultPlan, hashPassword(password), createdAt);

        const user = toUserDto(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
        if (role === 'farmer') {
          getOrCreateFarmerPlot(db, user);
        }

        const token = signToken({ sub: user.id, role: user.role });
        sendJson(res, 201, { user, token });
        return;
      }

      // 3. Auth: Login
      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const identifier = String(body.identifier || '').trim().toLowerCase();
        const password = String(body.password || '');
        const row = db.prepare('SELECT * FROM users WHERE lower(identifier) = ?').get(identifier);
        if (!row || !verifyPassword(password, row.password_hash)) {
          sendJson(res, 401, { error: 'Email/SĐT hoặc mật khẩu không chính xác.' });
          return;
        }
        const user = toUserDto(row);
        if (row.role === 'farmer') {
          getOrCreateFarmerPlot(db, user);
        }
        const token = signToken({ sub: user.id, role: user.role });
        sendJson(res, 200, { user, token });
        return;
      }

      // 4. Auth: Me
      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const user = requireAuth(req, res);
        if (!user) return;
        sendJson(res, 200, { user });
        return;
      }

      // 4b. Public Banned Chemicals Catalog
      if (req.method === 'GET' && pathname === '/api/banned-chemicals') {
        sendJson(res, 200, { items: BANNED_CHEMICALS_CATALOG });
        return;
      }

      // 4c. Subscription Plan (Demo mode instant switch)
      if (req.method === 'PUT' && pathname === '/api/me/plan') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        const planId = String(body.planId || '').trim();
        const requiredRole = PLAN_ROLES[planId];
        if (!requiredRole) {
          sendJson(res, 400, { error: 'Gói không hợp lệ.' });
          return;
        }
        if (user.role !== requiredRole) {
          sendJson(res, 403, {
            error:
              requiredRole === 'farmer'
                ? 'Gói này chỉ dành cho tài khoản Nông dân.'
                : 'Gói này chỉ dành cho tài khoản Doanh nghiệp.',
          });
          return;
        }
        db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(planId, user.id);
        const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        sendJson(res, 200, { user: toUserDto(updatedRow) });
        return;
      }

      // 5. Bootstrap snapshot from SQLite
      if (req.method === 'GET' && pathname === '/api/bootstrap') {
        const authUser = getOptionalAuthUser(req);
        const plot = getOrCreateFarmerPlot(db, authUser);
        const logs = getFarmerLogs(db, authUser?.role === 'farmer' ? authUser.id : 'ACC-FARMER-01').map((r) => ({
          id: r.id,
          farmId: r.farm_id || null,
          date: r.date,
          type: r.type,
          material: r.material,
          phiDays: r.phi_days,
          note: r.note,
          imageDataUrl: r.image_data_url,
          warning: r.warning,
          createdAt: r.created_at,
        }));
        const batches = db.prepare('SELECT * FROM supply_batches_qr ORDER BY rowid DESC').all().map((b) => ({
          code: b.code,
          secretPin: b.secret_pin,
          productName: b.product_name,
          farm: b.farm,
          region: b.region,
          standard: b.standard,
          harvestDate: b.harvest_date,
          lastSprayDate: b.last_spray_date,
          phiDaysRequired: b.phi_days_required,
          phiDaysActual: b.phi_days_actual,
          complianceScore: b.compliance_score,
          labStatus: b.lab_status,
          scanCount: b.scan_count,
          logs: JSON.parse(b.logs_json || '[]'),
        }));
        const farmListings = db.prepare('SELECT * FROM farm_listings ORDER BY rowid DESC').all().map((f) => ({
          id: f.id,
          batchCode: f.batch_code,
          farmName: f.farm_name,
          region: f.region,
          cropId: f.crop_id,
          cropName: f.crop_name,
          areaHa: f.area_ha,
          complianceScore: f.compliance_score,
          phiValid: Boolean(f.phi_valid),
          level2Status: f.level2_status,
          estimatedYield: f.estimated_yield,
        }));
        const demands = db.prepare('SELECT * FROM enterprise_demands ORDER BY rowid DESC').all().map((d) => ({
          id: d.id,
          company: d.company,
          crop: d.crop,
          volume: d.volume,
          standard: d.standard,
          region: d.region,
          priceRange: d.price_range,
          status: d.status || 'Đang mở',
          needsExpertMatch: Boolean(d.needs_expert_match),
          technicalNote: d.technical_note || '',
          createdAt: d.created_at,
        }));
        const tickets = db.prepare('SELECT * FROM expert_tickets ORDER BY rowid DESC').all().map((t) => ({
          id: t.id,
          farmer: t.farmer,
          crop: t.crop,
          question: t.question,
          category: t.category,
          status: t.status,
          slaHoursLeft: t.sla_hours_left,
          aiConfidence: t.ai_confidence,
          reply: t.reply,
          rating: t.rating,
          imageDataUrl: t.image_data_url,
          createdAt: t.created_at,
        }));
        const appointments = db.prepare('SELECT * FROM expert_appointments ORDER BY rowid DESC').all().map((a) => ({
          id: a.id,
          queueNumber: a.queue_number,
          farmer: a.farmer,
          category: a.category,
          date: a.date,
          timeSlot: a.time_slot,
          note: a.note,
          status: a.status,
          meetingLink: a.meeting_link || '',
        }));
        const level2Requests = db.prepare('SELECT * FROM compliance_level2_requests ORDER BY rowid DESC').all().map((r) => ({
          id: r.id,
          batchCode: r.batch_code,
          farmName: r.farm_name,
          cropName: r.crop_name,
          partnerId: r.partner_id,
          partnerName: r.partner_name,
          sampleTypes: JSON.parse(r.sample_types_json || '[]'),
          expectedDate: r.expected_date,
          status: r.status,
          resultNote: r.result_note,
          createdAt: r.created_at,
        }));
        const aiSafetyLogs = db.prepare('SELECT * FROM ai_conversations ORDER BY rowid DESC').all().map((l) => ({
          id: l.id,
          timestamp: l.timestamp,
          crop: l.crop,
          question: l.question,
          aiResponse: l.ai_response,
          riskLevel: l.risk_level,
          source: l.source,
          status: l.status,
        }));
        const cooperationOffers = db.prepare('SELECT * FROM enterprise_offers ORDER BY rowid DESC').all().map((o) => ({
          id: o.id,
          offerKey: o.offer_key,
          enterpriseUserId: o.enterprise_user_id,
          companyName: o.company_name,
          farmListingId: o.farm_listing_id,
          farmName: o.farm_name,
          batchCode: o.batch_code,
          cropName: o.crop_name,
          message: o.message,
          proposedPrice: o.proposed_price || '',
          proposedVolume: o.proposed_volume || '',
          recommendationId: o.recommendation_id || '',
          endorsedByExpert: o.endorsed_by_expert || '',
          expertNote: o.expert_note || '',
          status: o.status,
          createdAt: o.created_at,
        }));
        const sentOffers = cooperationOffers
          .filter((o) => o.status !== 'Đã hủy')
          .map((o) => o.offerKey);
        const expertRecommendations = db
          .prepare('SELECT * FROM expert_recommendations ORDER BY rowid DESC')
          .all()
          .map((r) => ({
            id: r.id,
            demandId: r.demand_id || '',
            demandCompany: r.demand_company,
            demandCrop: r.demand_crop || '',
            farmListingId: r.farm_listing_id,
            farmName: r.farm_name,
            batchCode: r.batch_code || '',
            cropName: r.crop_name || '',
            complianceScore: r.compliance_score || 0,
            level2Status: r.level2_status || '',
            expertUserId: r.expert_user_id || '',
            expertName: r.expert_name,
            expertSpecialty: r.expert_specialty || '',
            technicalNote: r.technical_note,
            suggestedVolume: r.suggested_volume || '',
            status: r.status,
            linkedOfferId: r.linked_offer_id || '',
            createdAt: r.created_at,
          }));
        const leadsRow = db.prepare('SELECT COUNT(*) AS cnt FROM contact_leads').get();
        const plotRows =
          authUser?.role === 'farmer'
            ? authUser.id === 'ACC-FARMER-01' || authUser.id === 'ACC-FARM-01'
              ? db.prepare("SELECT * FROM farms_plots WHERE user_id = ? OR id = 'PLOT-01' ORDER BY rowid DESC").all(authUser.id)
              : db.prepare('SELECT * FROM farms_plots WHERE user_id = ? ORDER BY rowid DESC').all(authUser.id)
            : plot
              ? [plot]
              : [];
        const savedFarmProfiles = plotRows.map((p) => ({
          id: p.id,
          farmName: p.farm_name,
          pucCode: p.puc_code || '',
          region: p.region,
          terrain: p.terrain || 'Đất phù sa đồng bằng',
          capitalBudget: p.capital_budget || '20 – 50 triệu đ/vụ',
          fertilizerMethod:
            p.fertilizer_method || 'Bón lót cải tạo đất (hữu cơ hoai + lân)',
          cultivationMethod:
            p.cultivation_method || 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)',
          areaHa: p.area_ha,
          cropId: p.crop_id,
          targetStandard: p.target_standard,
          plantingDate: p.planting_date,
        }));

        sendJson(res, 200, {
          farmProfile: plot
            ? {
                id: plot.id,
                farmName: plot.farm_name,
                pucCode: plot.puc_code || '',
                region: plot.region,
                terrain: plot.terrain || 'Đất phù sa đồng bằng',
                capitalBudget: plot.capital_budget || '20 – 50 triệu đ/vụ',
                fertilizerMethod:
                  plot.fertilizer_method || 'Bón lót cải tạo đất (hữu cơ hoai + lân)',
                cultivationMethod:
                  plot.cultivation_method || 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)',
                areaHa: plot.area_ha,
                cropId: plot.crop_id,
                targetStandard: plot.target_standard,
                plantingDate: plot.planting_date,
              }
            : null,
          savedFarmProfiles,
          checkedIds: plot ? JSON.parse(plot.checked_ids_json || '[]') : [],
          logs,
          batches,
          farmListings,
          demands,
          tickets,
          appointments,
          level2Requests,
          aiSafetyLogs,
          cooperationOffers,
          sentOffers,
          expertRecommendations,
          knowledgeDocs: getKnowledgeBase(),
          leadsCount: leadsRow.cnt,
        });
        return;
      }

      // 6. Landing Lead Form
      if (req.method === 'POST' && pathname === '/api/leads') {
        const body = await readJsonBody(req);
        if (!body.name || !body.phone) {
          sendJson(res, 400, { error: 'Vui lòng nhập họ tên và số điện thoại.' });
          return;
        }
        const id = `LEAD-${Date.now().toString().slice(-6)}`;
        db.prepare(`
          INSERT INTO contact_leads (id, name, company, phone, email, note, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(id, String(body.name).trim(), String(body.company || '').trim(), String(body.phone).trim(), String(body.email || '').trim(), String(body.note || '').trim(), getTodayIso());
        sendJson(res, 201, { ok: true, id });
        return;
      }

      // 7. Public QR Trace PIN Verification
      if (req.method === 'POST' && pathname === '/api/trace/verify-pin') {
        const body = await readJsonBody(req);
        const code = String(body.batchCode || '').trim();
        const pin = String(body.pin || '').trim();
        const batch = db.prepare('SELECT * FROM supply_batches_qr WHERE code = ?').get(code);
        if (!batch) {
          sendJson(res, 404, { error: 'Không tìm thấy mã lô hàng.' });
          return;
        }
        const nextScanCount = (batch.scan_count || 0) + 1;
        db.prepare('UPDATE supply_batches_qr SET scan_count = ? WHERE code = ?').run(nextScanCount, code);
        const valid = pin === batch.secret_pin;
        const suspicious = valid && nextScanCount > 5;
        sendJson(res, 200, {
          valid,
          suspicious,
          scanCount: nextScanCount,
        });
        return;
      }

      // 8. Farmer Profile & Checklist
      if (req.method === 'PUT' && pathname === '/api/farm/profile') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const profile = body.farmProfile || {};
        const requestedPlot = profile.id
          ? db.prepare('SELECT * FROM farms_plots WHERE id = ? AND user_id = ?').get(profile.id, user.id)
          : null;
        const currentPlot = requestedPlot || getOrCreateFarmerPlot(db, user);
        const checkedIds = Array.isArray(body.checkedIds)
          ? body.checkedIds
          : JSON.parse(currentPlot?.checked_ids_json || '[]');
        const fertilizerMethod = String(
          profile.fertilizerMethod ??
            currentPlot.fertilizer_method ??
            'Bón lót cải tạo đất (hữu cơ hoai + lân)'
        ).trim();
        const cultivationMethod = String(
          profile.cultivationMethod ??
            currentPlot.cultivation_method ??
            'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)'
        ).trim();
        db.prepare(`
          UPDATE farms_plots
          SET user_id = ?, farm_name = ?, puc_code = ?, region = ?, terrain = ?, capital_budget = ?, fertilizer_method = ?, cultivation_method = ?, area_ha = ?, crop_id = ?, target_standard = ?, planting_date = ?, checked_ids_json = ?, updated_at = ?
          WHERE id = ?
        `).run(
          user.id,
          profile.farmName || currentPlot.farm_name,
          String(profile.pucCode ?? currentPlot.puc_code ?? '').trim(),
          profile.region || currentPlot.region,
          profile.terrain || currentPlot.terrain || 'Đất phù sa đồng bằng',
          profile.capitalBudget || currentPlot.capital_budget || '20 – 50 triệu đ/vụ',
          fertilizerMethod,
          cultivationMethod,
          Number(profile.areaHa) || currentPlot.area_ha,
          profile.cropId || currentPlot.crop_id,
          profile.targetStandard || currentPlot.target_standard,
          profile.plantingDate || currentPlot.planting_date,
          JSON.stringify(checkedIds),
          getTodayIso(),
          currentPlot.id
        );
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/farm/profiles') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const profile = body.farmProfile || {};
        const plotId = `PLOT-${Date.now().toString().slice(-6)}`;
        const today = getTodayIso();
        const farmName = String(profile.farmName || user.fullName || 'Vườn canh tác mới').trim();
        const region = String(profile.region || user.region || 'Đồng bằng sông Hồng').trim();
        const terrain = String(profile.terrain || 'Đất phù sa đồng bằng').trim();
        const capitalBudget = String(profile.capitalBudget || '20 – 50 triệu đ/vụ').trim();
        const fertilizerMethod = String(
          profile.fertilizerMethod || 'Bón lót cải tạo đất (hữu cơ hoai + lân)'
        ).trim();
        const cultivationMethod = String(
          profile.cultivationMethod || 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)'
        ).trim();
        const areaHa = Number(profile.areaHa) || 0.5;
        const cropId = String(profile.cropId || 'rice').trim();
        const cropName = String(body.cropName || cropId).trim();
        const targetStandard = String(profile.targetStandard || 'VietGAP (TCVN 11892-1:2026)').trim();
        const plantingDate = String(profile.plantingDate || today).trim();

        db.prepare(`
          INSERT INTO farms_plots (id, user_id, farm_name, puc_code, region, terrain, capital_budget, fertilizer_method, cultivation_method, area_ha, crop_id, target_standard, planting_date, checked_ids_json, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          plotId,
          user.id,
          farmName,
          String(profile.pucCode || '').trim(),
          region,
          terrain,
          capitalBudget,
          fertilizerMethod,
          cultivationMethod,
          areaHa,
          cropId,
          targetStandard,
          plantingDate,
          '[]',
          today
        );

        const listingId = `FL-${Date.now().toString().slice(-6)}`;
        const batchCode = `AM-${cropId.toUpperCase().slice(0, 4)}-${today.slice(0, 4)}-${Date.now().toString().slice(-3)}`;
        const serverCompliance = computeServerCompliance(db, user.id);
        db.prepare(`
          INSERT INTO farm_listings (id, batch_code, farm_name, region, crop_id, crop_name, area_ha, compliance_score, phi_valid, level2_status, estimated_yield)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          listingId,
          batchCode,
          farmName,
          `${region} · ${terrain}`,
          cropId,
          cropName,
          areaHa,
          serverCompliance.totalScore,
          serverCompliance.phiValid ? 1 : 0,
          'Hồ sơ mới đăng ký',
          `${areaHa} ha · Vốn ${capitalBudget}`
        );

        const createdProfile = {
          id: plotId,
          farmName,
          pucCode: String(profile.pucCode || '').trim(),
          region,
          terrain,
          capitalBudget,
          fertilizerMethod,
          cultivationMethod,
          areaHa,
          cropId,
          targetStandard,
          plantingDate,
        };
        const createdListing = {
          id: listingId,
          batchCode,
          farmName,
          region: `${region} · ${terrain}`,
          cropId,
          cropName,
          areaHa,
          complianceScore: serverCompliance.totalScore,
          phiValid: serverCompliance.phiValid,
          level2Status: 'Hồ sơ mới đăng ký',
          estimatedYield: `${areaHa} ha · Vốn ${capitalBudget}`,
        };

        sendJson(res, 201, { ok: true, profile: createdProfile, listing: createdListing });
        return;
      }

      // 9. Farming Logs (POST / DELETE)
      if (req.method === 'POST' && pathname === '/api/logs') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        if (!body.material || !body.date || !body.type) {
          sendJson(res, 400, { error: 'Thiếu thông tin nhật ký bắt buộc.' });
          return;
        }
        if (body.type === 'harvest') {
          const compliance = computeServerCompliance(db, user.id);
          if (!compliance.phiValid) {
            sendJson(res, 400, {
              error: 'Chưa đủ thời gian cách ly PHI — hệ thống khóa ghi hoạt động Thu hoạch.',
            });
            return;
          }
        }
        const id = `LOG-${Date.now().toString().slice(-6)}`;
        const createdAt = body.createdAt || `${body.date} 08:00`;
        const bannedCheck = matchBannedChemical(`${body.material || ''} ${body.note || ''}`);
        const resolvedWarning =
          body.warning ||
          (bannedCheck
            ? `Phát hiện vật tư rủi ro/cấm: ${bannedCheck.item.name} (${bannedCheck.item.legalBasis})`
            : null);
        db.prepare(`
          INSERT INTO farming_logs (id, user_id, farm_id, date, type, material, phi_days, note, image_data_url, warning, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          user.id,
          body.farmId || null,
          body.date,
          body.type,
          String(body.material).trim(),
          Number(body.phiDays) || 0,
          String(body.note || '').trim(),
          body.imageDataUrl || null,
          resolvedWarning,
          createdAt
        );
        sendJson(res, 201, {
          log: {
            id,
            farmId: body.farmId || null,
            date: body.date,
            type: body.type,
            material: String(body.material).trim(),
            phiDays: Number(body.phiDays) || 0,
            note: String(body.note || '').trim(),
            imageDataUrl: body.imageDataUrl || null,
            warning: resolvedWarning,
            createdAt,
          },
        });
        return;
      }

      if (req.method === 'PUT' && pathname.startsWith('/api/logs/')) {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const id = decodeURIComponent(pathname.slice('/api/logs/'.length));
        const existing =
          user.id === 'ACC-FARMER-01' || user.id === 'ACC-FARM-01'
            ? db.prepare('SELECT * FROM farming_logs WHERE id = ? AND (user_id = ? OR user_id IS NULL)').get(id, user.id)
            : db.prepare('SELECT * FROM farming_logs WHERE id = ? AND user_id = ?').get(id, user.id);
        if (!existing) {
          sendJson(res, 404, { error: 'Không tìm thấy dòng nhật ký.' });
          return;
        }
        const createdTime = new Date(String(existing.created_at || existing.date).replace(' ', 'T')).getTime();
        if (Number.isFinite(createdTime) && Date.now() - createdTime > 24 * 60 * 60 * 1000) {
          sendJson(res, 403, { error: 'Chỉ được chỉnh sửa nhật ký trong vòng 24 giờ kể từ lúc tạo.' });
          return;
        }
        const body = await readJsonBody(req);
        if (!body.material || !body.date || !body.type) {
          sendJson(res, 400, { error: 'Thiếu thông tin nhật ký bắt buộc.' });
          return;
        }
        const history = (() => {
          try {
            return existing.edit_history_json ? JSON.parse(existing.edit_history_json) : [];
          } catch {
            return [];
          }
        })();
        const nowIso = new Date().toISOString();
        history.push({
          editedAt: nowIso,
          prevDate: existing.date,
          prevType: existing.type,
          prevMaterial: existing.material,
          prevPhiDays: Number(existing.phi_days) || 0,
          prevNote: existing.note || '',
        });
        const bannedCheck = matchBannedChemical(`${body.material || ''} ${body.note || ''}`);
        const resolvedWarning =
          body.warning ||
          (bannedCheck
            ? `Phát hiện vật tư rủi ro/cấm: ${bannedCheck.item.name} (${bannedCheck.item.legalBasis})`
            : null);
        db.prepare(`
          UPDATE farming_logs
          SET date = ?, type = ?, material = ?, phi_days = ?, note = ?, warning = ?, updated_at = ?, edit_history_json = ?
          WHERE id = ?
        `).run(
          body.date,
          body.type,
          String(body.material).trim(),
          Number(body.phiDays) || 0,
          String(body.note || '').trim(),
          resolvedWarning,
          nowIso,
          JSON.stringify(history),
          id
        );
        sendJson(res, 200, {
          log: {
            id,
            farmId: existing.farm_id || null,
            date: body.date,
            type: body.type,
            material: String(body.material).trim(),
            phiDays: Number(body.phiDays) || 0,
            note: String(body.note || '').trim(),
            imageDataUrl: existing.image_data_url || null,
            warning: resolvedWarning,
            createdAt: existing.created_at,
            updatedAt: nowIso,
            editHistory: history,
          },
        });
        return;
      }

      if (req.method === 'DELETE' && pathname.startsWith('/api/logs/')) {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const id = decodeURIComponent(pathname.slice('/api/logs/'.length));
        if (user.id === 'ACC-FARMER-01' || user.id === 'ACC-FARM-01') {
          db.prepare('DELETE FROM farming_logs WHERE id = ? AND (user_id = ? OR user_id IS NULL)').run(id, user.id);
        } else {
          db.prepare('DELETE FROM farming_logs WHERE id = ? AND user_id = ?').run(id, user.id);
        }
        sendJson(res, 200, { ok: true, id });
        return;
      }

      // 10. Publish QR Batch (Farmer)
      if (req.method === 'POST' && pathname === '/api/batches') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const batch = body.batch;
        const listingMeta = body.listingMeta || {};
        if (!batch || !batch.code) {
          sendJson(res, 400, { error: 'Thiếu thông tin lô hàng.' });
          return;
        }
        const serverCompliance = computeServerCompliance(db, user.id);
        if (serverCompliance.mandatoryFailed.length > 0) {
          sendJson(res, 400, { error: 'Vi phạm tiêu chí bắt buộc (điểm liệt) — hệ thống khóa xuất QR.' });
          return;
        }
        if (serverCompliance.hasRiskyLog) {
          sendJson(res, 400, { error: 'Nhật ký đang có bản ghi vật tư cấm/ngoài danh mục — hệ thống khóa xuất QR.' });
          return;
        }
        if (!serverCompliance.phiValid) {
          sendJson(res, 400, { error: 'Chưa đủ thời gian cách ly (PHI) từ lần phun thuốc gần nhất — hệ thống khóa xuất QR.' });
          return;
        }
        if (serverCompliance.totalScore < 80) {
          sendJson(res, 400, { error: `Điểm Sơ kiểm Mức 1 hiện tại (${serverCompliance.totalScore}%) chưa đạt ngưỡng ≥ 80%.` });
          return;
        }

        db.prepare(`
          INSERT INTO supply_batches_qr (code, secret_pin, product_name, farm, region, standard, harvest_date, last_spray_date, phi_days_required, phi_days_actual, compliance_score, lab_status, scan_count, logs_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          batch.code,
          batch.secretPin,
          batch.productName,
          batch.farm,
          batch.region,
          batch.standard,
          batch.harvestDate,
          batch.lastSprayDate,
          Number(batch.phiDaysRequired) || 7,
          Number(batch.phiDaysActual) || 0,
          Number(batch.complianceScore) || 80,
          batch.labStatus,
          0,
          JSON.stringify(batch.logs || [])
        );

        const listingId = `FL-${Date.now().toString().slice(-6)}`;
        db.prepare(`
          INSERT INTO farm_listings (id, batch_code, farm_name, region, crop_id, crop_name, area_ha, compliance_score, phi_valid, level2_status, estimated_yield)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          listingId,
          batch.code,
          batch.farm,
          batch.region,
          listingMeta.cropId || 'rice',
          listingMeta.cropName || batch.productName,
          Number(listingMeta.areaHa) || 0.5,
          Number(batch.complianceScore) || 80,
          1,
          'Chờ lấy mẫu Mức 2',
          'Lô vừa mở khóa QR'
        );

        sendJson(res, 201, { ok: true, batch, listingId, userId: user.id });
        return;
      }

      // 11. Expert Tickets (Create / Reply / Rate)
      if (req.method === 'POST' && pathname === '/api/tickets') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const count = db.prepare('SELECT COUNT(*) AS cnt FROM expert_tickets').get().cnt;
        const id = `TK-${105 + count}`;
        const createdAt = getTodayIso();
        const category = String(body.category || '').trim() || inferExpertCategory(body.question);
        db.prepare(`
          INSERT INTO expert_tickets (id, farmer, crop, question, category, status, sla_hours_left, ai_confidence, reply, rating, image_data_url, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          body.farmer || user.fullName,
          body.crop || 'Cây lúa',
          body.question || 'Cần tư vấn trực tiếp',
          category,
          'Chờ chuyên gia',
          24,
          'Cần chuyên gia xác minh',
          '',
          null,
          body.imageDataUrl || null,
          createdAt
        );
        sendJson(res, 201, {
          ticket: {
            id,
            farmer: body.farmer || user.fullName,
            crop: body.crop || 'Cây lúa',
            question: body.question || 'Cần tư vấn trực tiếp',
            category,
            status: 'Chờ chuyên gia',
            slaHoursLeft: 24,
            aiConfidence: 'Cần chuyên gia xác minh',
            reply: '',
            rating: null,
            imageDataUrl: body.imageDataUrl || null,
            createdAt,
          },
        });
        return;
      }

      const replyMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/reply$/);
      if (req.method === 'PATCH' && replyMatch) {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        const id = decodeURIComponent(replyMatch[1]);
        const body = await readJsonBody(req);
        if (!body.reply) {
          sendJson(res, 400, { error: 'Vui lòng nhập nội dung phản hồi.' });
          return;
        }
        db.prepare('UPDATE expert_tickets SET status = ?, sla_hours_left = 0, reply = ? WHERE id = ?')
          .run('Đã trả lời', String(body.reply).trim(), id);
        sendJson(res, 200, { ok: true, id });
        return;
      }

      const rateMatch = pathname.match(/^\/api\/tickets\/([^/]+)\/rate$/);
      if (req.method === 'PATCH' && rateMatch) {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const id = decodeURIComponent(rateMatch[1]);
        const body = await readJsonBody(req);
        const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
        db.prepare('UPDATE expert_tickets SET rating = ? WHERE id = ?').run(rating, id);
        sendJson(res, 200, { ok: true, id, rating });
        return;
      }

      // 12. Appointments (Create / Confirm)
      if (req.method === 'POST' && pathname === '/api/appointments') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const count = db.prepare('SELECT COUNT(*) AS cnt FROM expert_appointments').get().cnt;
        const id = `LH-${String(count + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`;
        const queueNumber = body.queueNumber || `STT #${String(count + 1).padStart(2, '0')}`;
        db.prepare(`
          INSERT INTO expert_appointments (id, queue_number, farmer, category, date, time_slot, note, status, meeting_link)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, queueNumber, body.farmer || user.fullName, body.category, body.date, body.timeSlot, body.note || '', 'Chờ xác nhận', '');
        sendJson(res, 201, {
          appointment: {
            id,
            queueNumber,
            farmer: body.farmer || user.fullName,
            category: body.category,
            date: body.date,
            timeSlot: body.timeSlot,
            note: body.note || '',
            status: 'Chờ xác nhận',
            meetingLink: '',
          },
        });
        return;
      }

      const confirmApptMatch = pathname.match(/^\/api\/appointments\/([^/]+)\/confirm$/);
      if (req.method === 'PATCH' && confirmApptMatch) {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        const id = decodeURIComponent(confirmApptMatch[1]);
        const meetingLink = `https://meet.jit.si/AgriMentor-${id.replace(/[^a-zA-Z0-9]/g, '')}`;
        db.prepare('UPDATE expert_appointments SET status = ?, meeting_link = ? WHERE id = ?').run('Đã xác nhận', meetingLink, id);
        sendJson(res, 200, { ok: true, id, meetingLink });
        return;
      }

      // 13. Level 2 Compliance Requests (Farmer or Enterprise verification)
      if (req.method === 'POST' && pathname === '/api/level2') {
        const user = requireAuth(req, res, ['farmer', 'enterprise']);
        if (!user) return;
        const body = await readJsonBody(req);
        const count = db.prepare('SELECT COUNT(*) AS cnt FROM compliance_level2_requests').get().cnt;
        const id = `KD-${202 + count}-${Date.now().toString().slice(-3)}`;
        const createdAt = getTodayIso();
        const resultNote =
          String(body.resultNote || '').trim() ||
          (user.role === 'enterprise'
            ? `Yêu cầu xác minh Mức 2 từ Doanh nghiệp: ${user.organization || user.fullName}`
            : '');
        db.prepare(`
          INSERT INTO compliance_level2_requests (id, batch_code, farm_name, crop_name, partner_id, partner_name, sample_types_json, expected_date, status, result_note, created_at, sample_weight, delivery_method)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          body.batchCode,
          body.farmName || user.fullName,
          body.cropName || 'Cây lúa',
          body.partnerId || 'lab1',
          body.partnerName || 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
          JSON.stringify(body.sampleTypes || ['Nông sản (dư lượng MRL)']),
          body.expectedDate || createdAt,
          'Chờ tiếp nhận',
          resultNote,
          createdAt,
          String(body.sampleWeight || '').trim(),
          String(body.deliveryMethod || '').trim()
        );
        sendJson(res, 201, {
          request: {
            id,
            batchCode: body.batchCode,
            farmName: body.farmName || user.fullName,
            cropName: body.cropName || 'Cây lúa',
            partnerId: body.partnerId || 'lab1',
            partnerName: body.partnerName || 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
            sampleTypes: body.sampleTypes || ['Nông sản (dư lượng MRL)'],
            expectedDate: body.expectedDate || createdAt,
            status: 'Chờ tiếp nhận',
            resultNote,
            createdAt,
            sampleWeight: String(body.sampleWeight || '').trim(),
            deliveryMethod: String(body.deliveryMethod || '').trim(),
          },
        });
        return;
      }

      const l2StatusMatch = pathname.match(/^\/api\/level2\/([^/]+)\/status$/);
      if (req.method === 'PATCH' && l2StatusMatch) {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        if (req.headers['x-admin-passcode'] !== ADMIN_PASSCODE) {
          sendJson(res, 403, { error: 'Thiếu hoặc sai passcode Admin 2 lớp.' });
          return;
        }
        const id = decodeURIComponent(l2StatusMatch[1]);
        const body = await readJsonBody(req);
        const nextStatus = String(body.status || '').trim();
        const reqRow = db.prepare('SELECT * FROM compliance_level2_requests WHERE id = ?').get(id);
        if (!reqRow) {
          sendJson(res, 404, { error: 'Không tìm thấy tờ khai.' });
          return;
        }
        db.prepare('UPDATE compliance_level2_requests SET status = ? WHERE id = ?').run(nextStatus, id);

        const labSummary =
          nextStatus === 'Đạt chuẩn MRL'
            ? 'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)'
            : `Kiểm định Mức 2: ${nextStatus}`;
        db.prepare('UPDATE supply_batches_qr SET lab_status = ? WHERE code = ?').run(labSummary, reqRow.batch_code);
        db.prepare('UPDATE farm_listings SET level2_status = ? WHERE batch_code = ?').run(nextStatus, reqRow.batch_code);
        sendJson(res, 200, { ok: true, id, status: nextStatus, batchCode: reqRow.batch_code });
        return;
      }

      // 14. AI Chat (Public basic mode for guests, quota-limited basic for farmer_basic, full RAG + Gemini for Pro/Enterprise/Expert) & AI Safety Logs
      if (req.method === 'POST' && pathname === '/api/ai/chat') {
        const user = getOptionalAuthUser(req);
        const body = await readJsonBody(req);
        const basicOnly = Boolean(body.basicOnly);
        const isBasicFarmer =
          !basicOnly && Boolean(user) && user.role === 'farmer' && user.plan !== 'farmer_pro';
        const fullAccess = !basicOnly && Boolean(user) && !isBasicFarmer;
        const today = getTodayIso();

        if (isBasicFarmer) {
          const usageRow = db
            .prepare('SELECT count FROM ai_usage WHERE user_id = ? AND usage_date = ?')
            .get(user.id, today);
          const used = usageRow ? Number(usageRow.count) : 0;
          if (used >= aiBasicDailyLimit) {
            sendJson(res, 200, {
              limitReached: true,
              answer: null,
              error: `Gói Nông dân Cơ bản đã dùng hết ${aiBasicDailyLimit}/${aiBasicDailyLimit} lượt hỏi AI hôm nay. Nâng cấp Nông dân Pro để hỏi AI không giới hạn, phân tích ảnh và ưu tiên phản hồi nhanh.`,
              accessTier: 'basic',
              remaining: 0,
              dailyLimit: aiBasicDailyLimit,
              plan: user.plan,
            });
            return;
          }
        }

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
          imageDataUrl: fullAccess ? body.imageDataUrl : null,
          history: fullAccess ? body.history : [],
          isAuthenticated: fullAccess,
        });

        let remaining = null;
        if (isBasicFarmer) {
          db.prepare(`
            INSERT INTO ai_usage (user_id, usage_date, count)
            VALUES (?, ?, 1)
            ON CONFLICT(user_id, usage_date) DO UPDATE SET count = count + 1
          `).run(user.id, today);
          const updatedUsage = db
            .prepare('SELECT count FROM ai_usage WHERE user_id = ? AND usage_date = ?')
            .get(user.id, today);
          const newCount = updatedUsage ? Number(updatedUsage.count) : 1;
          remaining = Math.max(0, aiBasicDailyLimit - newCount);
        }

        let safetyLog = null;
        if (user && result.riskLevel !== 'Thấp') {
          const id = `AI-LOG-${Date.now().toString().slice(-6)}`;
          const now = new Date();
          const timestamp = `${getTodayIso()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const status = result.riskLevel === 'Cao' ? 'Cảnh báo - Chờ rà soát' : 'Đã ghi nhận';
          db.prepare(`
            INSERT INTO ai_conversations (id, crop, question, ai_response, risk_level, source, status, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            id,
            body.cropName || 'Cây lúa',
            String(body.question || 'Ảnh cây trồng').trim(),
            result.answer,
            result.riskLevel,
            result.source,
            status,
            timestamp
          );
          safetyLog = {
            id,
            crop: body.cropName || 'Cây lúa',
            question: String(body.question || 'Ảnh cây trồng').trim(),
            aiResponse: result.answer,
            riskLevel: result.riskLevel,
            source: result.source,
            status,
            timestamp,
          };
        }

        sendJson(res, 200, {
          ...result,
          safetyLog,
          userId: user?.id || null,
          accessTier: fullAccess ? 'pro' : 'basic',
          remaining,
          dailyLimit: isBasicFarmer ? aiBasicDailyLimit : null,
          plan: user?.plan || null,
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/ai-logs') {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const body = await readJsonBody(req);
        const id = `AI-LOG-${Date.now().toString().slice(-6)}`;
        const now = new Date();
        const timestamp = `${getTodayIso()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const status = body.riskLevel === 'Cao' ? 'Cảnh báo - Chờ rà soát' : 'Đã ghi nhận';
        db.prepare(`
          INSERT INTO ai_conversations (id, crop, question, ai_response, risk_level, source, status, timestamp)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, body.crop || '', body.question || '', body.aiResponse || '', body.riskLevel || 'Trung bình', body.source || '', status, timestamp);
        sendJson(res, 201, {
          log: { id, crop: body.crop, question: body.question, aiResponse: body.aiResponse, riskLevel: body.riskLevel, source: body.source, status, timestamp },
        });
        return;
      }

      const aiLogMatch = pathname.match(/^\/api\/ai-logs\/([^/]+)$/);
      if (req.method === 'PATCH' && aiLogMatch) {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        if (req.headers['x-admin-passcode'] !== ADMIN_PASSCODE) {
          sendJson(res, 403, { error: 'Thiếu hoặc sai passcode Admin 2 lớp.' });
          return;
        }
        const id = decodeURIComponent(aiLogMatch[1]);
        const body = await readJsonBody(req);
        const nextStatus = String(body.status || 'Đã rà soát');
        const logRow = db.prepare('SELECT * FROM ai_conversations WHERE id = ?').get(id);
        db.prepare('UPDATE ai_conversations SET status = ? WHERE id = ?').run(nextStatus, id);

        let createdTicket = null;
        if (nextStatus === 'Đã ẩn & Chuyển chuyên gia' && logRow) {
          const ticketCount = db.prepare('SELECT COUNT(*) AS cnt FROM expert_tickets').get().cnt;
          const ticketId = `TK-${105 + ticketCount}`;
          const createdAt = getTodayIso();
          const category = inferExpertCategory(logRow.question);
          db.prepare(`
            INSERT INTO expert_tickets (id, farmer, crop, question, category, status, sla_hours_left, ai_confidence, reply, rating, image_data_url, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            ticketId,
            'Chuyển từ Nhật ký an toàn AI',
            logRow.crop || 'Cây trồng thí điểm',
            logRow.question,
            category,
            'Chờ chuyên gia',
            24,
            'Cảnh báo an toàn AI (Admin chuyển)',
            '',
            null,
            null,
            createdAt
          );
          createdTicket = {
            id: ticketId,
            farmer: 'Chuyển từ Nhật ký an toàn AI',
            crop: logRow.crop || 'Cây trồng thí điểm',
            question: logRow.question,
            category,
            status: 'Chờ chuyên gia',
            slaHoursLeft: 24,
            aiConfidence: 'Cảnh báo an toàn AI (Admin chuyển)',
            reply: '',
            rating: null,
            imageDataUrl: null,
            createdAt,
          };
        }

        sendJson(res, 200, { ok: true, id, createdTicket });
        return;
      }

      // 15. Enterprise Demands, Offers & Expert Recommendations Bridge
      if (req.method === 'POST' && pathname === '/api/demands') {
        const user = requireAuth(req, res, ['enterprise']);
        if (!user) return;
        const body = await readJsonBody(req);
        if (!body.company || !body.volume) {
          sendJson(res, 400, { error: 'Vui lòng nhập tên doanh nghiệp và sản lượng cần mua.' });
          return;
        }
        const id = `d-${Date.now().toString().slice(-6)}`;
        const createdAt = getTodayIso();
        const needsExpertMatch = body.needsExpertMatch ? 1 : 0;
        const technicalNote = String(body.technicalNote || '').trim();
        const status = 'Đang mở';
        db.prepare(`
          INSERT INTO enterprise_demands (id, company, crop, volume, standard, region, price_range, status, needs_expert_match, technical_note, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          String(body.company).trim(),
          String(body.crop || 'Cây lúa'),
          String(body.volume).trim(),
          String(body.standard || 'VietGAP + Sơ kiểm Mức 1 ≥ 80%'),
          String(body.region || 'Đồng bằng sông Hồng'),
          String(body.priceRange || 'Thỏa thuận'),
          status,
          needsExpertMatch,
          technicalNote,
          createdAt
        );
        sendJson(res, 201, {
          demand: {
            id,
            company: String(body.company).trim(),
            crop: String(body.crop || 'Cây lúa'),
            volume: String(body.volume).trim(),
            standard: String(body.standard || 'VietGAP + Sơ kiểm Mức 1 ≥ 80%'),
            region: String(body.region || 'Đồng bằng sông Hồng'),
            priceRange: String(body.priceRange || 'Thỏa thuận'),
            status,
            needsExpertMatch: Boolean(needsExpertMatch),
            technicalNote,
            createdAt,
          },
        });
        return;
      }

      const demandPatchMatch = pathname.match(/^\/api\/demands\/([^/]+)$/);
      if (req.method === 'PATCH' && demandPatchMatch) {
        const user = requireAuth(req, res, ['enterprise']);
        if (!user) return;
        const id = decodeURIComponent(demandPatchMatch[1]);
        const existing = db.prepare('SELECT * FROM enterprise_demands WHERE id = ?').get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Không tìm thấy nhu cầu thu mua.' });
          return;
        }
        const body = await readJsonBody(req);
        const nextStatus =
          body.status !== undefined ? String(body.status).trim() : existing.status || 'Đang mở';
        if (!['Đang mở', 'Đã đủ nguồn cung'].includes(nextStatus)) {
          sendJson(res, 400, { error: 'Trạng thái nhu cầu không hợp lệ.' });
          return;
        }
        const nextNeedsMatch =
          body.needsExpertMatch !== undefined
            ? body.needsExpertMatch
              ? 1
              : 0
            : existing.needs_expert_match;
        const nextTechNote =
          body.technicalNote !== undefined
            ? String(body.technicalNote).trim()
            : existing.technical_note || '';
        db.prepare(
          'UPDATE enterprise_demands SET status = ?, needs_expert_match = ?, technical_note = ? WHERE id = ?'
        ).run(nextStatus, nextNeedsMatch, nextTechNote, id);
        sendJson(res, 200, {
          ok: true,
          demand: {
            id: existing.id,
            company: existing.company,
            crop: existing.crop,
            volume: existing.volume,
            standard: existing.standard,
            region: existing.region,
            priceRange: existing.price_range,
            status: nextStatus,
            needsExpertMatch: Boolean(nextNeedsMatch),
            technicalNote: nextTechNote,
            createdAt: existing.created_at,
          },
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/offers') {
        const user = requireAuth(req, res, ['enterprise']);
        if (!user) return;
        const body = await readJsonBody(req);
        const offerKey = String(body.offerKey || '').trim();
        if (!offerKey) {
          sendJson(res, 400, { error: 'Thiếu mã đề nghị.' });
          return;
        }
        const companyName = String(body.companyName || user.organization || user.fullName).trim();
        const farmListingId = String(body.farmListingId || '').trim();
        const farmName = String(body.farmName || 'Vùng trồng đạt chuẩn').trim();
        const batchCode = String(body.batchCode || '').trim();
        const cropName = String(body.cropName || '').trim();
        const message = String(body.message || 'Đề nghị hợp tác thu mua theo tiêu chuẩn Sơ kiểm Mức 1.').trim();
        const proposedPrice = String(body.proposedPrice || '').trim();
        const proposedVolume = String(body.proposedVolume || '').trim();
        const recommendationId = String(body.recommendationId || '').trim();
        const endorsedByExpert = String(body.endorsedByExpert || '').trim();
        const expertNote = String(body.expertNote || '').trim();

        const existing = db.prepare('SELECT * FROM enterprise_offers WHERE offer_key = ?').get(offerKey);
        if (existing) {
          if (existing.status === 'Đã hủy' || existing.status === 'Đã từ chối') {
            const nextStatus = 'Chờ nông dân phản hồi';
            const updatedAt = getTodayIso();
            db.prepare(`
              UPDATE enterprise_offers
              SET enterprise_user_id = ?, company_name = ?, farm_listing_id = ?, farm_name = ?, batch_code = ?, crop_name = ?, message = ?, proposed_price = ?, proposed_volume = ?, recommendation_id = ?, endorsed_by_expert = ?, expert_note = ?, status = ?, created_at = ?
              WHERE id = ?
            `).run(
              user.id,
              companyName,
              farmListingId || existing.farm_listing_id,
              farmName || existing.farm_name,
              batchCode || existing.batch_code,
              cropName || existing.crop_name,
              message,
              proposedPrice,
              proposedVolume,
              recommendationId || existing.recommendation_id || '',
              endorsedByExpert || existing.endorsed_by_expert || '',
              expertNote || existing.expert_note || '',
              nextStatus,
              updatedAt,
              existing.id
            );
            if (recommendationId) {
              db.prepare(
                "UPDATE expert_recommendations SET status = 'Doanh nghiệp đã gửi đề nghị', linked_offer_id = ? WHERE id = ?"
              ).run(existing.id, recommendationId);
            }
            sendJson(res, 201, {
              ok: true,
              offerKey,
              offer: {
                id: existing.id,
                offerKey,
                enterpriseUserId: user.id,
                companyName,
                farmListingId: farmListingId || existing.farm_listing_id,
                farmName: farmName || existing.farm_name,
                batchCode: batchCode || existing.batch_code,
                cropName: cropName || existing.crop_name,
                message,
                proposedPrice,
                proposedVolume,
                recommendationId: recommendationId || existing.recommendation_id || '',
                endorsedByExpert: endorsedByExpert || existing.endorsed_by_expert || '',
                expertNote: expertNote || existing.expert_note || '',
                status: nextStatus,
                createdAt: updatedAt,
              },
            });
            return;
          }

          sendJson(res, 200, {
            ok: true,
            offerKey,
            offer: {
              id: existing.id,
              offerKey: existing.offer_key,
              enterpriseUserId: existing.enterprise_user_id,
              companyName: existing.company_name,
              farmListingId: existing.farm_listing_id,
              farmName: existing.farm_name,
              batchCode: existing.batch_code,
              cropName: existing.crop_name,
              message: existing.message,
              proposedPrice: existing.proposed_price || '',
              proposedVolume: existing.proposed_volume || '',
              recommendationId: existing.recommendation_id || '',
              endorsedByExpert: existing.endorsed_by_expert || '',
              expertNote: existing.expert_note || '',
              status: existing.status,
              createdAt: existing.created_at,
            },
          });
          return;
        }

        const id = `OFF-${Date.now().toString().slice(-6)}`;
        const createdAt = getTodayIso();
        const status = 'Chờ nông dân phản hồi';

        db.prepare(`
          INSERT INTO enterprise_offers (id, offer_key, enterprise_user_id, company_name, farm_listing_id, farm_name, batch_code, crop_name, message, proposed_price, proposed_volume, recommendation_id, endorsed_by_expert, expert_note, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          offerKey,
          user.id,
          companyName,
          farmListingId,
          farmName,
          batchCode,
          cropName,
          message,
          proposedPrice,
          proposedVolume,
          recommendationId,
          endorsedByExpert,
          expertNote,
          status,
          createdAt
        );

        if (recommendationId) {
          db.prepare(
            "UPDATE expert_recommendations SET status = 'Doanh nghiệp đã gửi đề nghị', linked_offer_id = ? WHERE id = ?"
          ).run(id, recommendationId);
        }

        sendJson(res, 201, {
          ok: true,
          offerKey,
          offer: {
            id,
            offerKey,
            enterpriseUserId: user.id,
            companyName,
            farmListingId,
            farmName,
            batchCode,
            cropName,
            message,
            proposedPrice,
            proposedVolume,
            recommendationId,
            endorsedByExpert,
            expertNote,
            status,
            createdAt,
          },
        });
        return;
      }

      const cancelOfferMatch = pathname.match(/^\/api\/offers\/([^/]+)\/cancel$/);
      if (req.method === 'PATCH' && cancelOfferMatch) {
        const user = requireAuth(req, res, ['enterprise']);
        if (!user) return;
        const id = decodeURIComponent(cancelOfferMatch[1]);
        const existing = db.prepare('SELECT * FROM enterprise_offers WHERE id = ?').get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Không tìm thấy đề nghị hợp tác.' });
          return;
        }
        if (existing.status !== 'Chờ nông dân phản hồi') {
          sendJson(res, 400, { error: 'Chỉ có thể hủy đề nghị đang chờ nông dân phản hồi.' });
          return;
        }
        db.prepare("UPDATE enterprise_offers SET status = 'Đã hủy' WHERE id = ?").run(id);
        sendJson(res, 200, { ok: true, id, offerKey: existing.offer_key, status: 'Đã hủy' });
        return;
      }

      const respondOfferMatch = pathname.match(/^\/api\/offers\/([^/]+)\/respond$/);
      if (req.method === 'PATCH' && respondOfferMatch) {
        const user = requireAuth(req, res, ['farmer']);
        if (!user) return;
        const id = decodeURIComponent(respondOfferMatch[1]);
        const body = await readJsonBody(req);
        const status = String(body.status || '').trim();
        if (!['Đã chấp nhận', 'Đã từ chối'].includes(status)) {
          sendJson(res, 400, { error: 'Trạng thái phản hồi không hợp lệ.' });
          return;
        }
        const existing = db.prepare('SELECT id FROM enterprise_offers WHERE id = ?').get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Không tìm thấy đề nghị hợp tác.' });
          return;
        }
        db.prepare('UPDATE enterprise_offers SET status = ? WHERE id = ?').run(status, id);
        sendJson(res, 200, { ok: true, id, status });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/recommendations') {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        const body = await readJsonBody(req);
        const farmListingId = String(body.farmListingId || '').trim();
        const technicalNote = String(body.technicalNote || '').trim();
        if (!farmListingId || !technicalNote) {
          sendJson(res, 400, { error: 'Vui lòng chọn vùng trồng và nhập nhận định kỹ thuật.' });
          return;
        }
        const listing = db.prepare('SELECT * FROM farm_listings WHERE id = ?').get(farmListingId);
        if (!listing) {
          sendJson(res, 404, { error: 'Không tìm thấy vùng trồng trong danh sách đạt chuẩn.' });
          return;
        }
        const demandId = String(body.demandId || '').trim();
        const demandRow = demandId
          ? db.prepare('SELECT * FROM enterprise_demands WHERE id = ?').get(demandId)
          : null;

        const id = `REC-${Date.now().toString().slice(-6)}`;
        const createdAt = getTodayIso();
        const demandCompany = demandRow
          ? demandRow.company
          : String(body.demandCompany || 'Đề xuất chủ động cho Doanh nghiệp').trim();
        const demandCrop = demandRow ? demandRow.crop : String(body.demandCrop || listing.crop_name).trim();
        const suggestedVolume = String(body.suggestedVolume || listing.estimated_yield || '').trim();
        const status = 'Chờ doanh nghiệp xem';

        db.prepare(`
          INSERT INTO expert_recommendations (id, demand_id, demand_company, demand_crop, farm_listing_id, farm_name, batch_code, crop_name, compliance_score, level2_status, expert_user_id, expert_name, expert_specialty, technical_note, suggested_volume, status, linked_offer_id, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          demandId,
          demandCompany,
          demandCrop,
          listing.id,
          listing.farm_name,
          listing.batch_code,
          listing.crop_name,
          listing.compliance_score,
          listing.level2_status,
          user.id,
          user.fullName,
          user.specialty || '',
          technicalNote,
          suggestedVolume,
          status,
          '',
          createdAt
        );

        sendJson(res, 201, {
          recommendation: {
            id,
            demandId,
            demandCompany,
            demandCrop,
            farmListingId: listing.id,
            farmName: listing.farm_name,
            batchCode: listing.batch_code,
            cropName: listing.crop_name,
            complianceScore: listing.compliance_score,
            level2Status: listing.level2_status,
            expertUserId: user.id,
            expertName: user.fullName,
            expertSpecialty: user.specialty || '',
            technicalNote,
            suggestedVolume,
            status,
            linkedOfferId: '',
            createdAt,
          },
        });
        return;
      }

      const recStatusMatch = pathname.match(/^\/api\/recommendations\/([^/]+)\/status$/);
      if (req.method === 'PATCH' && recStatusMatch) {
        const user = requireAuth(req, res, ['enterprise']);
        if (!user) return;
        const id = decodeURIComponent(recStatusMatch[1]);
        const body = await readJsonBody(req);
        const status = String(body.status || '').trim();
        if (!['Đã bỏ qua', 'Doanh nghiệp đã gửi đề nghị'].includes(status)) {
          sendJson(res, 400, { error: 'Trạng thái đề xuất không hợp lệ.' });
          return;
        }
        const existing = db.prepare('SELECT id FROM expert_recommendations WHERE id = ?').get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Không tìm thấy đề xuất chuyên gia.' });
          return;
        }
        db.prepare('UPDATE expert_recommendations SET status = ? WHERE id = ?').run(status, id);
        sendJson(res, 200, { ok: true, id, status });
        return;
      }

      // 16. Admin 2FA Passcode Verification & M7 User/Knowledge Management
      if (req.method === 'POST' && pathname === '/api/admin/verify-passcode') {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        const body = await readJsonBody(req);
        if (String(body.passcode || '').trim() !== ADMIN_PASSCODE) {
          sendJson(res, 403, { error: 'Passcode Admin không chính xác (mã thử: 2026).' });
          return;
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/admin/users') {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        if (req.headers['x-admin-passcode'] !== ADMIN_PASSCODE) {
          sendJson(res, 403, { error: 'Thiếu hoặc sai passcode Admin 2 lớp.' });
          return;
        }
        const users = db.prepare('SELECT * FROM users ORDER BY rowid DESC').all().map(toUserDto);
        sendJson(res, 200, { users });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/knowledge') {
        sendJson(res, 200, { docs: getKnowledgeBase() });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/knowledge') {
        const user = requireAuth(req, res, ['expert']);
        if (!user) return;
        if (req.headers['x-admin-passcode'] !== ADMIN_PASSCODE) {
          sendJson(res, 403, { error: 'Thiếu hoặc sai passcode Admin 2 lớp.' });
          return;
        }
        const body = await readJsonBody(req);
        try {
          const doc = upsertKnowledgeDoc(body);
          sendJson(res, 201, { ok: true, doc, docs: getKnowledgeBase() });
        } catch (err) {
          sendJson(res, 400, { error: err.message });
        }
        return;
      }

      // 17. Reset Demo Database
      if (req.method === 'POST' && pathname === '/api/demo/reset') {
        seedDatabase(db, true);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (
        (req.method === 'GET' || req.method === 'HEAD') &&
        !pathname.startsWith('/api/') &&
        fs.existsSync(DIST_DIR)
      ) {
        let decodedPath = pathname;
        try {
          decodedPath = decodeURIComponent(pathname);
        } catch {
          sendJson(res, 400, { error: 'Đường dẫn không hợp lệ.' });
          return;
        }
        const relPath = decodedPath.replace(/^\/+/, '');
        const targetPath = path.resolve(DIST_DIR, relPath);
        if (targetPath !== DIST_DIR && !targetPath.startsWith(DIST_DIR + path.sep)) {
          sendJson(res, 403, { error: 'Truy cập bị từ chối.' });
          return;
        }

        let fileToServe = null;
        if (relPath && fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
          fileToServe = targetPath;
        } else if (!path.extname(decodedPath)) {
          const indexPath = path.join(DIST_DIR, 'index.html');
          if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
            fileToServe = indexPath;
          }
        }

        if (fileToServe) {
          const ext = path.extname(fileToServe).toLowerCase();
          const contentType = MIME_TYPES[ext] || 'application/octet-stream';
          const cacheControl =
            ext === '.html'
              ? 'no-cache'
              : pathname.startsWith('/assets/')
              ? 'public, max-age=31536000, immutable'
              : 'public, max-age=3600';
          const content = fs.readFileSync(fileToServe);
          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': content.length,
            'Cache-Control': cacheControl,
          });
          if (req.method === 'HEAD') {
            res.end();
          } else {
            res.end(content);
          }
          return;
        }
      }

      sendJson(res, 404, { error: 'Endpoint không tồn tại.' });
    } catch (err) {
      sendJson(res, 500, { error: err?.message || 'Lỗi máy chủ nội bộ.' });
    }
  });

  server.on('close', () => {
    try {
      db.close();
    } catch {
      // Bỏ qua nếu đã đóng
    }
  });

  return server;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST || '0.0.0.0';
  const server = createApiServer();
  server.listen(port, host, () => {
    console.log(`AgriMentor Web & API running at http://${host}:${port}`);
  });
}
