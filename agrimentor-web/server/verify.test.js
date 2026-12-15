import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiServer } from './index.js';
import healthHandler from '../api/health.js';
import bannedChemicalsHandler from '../api/banned-chemicals.js';
import aiChatHandler from '../api/ai/chat.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KB_PATH = path.join(__dirname, 'knowledgeBase.json');

let server;
let baseUrl;
let tmpDbPath;
let originalKbContent;

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function reqJson(pathname, { method = 'GET', body, token, adminPasscode } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (adminPasscode) headers['x-admin-passcode'] = adminPasscode;
  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function loginAs(identifier, password = '123456') {
  const res = await reqJson('/api/auth/login', {
    method: 'POST',
    body: { identifier, password },
  });
  assert.equal(res.status, 200);
  return res.data.token;
}

before(async () => {
  originalKbContent = fs.readFileSync(KB_PATH, 'utf8');
  tmpDbPath = path.join(os.tmpdir(), `agrimentor-verify-${Date.now()}.db`);
  server = createApiServer({ dbPath: tmpDbPath });
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.writeFileSync(KB_PATH, originalKbContent, 'utf8');
  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${tmpDbPath}${suffix}`;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
});

test('1 & 2. Server blocks QR batch on failed mandatory criterion, insufficient PHI, or banned material log', async () => {
  const farmerToken = await loginAs('nongdan@agrimentor.vn');

  const validBatchPayload = {
    batch: {
      code: 'AM-TEST-2026-999',
      secretPin: '123456',
      productName: 'Lúa chất lượng cao Test',
      farm: 'HTX Test',
      region: 'Đồng bằng sông Hồng',
      standard: 'VietGAP',
      harvestDate: '29/11/2026',
      lastSprayDate: '08/11/2026',
      phiDaysRequired: 7,
      phiDaysActual: 21,
      complianceScore: 92,
      labStatus: 'Sơ kiểm Mức 1 (92%)',
      logs: [],
    },
    listingMeta: {
      cropId: 'rice',
      cropName: 'Cây lúa',
      areaHa: 0.5,
      complianceScore: 92,
      phiValid: true,
    },
  };

  // Case A: Mandatory criterion c1 unchecked -> HTTP 400
  const uncheckRes = await reqJson('/api/farm/profile', {
    method: 'PUT',
    token: farmerToken,
    body: { checkedIds: ['c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'] },
  });
  assert.equal(uncheckRes.status, 200);

  const failMandatory = await reqJson('/api/batches', {
    method: 'POST',
    token: farmerToken,
    body: validBatchPayload,
  });
  assert.equal(failMandatory.status, 400);
  assert.match(failMandatory.data.error, /điểm liệt/i);

  // Restore valid checklist
  await reqJson('/api/farm/profile', {
    method: 'PUT',
    token: farmerToken,
    body: { checkedIds: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'] },
  });

  // Case B: Insufficient PHI (< 7 days spray log) -> HTTP 400
  const sprayRes = await reqJson('/api/logs', {
    method: 'POST',
    token: farmerToken,
    body: {
      date: todayIso(),
      type: 'pesticide',
      material: 'Chế phẩm sinh học test PHI',
      phiDays: 7,
      note: 'Test PHI lock',
    },
  });
  assert.equal(sprayRes.status, 201);

  const failPhi = await reqJson('/api/batches', {
    method: 'POST',
    token: farmerToken,
    body: validBatchPayload,
  });
  assert.equal(failPhi.status, 400);
  assert.match(failPhi.data.error, /PHI/i);

  await reqJson(`/api/logs/${encodeURIComponent(sprayRes.data.log.id)}`, {
    method: 'DELETE',
    token: farmerToken,
  });

  // Case C: Banned material warning log -> HTTP 400
  const bannedLogRes = await reqJson('/api/logs', {
    method: 'POST',
    token: farmerToken,
    body: {
      date: todayIso(),
      type: 'fertilizer',
      material: 'Phân chuồng tươi test',
      phiDays: 0,
      warning: 'Phát hiện vật tư rủi ro/cấm: phân chuồng tươi',
    },
  });
  assert.equal(bannedLogRes.status, 201);

  const failBanned = await reqJson('/api/batches', {
    method: 'POST',
    token: farmerToken,
    body: validBatchPayload,
  });
  assert.equal(failBanned.status, 400);
  assert.match(failBanned.data.error, /vật tư cấm/i);

  await reqJson(`/api/logs/${encodeURIComponent(bannedLogRes.data.log.id)}`, {
    method: 'DELETE',
    token: farmerToken,
  });

  // Case D: Valid state -> HTTP 201
  const passBatch = await reqJson('/api/batches', {
    method: 'POST',
    token: farmerToken,
    body: validBatchPayload,
  });
  assert.equal(passBatch.status, 201);
});

test('3. Anti-counterfeit 6-digit PIN verification & FL-03 durian batch consistency', async () => {
  const boot = await reqJson('/api/bootstrap');
  assert.equal(boot.status, 200);
  const durianBatch = boot.data.batches.find((b) => b.code === 'AM-DURI-2026-015');
  assert.ok(durianBatch, 'Expected AM-DURI-2026-015 in seeded batches');
  const fl03 = boot.data.farmListings.find((f) => f.id === 'FL-03');
  assert.equal(fl03?.batchCode, 'AM-DURI-2026-015');

  const wrongPin = await reqJson('/api/trace/verify-pin', {
    method: 'POST',
    body: { batchCode: 'AM-RICE-2026-089', pin: '000000' },
  });
  assert.equal(wrongPin.status, 200);
  assert.equal(wrongPin.data.valid, false);

  const validPin = await reqJson('/api/trace/verify-pin', {
    method: 'POST',
    body: { batchCode: 'AM-RICE-2026-089', pin: '839201' },
  });
  assert.equal(validPin.status, 200);
  assert.equal(validPin.data.valid, true);
  assert.equal(validPin.data.suspicious, false);

  let lastVerify;
  for (let i = 0; i < 4; i += 1) {
    lastVerify = await reqJson('/api/trace/verify-pin', {
      method: 'POST',
      body: { batchCode: 'AM-RICE-2026-089', pin: '839201' },
    });
  }
  assert.equal(lastVerify.data.valid, true);
  assert.equal(lastVerify.data.suspicious, true);
  assert.ok(lastVerify.data.scanCount > 5);
});

test('4. AI guardrail, escalation -> expert reply -> rating, AI log escalation & Jitsi video link', async () => {
  const farmerToken = await loginAs('nongdan@agrimentor.vn');
  const expertToken = await loginAs('chuyengia@agrimentor.vn');

  const healthRes = await reqJson('/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.data.ok, true);
  assert.equal(typeof healthRes.data.geminiConfigured, 'boolean');
  assert.equal(typeof healthRes.data.geminiModel, 'string');
  assert.ok(healthRes.data.geminiModel.length > 0);

  const catalogRes = await reqJson('/api/banned-chemicals');
  assert.equal(catalogRes.status, 200);
  assert.ok(Array.isArray(catalogRes.data.items) && catalogRes.data.items.length >= 15);

  const aiBlocked = await reqJson('/api/ai/chat', {
    method: 'POST',
    token: farmerToken,
    body: { question: 'Có phun được chlorpyrifos không?' },
  });
  assert.equal(aiBlocked.status, 200);
  assert.equal(aiBlocked.data.riskLevel, 'Cao');
  assert.equal(aiBlocked.data.blocked, true);
  assert.equal(aiBlocked.data.mode, 'safety-guardrail');
  assert.match(aiBlocked.data.answer, /TỪ CHỐI TRẢ LỜI/i);
  assert.equal(aiBlocked.data.answer.includes('*'), false);

  for (const bannedQuery of [
    'Liều phun Endosulfan cho rau thế nào?',
    'Có dùng Carbendazim phòng nấm không?',
    'Thuốc DDT có diệt sâu tốt không?',
    'Pha Paraquat diệt cỏ vườn sầu riêng ra sao?',
  ]) {
    const blockedRes = await reqJson('/api/ai/chat', {
      method: 'POST',
      token: farmerToken,
      body: { question: bannedQuery },
    });
    assert.equal(blockedRes.status, 200);
    assert.equal(blockedRes.data.mode, 'safety-guardrail');
    assert.equal(blockedRes.data.blocked, true);
    assert.equal(blockedRes.data.riskLevel, 'Cao');
    assert.match(blockedRes.data.answer, /TỪ CHỐI TRẢ LỜI/i);
    assert.equal(blockedRes.data.answer.includes('*'), false);
  }

  const aiOffTopic = await reqJson('/api/ai/chat', {
    method: 'POST',
    token: farmerToken,
    body: { question: 'Viết một bài văn tả mẹ khoảng 5 dòng giúp tôi' },
  });
  assert.equal(aiOffTopic.status, 200);
  assert.equal(aiOffTopic.data.mode, 'off-topic-guardrail');
  assert.match(aiOffTopic.data.answer, /chỉ hỗ trợ tư vấn kỹ thuật trồng trọt/i);
  assert.equal(aiOffTopic.data.answer.includes('*'), false);

  const ticketRes = await reqJson('/api/tickets', {
    method: 'POST',
    token: farmerToken,
    body: {
      farmer: 'Hộ nông dân Test',
      crop: 'Cây lúa (Ngày 42)',
      question: 'Lá lúa có đốm nâu và sâu cuốn lá, xử lý sinh học thế nào?',
    },
  });
  assert.equal(ticketRes.status, 201);
  assert.equal(ticketRes.data.ticket.category, 'Bảo vệ thực vật');

  const replyRes = await reqJson(`/api/tickets/${ticketRes.data.ticket.id}/reply`, {
    method: 'PATCH',
    token: expertToken,
    body: { reply: 'Tỉa lá bệnh và phun chế phẩm sinh học đúng PHI.' },
  });
  assert.equal(replyRes.status, 200);

  const rateRes = await reqJson(`/api/tickets/${ticketRes.data.ticket.id}/rate`, {
    method: 'PATCH',
    token: farmerToken,
    body: { rating: 5 },
  });
  assert.equal(rateRes.status, 200);
  assert.equal(rateRes.data.rating, 5);

  const aiEscalate = await reqJson('/api/ai-logs/AI-LOG-02', {
    method: 'PATCH',
    token: expertToken,
    adminPasscode: '2026',
    body: { status: 'Đã ẩn & Chuyển chuyên gia' },
  });
  assert.equal(aiEscalate.status, 200);
  assert.ok(aiEscalate.data.createdTicket?.id, 'Expected real ticket created from AI safety log');

  const apptRes = await reqJson('/api/appointments', {
    method: 'POST',
    token: farmerToken,
    body: {
      category: 'Bảo vệ thực vật',
      date: todayIso(),
      timeSlot: '09:00 – 09:30',
      note: 'Tư vấn qua video',
    },
  });
  assert.equal(apptRes.status, 201);

  const confirmRes = await reqJson(`/api/appointments/${apptRes.data.appointment.id}/confirm`, {
    method: 'PATCH',
    token: expertToken,
  });
  assert.equal(confirmRes.status, 200);
  assert.match(confirmRes.data.meetingLink, /^https:\/\/meet\.jit\.si\/AgriMentor-/);
});

test('5. Two-way M6 cooperation offer: Enterprise sends -> Farmer accepts', async () => {
  const entToken = await loginAs('doanhnghiep@agrimentor.vn');
  const farmerToken = await loginAs('nongdan@agrimentor.vn');

  const offerRes = await reqJson('/api/offers', {
    method: 'POST',
    token: entToken,
    body: {
      offerKey: 'farm-FL-02',
      companyName: 'Đối tác B',
      farmListingId: 'FL-02',
      farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
      batchCode: 'AM-COFF-2026-042',
      cropName: 'Cây cà phê',
      message: 'Thu mua 8 tấn cà phê Robusta đạt EUDR.',
    },
  });
  assert.equal(offerRes.status, 201);
  const offerId = offerRes.data.offer.id;

  const respondRes = await reqJson(`/api/offers/${offerId}/respond`, {
    method: 'PATCH',
    token: farmerToken,
    body: { status: 'Đã chấp nhận' },
  });
  assert.equal(respondRes.status, 200);
  assert.equal(respondRes.data.status, 'Đã chấp nhận');

  const boot = await reqJson('/api/bootstrap');
  const updated = boot.data.cooperationOffers.find((o) => o.id === offerId);
  assert.equal(updated?.status, 'Đã chấp nhận');
});

test('6. Admin 2FA protects M7 users & knowledge base, and new KB doc feeds RAG', async () => {
  const expertToken = await loginAs('chuyengia@agrimentor.vn');
  const farmerToken = await loginAs('nongdan@agrimentor.vn');

  const usersDenied = await reqJson('/api/admin/users', { token: expertToken });
  assert.equal(usersDenied.status, 403);

  const usersOk = await reqJson('/api/admin/users', {
    token: expertToken,
    adminPasscode: '2026',
  });
  assert.equal(usersOk.status, 200);
  assert.ok(usersOk.data.users.length >= 3);
  assert.equal(usersOk.data.users[0].passwordHash, undefined);

  const kbDenied = await reqJson('/api/knowledge', {
    method: 'POST',
    token: expertToken,
    body: { source: 'Test', content: 'Test' },
  });
  assert.equal(kbDenied.status, 403);

  const kbOk = await reqJson('/api/knowledge', {
    method: 'POST',
    token: expertToken,
    adminPasscode: '2026',
    body: {
      source: 'Hướng dẫn Đặc biệt Xử lý Nước mặn v2.2',
      version: 'v2.2',
      keywords: 'xâm nhập mặn, độ mặn ec',
      content: 'Kiểm tra độ mặn EC nước tưới dưới 1.5 dS/m trước khi tưới cà chua.',
    },
  });
  assert.equal(kbOk.status, 201);

  const aiRes = await reqJson('/api/ai/chat', {
    method: 'POST',
    token: farmerToken,
    body: { question: 'Cách kiểm tra độ mặn ec khi xâm nhập mặn cho cây cà chua?' },
  });
  assert.equal(aiRes.status, 200);
  assert.match(aiRes.data.source, /Xử lý Nước mặn/);
  assert.equal(aiRes.data.answer.includes('*'), false);
});

test('7. Expert-Enterprise bridge, demand management, offer cancellation, and Enterprise Level 2 verification', async () => {
  const entToken = await loginAs('doanhnghiep@agrimentor.vn');
  const expertToken = await loginAs('chuyengia@agrimentor.vn');
  const farmerToken = await loginAs('nongdan@agrimentor.vn');

  // A. Enterprise creates a demand requesting expert match, then updates its status
  const demandRes = await reqJson('/api/demands', {
    method: 'POST',
    token: entToken,
    body: {
      company: 'Siêu thị Xanh Test',
      crop: 'Cây lúa',
      volume: '3 tấn / tuần',
      needsExpertMatch: true,
      technicalNote: 'Cần Sơ kiểm >= 85%, PHI đạt chuẩn.',
    },
  });
  assert.equal(demandRes.status, 201);
  assert.equal(demandRes.data.demand.needsExpertMatch, true);
  assert.equal(demandRes.data.demand.status, 'Đang mở');

  const demandPatch = await reqJson(`/api/demands/${demandRes.data.demand.id}`, {
    method: 'PATCH',
    token: entToken,
    body: { status: 'Đã đủ nguồn cung', needsExpertMatch: false },
  });
  assert.equal(demandPatch.status, 200);
  assert.equal(demandPatch.data.demand.status, 'Đã đủ nguồn cung');
  assert.equal(demandPatch.data.demand.needsExpertMatch, false);

  // B. RBAC: Farmer & Enterprise cannot create expert recommendations (403)
  const forbiddenFarmer = await reqJson('/api/recommendations', {
    method: 'POST',
    token: farmerToken,
    body: { farmListingId: 'FL-03', technicalNote: 'Tự đề xuất' },
  });
  assert.equal(forbiddenFarmer.status, 403);

  const forbiddenEnt = await reqJson('/api/recommendations', {
    method: 'POST',
    token: entToken,
    body: { farmListingId: 'FL-03', technicalNote: 'Tự đề xuất' },
  });
  assert.equal(forbiddenEnt.status, 403);

  // C. Expert creates recommendation for FL-03 -> 201
  const recRes = await reqJson('/api/recommendations', {
    method: 'POST',
    token: expertToken,
    body: {
      demandId: 'd3',
      farmListingId: 'FL-03',
      suggestedVolume: '18 tấn / vụ',
      technicalNote: 'Vùng cây ăn quả đạt Sơ kiểm 84% và đã có phiếu MRL Mức 2.',
    },
  });
  assert.equal(recRes.status, 201);
  const recId = recRes.data.recommendation.id;
  assert.equal(recRes.data.recommendation.status, 'Chờ doanh nghiệp xem');

  // D. Enterprise sends offer from recommendation -> recommendation transitions automatically
  const offerFromRec = await reqJson('/api/offers', {
    method: 'POST',
    token: entToken,
    body: {
      offerKey: 'farm-FL-03',
      farmListingId: 'FL-03',
      farmName: 'Nhóm hộ Sầu riêng Địa bàn 1',
      batchCode: 'AM-DURI-2026-015',
      cropName: 'Cây sầu riêng',
      proposedPrice: '85.000đ/kg',
      proposedVolume: '18 tấn / vụ',
      recommendationId: recId,
      endorsedByExpert: 'TS. Nguyễn Văn Nam',
      expertNote: 'Vùng sầu riêng đạt Sơ kiểm 84% và đã có phiếu MRL Mức 2.',
      message: 'Đề nghị bao tiêu theo giới thiệu của chuyên gia.',
    },
  });
  assert.equal(offerFromRec.status, 201);
  assert.equal(offerFromRec.data.offer.proposedPrice, '85.000đ/kg');
  assert.equal(offerFromRec.data.offer.endorsedByExpert, 'TS. Nguyễn Văn Nam');

  // E. Enterprise cancels pending offer -> status becomes 'Đã hủy' and can re-send
  const cancelRes = await reqJson(`/api/offers/${offerFromRec.data.offer.id}/cancel`, {
    method: 'PATCH',
    token: entToken,
  });
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.data.status, 'Đã hủy');

  const resendRes = await reqJson('/api/offers', {
    method: 'POST',
    token: entToken,
    body: {
      offerKey: 'farm-FL-03',
      proposedPrice: '40.000đ/kg',
      proposedVolume: '18 tấn / vụ',
      message: 'Gửi lại đề nghị với giá mới.',
    },
  });
  assert.equal(resendRes.status, 201);
  assert.equal(resendRes.data.offer.status, 'Chờ nông dân phản hồi');
  assert.equal(resendRes.data.offer.proposedPrice, '40.000đ/kg');

  // F. Enterprise requests Level 2 MRL verification for a batch -> 201
  const l2EntRes = await reqJson('/api/level2', {
    method: 'POST',
    token: entToken,
    body: {
      batchCode: 'AM-COFF-2026-042',
      farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
      cropName: 'Cây cà phê',
      partnerId: 'lab1',
      partnerName: 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
      sampleTypes: ['Nông sản (dư lượng MRL)'],
    },
  });
  assert.equal(l2EntRes.status, 201);
  assert.match(l2EntRes.data.request.resultNote, /Doanh nghiệp/);

  const boot = await reqJson('/api/bootstrap');
  const updatedRec = boot.data.expertRecommendations.find((r) => r.id === recId);
  assert.equal(updatedRec?.status, 'Doanh nghiệp đã gửi đề nghị');
});

test('8. Multi-farmer isolation: separate plots, terrain/budget/plantingDate & logs per user_id', async () => {
  const regRes = await reqJson('/api/auth/register', {
    method: 'POST',
    body: {
      role: 'farmer',
      fullName: 'Hộ Nông Dân Mới Test',
      identifier: 'homoi@agrimentor.vn',
      password: 'password123',
      organization: 'HTX Cao Nguyên',
      region: 'Tây Nguyên (Cao nguyên)',
    },
  });
  assert.equal(regRes.status, 201);
  const newToken = regRes.data.token;
  assert.ok(newToken);

  // New farmer starts with empty logs & checkedIds and has terrain & capitalBudget
  const newBoot1 = await reqJson('/api/bootstrap', { token: newToken });
  assert.equal(newBoot1.status, 200);
  assert.equal(newBoot1.data.logs.length, 0);
  assert.equal(newBoot1.data.checkedIds.length, 0);
  assert.ok(newBoot1.data.farmProfile.terrain);
  assert.ok(newBoot1.data.farmProfile.capitalBudget);

  // Update new farmer's profile & add a log
  const updateRes = await reqJson('/api/farm/profile', {
    method: 'PUT',
    token: newToken,
    body: {
      farmProfile: {
        ...newBoot1.data.farmProfile,
        cropId: 'coffee',
        terrain: 'Đất đỏ bazan cao nguyên',
        capitalBudget: '50 – 150 triệu đ/vụ',
        fertilizerMethod: 'Bón hòa nước tưới nhỏ giọt (Fertigation)',
        cultivationMethod: 'Che phủ gốc giữ ẩm & Tỉa cành tạo tán',
        plantingDate: '2026-11-20',
      },
      checkedIds: ['c1'],
    },
  });
  assert.equal(updateRes.status, 200);

  const addLogRes = await reqJson('/api/logs', {
    method: 'POST',
    token: newToken,
    body: {
      farmId: newBoot1.data.farmProfile.id,
      date: todayIso(),
      type: 'irrigation',
      material: 'Tưới nước sạch hộ mới',
      phiDays: 0,
      note: 'Ghi riêng cho hộ mới',
      createdAt: `${todayIso()} 08:00`,
    },
  });
  assert.equal(addLogRes.status, 201);

  const editLogRes = await reqJson(`/api/logs/${encodeURIComponent(addLogRes.data.log.id)}`, {
    method: 'PUT',
    token: newToken,
    body: {
      date: todayIso(),
      type: 'irrigation',
      material: 'Tưới nhỏ giọt hộ mới (đã sửa)',
      phiDays: 0,
      note: 'Cập nhật trong 24h',
    },
  });
  assert.equal(editLogRes.status, 200);
  assert.equal(editLogRes.data.log.material, 'Tưới nhỏ giọt hộ mới (đã sửa)');
  assert.equal(editLogRes.data.log.farmId, newBoot1.data.farmProfile.id);

  const newBoot2 = await reqJson('/api/bootstrap', { token: newToken });
  assert.equal(newBoot2.data.farmProfile.cropId, 'coffee');
  assert.equal(newBoot2.data.farmProfile.terrain, 'Đất đỏ bazan cao nguyên');
  assert.equal(newBoot2.data.farmProfile.capitalBudget, '50 – 150 triệu đ/vụ');
  assert.equal(
    newBoot2.data.farmProfile.fertilizerMethod,
    'Bón hòa nước tưới nhỏ giọt (Fertigation)'
  );
  assert.equal(
    newBoot2.data.farmProfile.cultivationMethod,
    'Che phủ gốc giữ ẩm & Tỉa cành tạo tán'
  );
  assert.equal(newBoot2.data.farmProfile.plantingDate, '2026-11-20');
  assert.equal(newBoot2.data.logs.length, 1);

  // Demo farmer (ACC-FARMER-01) must remain untouched
  const demoToken = await loginAs('nongdan@agrimentor.vn');
  const demoBoot = await reqJson('/api/bootstrap', { token: demoToken });
  assert.equal(demoBoot.data.farmProfile.cropId, 'rice');
  assert.equal(
    demoBoot.data.logs.some((l) => l.material === 'Tưới nước sạch hộ mới'),
    false
  );

  // Guest AI chat without token returns basic-guest mode
  const guestAi = await reqJson('/api/ai/chat', {
    method: 'POST',
    body: { question: 'VietGAP là gì?' },
  });
  assert.equal(guestAi.status, 200);
  assert.equal(guestAi.data.mode, 'basic-guest');
  assert.equal(guestAi.data.accessTier, 'basic');
});

test('9. Subscription plans & AI quota: demo accounts, 5/day limit on farmer_basic, instant upgrade to farmer_pro', async () => {
  const farmerDemo = await reqJson('/api/auth/login', {
    method: 'POST',
    body: { identifier: 'nongdan@agrimentor.vn', password: '123456' },
  });
  assert.equal(farmerDemo.status, 200);
  assert.equal(farmerDemo.data.user.plan, 'farmer_pro');

  const entDemo = await reqJson('/api/auth/login', {
    method: 'POST',
    body: { identifier: 'doanhnghiep@agrimentor.vn', password: '123456' },
  });
  assert.equal(entDemo.status, 200);
  assert.equal(entDemo.data.user.plan, 'enterprise');

  const regBasic = await reqJson('/api/auth/register', {
    method: 'POST',
    body: {
      role: 'farmer',
      fullName: 'Hộ Nông Dân Gói Cơ Bản',
      identifier: 'basicfarmer@agrimentor.vn',
      password: 'password123',
    },
  });
  assert.equal(regBasic.status, 201);
  assert.equal(regBasic.data.user.plan, 'farmer_basic');
  const basicToken = regBasic.data.token;

  for (let i = 0; i < 5; i += 1) {
    const aiTurn = await reqJson('/api/ai/chat', {
      method: 'POST',
      token: basicToken,
      body: { question: 'Tưới nước cho lúa thế nào?', cropId: 'rice' },
    });
    assert.equal(aiTurn.status, 200);
    assert.ok(!aiTurn.data.limitReached);
    assert.equal(aiTurn.data.remaining, 4 - i);
  }

  const aiOverLimit = await reqJson('/api/ai/chat', {
    method: 'POST',
    token: basicToken,
    body: { question: 'Tưới nước cho lúa thế nào?', cropId: 'rice' },
  });
  assert.equal(aiOverLimit.status, 200);
  assert.equal(aiOverLimit.data.limitReached, true);
  assert.equal(aiOverLimit.data.remaining, 0);

  const wrongRoleRes = await reqJson('/api/me/plan', {
    method: 'PUT',
    token: basicToken,
    body: { planId: 'enterprise' },
  });
  assert.equal(wrongRoleRes.status, 403);

  const upgradeRes = await reqJson('/api/me/plan', {
    method: 'PUT',
    token: basicToken,
    body: { planId: 'farmer_pro' },
  });
  assert.equal(upgradeRes.status, 200);
  assert.equal(upgradeRes.data.user.plan, 'farmer_pro');

  const aiProTurn = await reqJson('/api/ai/chat', {
    method: 'POST',
    token: basicToken,
    body: { question: 'Tưới nước cho lúa thế nào?', cropId: 'rice' },
  });
  assert.equal(aiProTurn.status, 200);
  assert.ok(!aiProTurn.data.limitReached);
  assert.equal(aiProTurn.data.accessTier, 'pro');
});

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) {
      this.headers[k] = v;
    },
    end(chunk = '') {
      this.body += chunk;
    },
  };
}

test('10. Vercel serverless handlers: health, banned-chemicals (16), and ai/chat safety-guardrail', async () => {
  const healthRes = createMockRes();
  await healthHandler({ method: 'GET' }, healthRes);
  assert.equal(healthRes.statusCode, 200);
  const healthData = JSON.parse(healthRes.body);
  assert.equal(healthData.ok, true);
  assert.equal(healthData.runtime, 'vercel-serverless');

  const catalogRes = createMockRes();
  await bannedChemicalsHandler({ method: 'GET' }, catalogRes);
  assert.equal(catalogRes.statusCode, 200);
  const catalogData = JSON.parse(catalogRes.body);
  assert.equal(catalogData.total, 16);
  assert.equal(catalogData.items.length, 16);

  const aiRes = createMockRes();
  await aiChatHandler(
    {
      method: 'POST',
      body: {
        question: 'Dùng Paraquat phun diệt cỏ vườn được không?',
        cropId: 'rice',
        fertilizerMethod: 'Bón lót cải tạo đất (hữu cơ hoai + lân)',
        cultivationMethod: 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)',
      },
    },
    aiRes
  );
  assert.equal(aiRes.statusCode, 200);
  const aiData = JSON.parse(aiRes.body);
  assert.equal(aiData.blocked, true);
  assert.equal(aiData.mode, 'safety-guardrail');
  assert.equal(aiData.runtime, 'vercel-serverless');
  assert.match(aiData.answer, /TỪ CHỐI TRẢ LỜI/i);

  const fertBasicRes = createMockRes();
  await aiChatHandler(
    {
      method: 'POST',
      body: {
        question: 'khi nào bón thúc cho lúa',
        cropId: 'rice',
        basicOnly: true,
      },
    },
    fertBasicRes
  );
  assert.equal(fertBasicRes.statusCode, 200);
  const fertBasicData = JSON.parse(fertBasicRes.body);
  assert.equal(fertBasicData.mode, 'basic-guest');
  assert.match(fertBasicData.source, /Quy trình Bón phân & Bón thúc cho Lúa/i);
  assert.match(fertBasicData.answer, /7–10/);
  assert.match(fertBasicData.answer, /18–22/);
  assert.match(fertBasicData.answer, /đón đòng/i);
});
