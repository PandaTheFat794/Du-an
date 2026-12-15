import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.join(__dirname, 'agrimentor.db');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 32);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function getOffsetIsoDate(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDatabase(dbPath = DEFAULT_DB_PATH) {
  const db = new DatabaseSync(dbPath);
  try {
    db.exec('PRAGMA journal_mode = WAL;');
  } catch {
    // Fallback sang journal mode mặc định nếu hệ thống file hạn chế WAL
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK(role IN ('farmer', 'enterprise', 'expert')),
      full_name TEXT NOT NULL,
      identifier TEXT NOT NULL UNIQUE,
      organization TEXT DEFAULT '',
      region TEXT DEFAULT '',
      specialty TEXT DEFAULT '',
      plan TEXT NOT NULL DEFAULT 'farmer_basic',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_usage (
      user_id TEXT NOT NULL,
      usage_date TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, usage_date)
    );

    CREATE TABLE IF NOT EXISTS farms_plots (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      farm_name TEXT NOT NULL,
      region TEXT NOT NULL,
      area_ha REAL NOT NULL,
      crop_id TEXT NOT NULL,
      target_standard TEXT NOT NULL,
      planting_date TEXT NOT NULL,
      checked_ids_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS farming_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      farm_id TEXT,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      material TEXT NOT NULL,
      phi_days INTEGER DEFAULT 0,
      note TEXT DEFAULT '',
      image_data_url TEXT,
      warning TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT,
      edit_history_json TEXT
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      crop TEXT NOT NULL,
      question TEXT NOT NULL,
      ai_response TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      source TEXT NOT NULL,
      status TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expert_tickets (
      id TEXT PRIMARY KEY,
      farmer TEXT NOT NULL,
      crop TEXT NOT NULL,
      question TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      sla_hours_left INTEGER NOT NULL,
      ai_confidence TEXT NOT NULL,
      reply TEXT DEFAULT '',
      rating INTEGER,
      image_data_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expert_appointments (
      id TEXT PRIMARY KEY,
      queue_number TEXT NOT NULL,
      farmer TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      note TEXT DEFAULT '',
      status TEXT NOT NULL,
      meeting_link TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS compliance_level2_requests (
      id TEXT PRIMARY KEY,
      batch_code TEXT NOT NULL,
      farm_name TEXT NOT NULL,
      crop_name TEXT NOT NULL,
      partner_id TEXT NOT NULL,
      partner_name TEXT NOT NULL,
      sample_types_json TEXT NOT NULL,
      expected_date TEXT NOT NULL,
      status TEXT NOT NULL,
      result_note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS supply_batches_qr (
      code TEXT PRIMARY KEY,
      secret_pin TEXT NOT NULL,
      product_name TEXT NOT NULL,
      farm TEXT NOT NULL,
      region TEXT NOT NULL,
      standard TEXT NOT NULL,
      harvest_date TEXT NOT NULL,
      last_spray_date TEXT NOT NULL,
      phi_days_required INTEGER NOT NULL,
      phi_days_actual INTEGER NOT NULL,
      compliance_score INTEGER NOT NULL,
      lab_status TEXT NOT NULL,
      scan_count INTEGER NOT NULL DEFAULT 0,
      logs_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS farm_listings (
      id TEXT PRIMARY KEY,
      batch_code TEXT NOT NULL,
      farm_name TEXT NOT NULL,
      region TEXT NOT NULL,
      crop_id TEXT NOT NULL,
      crop_name TEXT NOT NULL,
      area_ha REAL NOT NULL,
      compliance_score INTEGER NOT NULL,
      phi_valid INTEGER NOT NULL,
      level2_status TEXT NOT NULL,
      estimated_yield TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enterprise_demands (
      id TEXT PRIMARY KEY,
      company TEXT NOT NULL,
      crop TEXT NOT NULL,
      volume TEXT NOT NULL,
      standard TEXT NOT NULL,
      region TEXT NOT NULL,
      price_range TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Đang mở',
      needs_expert_match INTEGER NOT NULL DEFAULT 0,
      technical_note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expert_recommendations (
      id TEXT PRIMARY KEY,
      demand_id TEXT DEFAULT '',
      demand_company TEXT NOT NULL DEFAULT '',
      demand_crop TEXT DEFAULT '',
      farm_listing_id TEXT NOT NULL,
      farm_name TEXT NOT NULL,
      batch_code TEXT DEFAULT '',
      crop_name TEXT DEFAULT '',
      compliance_score INTEGER DEFAULT 0,
      level2_status TEXT DEFAULT '',
      expert_user_id TEXT DEFAULT '',
      expert_name TEXT NOT NULL,
      expert_specialty TEXT DEFAULT '',
      technical_note TEXT NOT NULL,
      suggested_volume TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Chờ doanh nghiệp xem',
      linked_offer_id TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      company TEXT DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  try {
    db.exec('ALTER TABLE expert_appointments ADD COLUMN meeting_link TEXT DEFAULT "";');
  } catch {
    // Cột meeting_link đã tồn tại
  }

  for (const stmt of [
    "ALTER TABLE farms_plots ADD COLUMN puc_code TEXT DEFAULT '';",
    "ALTER TABLE compliance_level2_requests ADD COLUMN sample_weight TEXT DEFAULT '';",
    "ALTER TABLE compliance_level2_requests ADD COLUMN delivery_method TEXT DEFAULT '';",
  ]) {
    try {
      db.exec(stmt);
    } catch {
      // Cột đã tồn tại
    }
  }

  try {
    db.exec("ALTER TABLE users ADD COLUMN plan TEXT NOT NULL DEFAULT 'farmer_basic';");
    db.exec(`
      UPDATE users SET plan = 'farmer_pro' WHERE id = 'ACC-FARMER-01';
      UPDATE users SET plan = 'enterprise' WHERE id = 'ACC-ENT-01';
      UPDATE users SET plan = 'none' WHERE role IN ('expert', 'enterprise') AND id <> 'ACC-ENT-01';
    `);
  } catch {
    // Cột plan đã tồn tại
  }

  const plotAlterStmts = [
    "ALTER TABLE farms_plots ADD COLUMN terrain TEXT NOT NULL DEFAULT 'Đất phù sa đồng bằng';",
    "ALTER TABLE farms_plots ADD COLUMN capital_budget TEXT NOT NULL DEFAULT '20 – 50 triệu đ/vụ';",
    "ALTER TABLE farms_plots ADD COLUMN fertilizer_method TEXT NOT NULL DEFAULT 'Bón lót cải tạo đất (hữu cơ hoai + lân)';",
    "ALTER TABLE farms_plots ADD COLUMN cultivation_method TEXT NOT NULL DEFAULT 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)';",
  ];
  for (const stmt of plotAlterStmts) {
    try {
      db.exec(stmt);
    } catch {
      // Cột đã tồn tại
    }
  }

  const demandAlterStmts = [
    "ALTER TABLE enterprise_demands ADD COLUMN status TEXT NOT NULL DEFAULT 'Đang mở';",
    'ALTER TABLE enterprise_demands ADD COLUMN needs_expert_match INTEGER NOT NULL DEFAULT 0;',
    "ALTER TABLE enterprise_demands ADD COLUMN technical_note TEXT DEFAULT '';",
  ];
  for (const stmt of demandAlterStmts) {
    try {
      db.exec(stmt);
    } catch {
      // Cột đã tồn tại
    }
  }

  const offerCols = db.prepare('PRAGMA table_info(enterprise_offers)').all();
  const hasRichOfferCols = offerCols.some((c) => c.name === 'id');
  if (offerCols.length > 0 && !hasRichOfferCols) {
    db.exec('DROP TABLE enterprise_offers;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS enterprise_offers (
      id TEXT PRIMARY KEY,
      offer_key TEXT NOT NULL UNIQUE,
      enterprise_user_id TEXT,
      company_name TEXT NOT NULL DEFAULT '',
      farm_listing_id TEXT DEFAULT '',
      farm_name TEXT NOT NULL DEFAULT '',
      batch_code TEXT DEFAULT '',
      crop_name TEXT DEFAULT '',
      message TEXT DEFAULT '',
      proposed_price TEXT DEFAULT '',
      proposed_volume TEXT DEFAULT '',
      recommendation_id TEXT DEFAULT '',
      endorsed_by_expert TEXT DEFAULT '',
      expert_note TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Chờ nông dân phản hồi',
      created_at TEXT NOT NULL
    );
  `);

  const offerAlterStmts = [
    "ALTER TABLE enterprise_offers ADD COLUMN proposed_price TEXT DEFAULT '';",
    "ALTER TABLE enterprise_offers ADD COLUMN proposed_volume TEXT DEFAULT '';",
    "ALTER TABLE enterprise_offers ADD COLUMN recommendation_id TEXT DEFAULT '';",
    "ALTER TABLE enterprise_offers ADD COLUMN endorsed_by_expert TEXT DEFAULT '';",
    "ALTER TABLE enterprise_offers ADD COLUMN expert_note TEXT DEFAULT '';",
  ];
  for (const stmt of offerAlterStmts) {
    try {
      db.exec(stmt);
    } catch {
      // Cột đã tồn tại
    }
  }

  return db;
}

export function seedDatabase(db, forceReset = false) {
  if (!forceReset) {
    const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
    if (countRow.cnt > 0) return;
  } else {
    db.exec(`
      DELETE FROM users;
      DELETE FROM farms_plots;
      DELETE FROM farming_logs;
      DELETE FROM ai_conversations;
      DELETE FROM expert_tickets;
      DELETE FROM expert_appointments;
      DELETE FROM compliance_level2_requests;
      DELETE FROM supply_batches_qr;
      DELETE FROM farm_listings;
      DELETE FROM enterprise_demands;
      DELETE FROM enterprise_offers;
      DELETE FROM expert_recommendations;
      DELETE FROM contact_leads;
      DELETE FROM ai_usage;
    `);
  }

  const insertUser = db.prepare(`
    INSERT INTO users (id, role, full_name, identifier, organization, region, specialty, plan, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertUser.run(
    'ACC-FARMER-01',
    'farmer',
    'Hộ nông dân Thí điểm #01',
    'nongdan@agrimentor.vn',
    'HTX Địa bàn 1',
    'Địa bàn thí điểm 1',
    '',
    'farmer_pro',
    hashPassword('123456'),
    getOffsetIsoDate(15)
  );
  insertUser.run(
    'ACC-ENT-01',
    'enterprise',
    'Nguyễn Minh — Thu mua',
    'doanhnghiep@agrimentor.vn',
    'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)',
    'Địa bàn thí điểm 1',
    '',
    'enterprise',
    hashPassword('123456'),
    getOffsetIsoDate(15)
  );
  insertUser.run(
    'ACC-EXP-01',
    'expert',
    'TS. Nguyễn Văn Nam',
    'chuyengia@agrimentor.vn',
    'Hội đồng Nông học đối tác',
    'Hà Nội',
    'Bảo vệ thực vật',
    'none',
    hashPassword('123456'),
    getOffsetIsoDate(15)
  );

  db.prepare(`
    INSERT INTO farms_plots (id, user_id, farm_name, region, area_ha, crop_id, target_standard, planting_date, checked_ids_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'PLOT-01',
    'ACC-FARMER-01',
    'Hộ nông dân Thí điểm #01 — HTX Địa bàn 1',
    'Địa bàn thí điểm 1',
    0.5,
    'rice',
    'VietGAP (TCVN 11892-1:2026)',
    getOffsetIsoDate(42),
    JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']),
    getOffsetIsoDate(0)
  );

  const insertLog = db.prepare(`
    INSERT INTO farming_logs (id, user_id, date, type, material, phi_days, note, image_data_url, warning, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertLog.run('LOG-04', 'ACC-FARMER-01', getOffsetIsoDate(10), 'pesticide', 'Chế phẩm sinh học Bt (Bacillus thuringiensis)', 1, 'Phun phòng sâu cuốn lá lúc chiều mát, liều lượng theo khuyến cáo (PHI 0–1 ngày).', null, null, `${getOffsetIsoDate(10)} 17:20`);
  insertLog.run('LOG-03', 'ACC-FARMER-01', getOffsetIsoDate(16), 'fertilizer', 'NPK vi sinh + Kali cân đối (trong danh mục)', 0, 'Bón thúc giai đoạn làm đòng theo quy trình lúa phát thải thấp SRP.', null, null, `${getOffsetIsoDate(16)} 08:15`);
  insertLog.run('LOG-02', 'ACC-FARMER-01', getOffsetIsoDate(26), 'water', 'Tưới ngập khô xen kẽ AWD (nguồn nước QCVN 08-MT)', 0, 'Rút nước giữa vụ xuống -12 cm so với mặt ruộng để giảm phát thải CH4 và chống đổ ngã.', null, null, `${getOffsetIsoDate(26)} 07:30`);
  insertLog.run('LOG-01', 'ACC-FARMER-01', getOffsetIsoDate(42), 'seed', 'Giống lúa ST25 xác nhận (65 kg/ha, có hóa đơn đại lý)', 0, 'Sạ hàng mật độ thưa < 70 kg/ha sau khi cày vùi rơm rạ và bón lót Trichoderma.', null, null, `${getOffsetIsoDate(42)} 06:45`);

  const insertBatch = db.prepare(`
    INSERT INTO supply_batches_qr (code, secret_pin, product_name, farm, region, standard, harvest_date, last_spray_date, phi_days_required, phi_days_actual, compliance_score, lab_status, scan_count, logs_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertBatch.run(
    'AM-RICE-2026-089',
    '839201',
    'Lúa gạo chất lượng cao SRP · VietGAP — Lô 089',
    'HTX Thí điểm Địa bàn 1 (Dự án AgriMentor Nhóm 2)',
    'Đồng bằng sông Hồng',
    'VietGAP (TCVN 11892-1:2026) · SRP',
    '24/11/2026',
    '08/11/2026',
    7,
    16,
    92,
    'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)',
    1,
    JSON.stringify([
      { date: '01/09/2026', event: 'Sạ hàng giống ST25 xác nhận (65 kg/ha), bón lót Trichoderma phân hủy rơm rạ' },
      { date: '22/09/2026', event: 'Áp dụng tưới ngập khô xen kẽ AWD (-12 cm), nguồn nước đạt QCVN 08:2023/BTNMT' },
      { date: '08/11/2026', event: 'Phun chế phẩm sinh học Bt phòng sâu cuốn lá (PHI 0–1 ngày)' },
      { date: '24/11/2026', event: 'Thu hoạch, cuốn rơm không đốt — đủ 16 ngày cách ly, mở khóa tem QR' },
    ])
  );
  insertBatch.run(
    'AM-COFF-2026-042',
    '512094',
    'Cà phê Robusta EUDR · 4C — Lô 042',
    'Tổ hợp tác Thí điểm Địa bàn 2',
    'Tây Nguyên (Cao nguyên)',
    'EUDR · Rainforest Alliance · VietGAP 2026',
    '25/11/2026',
    '15/11/2026',
    7,
    10,
    88,
    'Đã hoàn tất Sơ kiểm Mức 1 (88%)',
    2,
    JSON.stringify([
      { date: '25/10/2026', event: 'Định vị Polygon GPS vùng trồng đạt chuẩn chống phá rừng EUDR (sau 31/12/2020)' },
      { date: '15/11/2026', event: 'Phun dầu khoáng sinh học trừ rệp sáp (cách ly 10 ngày)' },
      { date: '25/11/2026', event: 'Thu hái chọn quả chín đỏ ≥ 95%, phơi giàn đạt TCVN 9278' },
    ])
  );
  insertBatch.run(
    'AM-DURI-2026-015',
    '647290',
    'Sầu riêng Ri6 PUC/PHC · GLOBALG.A.P. — Lô 015',
    'Nhóm hộ Sầu riêng Địa bàn 1',
    'Đồng bằng sông Cửu Long',
    'PUC & PHC (NĐ 38/2026) · GLOBALG.A.P.',
    '22/11/2026',
    '01/11/2026',
    14,
    21,
    84,
    'Đạt kiểm định Mức 2 (Đạt ngưỡng Cadimi & Không chất vàng O)',
    1,
    JSON.stringify([
      { date: '10/08/2026', event: 'Kiểm tra đất & phân bón đầu vào đạt ngưỡng Cadimi an toàn, gắn mã PUC' },
      { date: '05/09/2026', event: 'Xiết nước xử lý ra hoa đồng loạt, tuyển trái đúng tán' },
      { date: '01/11/2026', event: 'Phun chế phẩm sinh học Abamectin kiểm soát nhện đỏ (PHI = 14 ngày)' },
    ])
  );

  const insertListing = db.prepare(`
    INSERT INTO farm_listings (id, batch_code, farm_name, region, crop_id, crop_name, area_ha, compliance_score, phi_valid, level2_status, estimated_yield)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertListing.run('FL-01', 'AM-RICE-2026-089', 'HTX Thí điểm Địa bàn 1', 'Đồng bằng sông Hồng', 'rice', 'Cây lúa', 3.2, 92, 1, 'Đạt chuẩn MRL', '12 tấn / tháng');
  insertListing.run('FL-02', 'AM-COFF-2026-042', 'Tổ hợp tác Thí điểm Địa bàn 2', 'Tây Nguyên (Cao nguyên)', 'coffee', 'Cây cà phê', 4.5, 88, 1, 'Chờ lấy mẫu Mức 2', '8 tấn / vụ');
  insertListing.run('FL-03', 'AM-DURI-2026-015', 'Nhóm hộ Sầu riêng Địa bàn 1', 'Đồng bằng sông Cửu Long', 'durian', 'Cây sầu riêng', 5.5, 84, 1, 'Đạt chuẩn MRL', '18 tấn / vụ');

  const insertDemand = db.prepare(`
    INSERT INTO enterprise_demands (id, company, crop, volume, standard, region, price_range, status, needs_expert_match, technical_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDemand.run('d1', 'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)', 'Cây lúa', '5 tấn / tuần', 'SRP + VietGAP 2026 (Sơ kiểm Mức 1 ≥ 80%)', 'Đồng bằng sông Hồng', '18.000 – 22.000đ/kg', 'Đang mở', 1, 'Cần vùng sạ thưa < 70 kg/ha, áp dụng tưới AWD, Sơ kiểm ≥ 85% và PHI đạt chuẩn.', getOffsetIsoDate(3));
  insertDemand.run('d2', 'Hệ thống Rang xay & Xuất khẩu Cà phê (Đối tác B)', 'Cây cà phê', '10 tấn / tháng', 'EUDR (GPS Polygon) + Rainforest Alliance', 'Tây Nguyên (Cao nguyên)', '95.000 – 115.000đ/kg', 'Đang mở', 1, 'Ưu tiên tổ hợp tác có tọa độ đa giác GPS không lấn rừng và tỷ lệ quả chín ≥ 95%.', getOffsetIsoDate(2));
  insertDemand.run('d3', 'Đơn vị Đóng gói & Xuất khẩu Trái cây (Đối tác C)', 'Cây sầu riêng', '20 tấn / tháng', 'PUC/PHC (NĐ 38/2026) + GLOBALG.A.P. + Kiểm định Mức 2', 'Toàn quốc', '75.000 – 95.000đ/kg', 'Đang mở', 0, '', getOffsetIsoDate(1));

  const insertTicket = db.prepare(`
    INSERT INTO expert_tickets (id, farmer, crop, question, category, status, sla_hours_left, ai_confidence, reply, rating, image_data_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertTicket.run('TK-104', 'Hộ nông dân Thí điểm #01 (HTX Địa bàn 1)', 'Cây lúa (Ngày 43)', 'Lá lúa có vết đốm nâu và sâu cuốn lá nhẹ, trời ẩm 3 ngày nay. AI gợi ý phòng trừ sinh học nhưng tôi muốn hỏi chế phẩm nào phun an toàn khi sắp trổ?', 'Bảo vệ thực vật', 'Chờ chuyên gia', 6, 'Trung bình (Chuyển tiếp)', '', null, null, getOffsetIsoDate(0));
  insertTicket.run('TK-103', 'Hộ nông dân Thí điểm #02 (THT Địa bàn 2)', 'Cây sầu riêng (Ngày 150)', 'Vườn sầu riêng sắp thu hoạch xuất khẩu bị nhện đỏ, có được phun thuốc hóa học nhóm Pyrethroid không?', 'Quản lý dịch hại (IPM)', 'Đã trả lời', 0, 'Cảnh báo rủi ro cao', 'Chuyên gia BVTV (TS. Nguyễn Văn Nam): Sầu riêng còn 14 ngày thu hoạch không dùng thuốc hóa học PHI dài. Khuyến nghị dùng chế phẩm nấm xanh Metarhizium (PHI 0–1 ngày) hoặc dầu khoáng/dầu Neem (PHI 3 ngày), kiểm tra lại tồn dư MRL và ghi đủ vào nhật ký.', 5, null, getOffsetIsoDate(1));

  db.prepare(`
    INSERT INTO expert_appointments (id, queue_number, farmer, category, date, time_slot, note, status, meeting_link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('LH-01', 'STT #01', 'Hộ nông dân Thí điểm #01 — HTX Địa bàn 1', 'Bảo vệ thực vật', getOffsetIsoDate(-2), '09:00 – 09:30', 'Tư vấn kiểm tra bệnh đạo ôn lá lúa và điều chỉnh mực nước AWD giai đoạn làm đòng.', 'Đã xác nhận', 'https://meet.jit.si/AgriMentor-LH01');

  db.prepare(`
    INSERT INTO enterprise_offers (id, offer_key, enterprise_user_id, company_name, farm_listing_id, farm_name, batch_code, crop_name, message, proposed_price, proposed_volume, recommendation_id, endorsed_by_expert, expert_note, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'OFF-01',
    'farm-FL-01',
    'ACC-ENT-01',
    'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)',
    'FL-01',
    'HTX Thí điểm Địa bàn 1',
    'AM-RICE-2026-089',
    'Cây lúa',
    'Đề nghị ký thỏa thuận bao tiêu 5 tấn/tuần cho lô lúa SRP/VietGAP đạt Sơ kiểm 92% và Mức 2 MRL.',
    '20.000đ/kg',
    '3 tấn / tuần',
    '',
    '',
    '',
    'Chờ nông dân phản hồi',
    getOffsetIsoDate(1)
  );

  db.prepare(`
    INSERT INTO expert_recommendations (id, demand_id, demand_company, demand_crop, farm_listing_id, farm_name, batch_code, crop_name, compliance_score, level2_status, expert_user_id, expert_name, expert_specialty, technical_note, suggested_volume, status, linked_offer_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'REC-01',
    'd2',
    'Hệ thống Rang xay & Xuất khẩu Cà phê (Đối tác B)',
    'Cây cà phê',
    'FL-02',
    'Tổ hợp tác Thí điểm Địa bàn 2',
    'AM-COFF-2026-042',
    'Cây cà phê',
    88,
    'Chờ lấy mẫu Mức 2',
    'ACC-EXP-01',
    'TS. Nguyễn Văn Nam',
    'Bảo vệ thực vật',
    'Đã rà soát nhật ký lô AM-COFF-2026-042: có tọa độ GPS Polygon đạt chuẩn EUDR, chỉ phun dầu khoáng sinh học (cách ly 10 ngày — Đạt), điểm Sơ kiểm 88%. Sẵn sàng thu mua (Đạt Mức 1) — Chờ kết quả Mức 2.',
    '8 tấn / vụ',
    'Chờ doanh nghiệp xem',
    '',
    getOffsetIsoDate(0)
  );

  db.prepare(`
    INSERT INTO compliance_level2_requests (id, batch_code, farm_name, crop_name, partner_id, partner_name, sample_types_json, expected_date, status, result_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('KD-201', 'AM-RICE-2026-089', 'HTX Thí điểm Địa bàn 1', 'Cây lúa', 'lab1', 'Trung tâm Kiểm nghiệm Nông sản Vùng 1', JSON.stringify(['Nông sản (dư lượng MRL)', 'Nước tưới (QCVN 08-MT)']), getOffsetIsoDate(-1), 'Chờ lấy mẫu', 'Đang chờ lấy mẫu kiểm nghiệm MRL & nước tưới QCVN 03/08:2023/BTNMT tại hiện trường.', getOffsetIsoDate(4));

  const insertAiLog = db.prepare(`
    INSERT INTO ai_conversations (id, crop, question, ai_response, risk_level, source, status, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAiLog.run('AI-LOG-02', 'Cây chè', 'Có phun được Chlorpyrifos cho nương chè sắp hái búp không?', 'Đã chặn khuyến cáo thuốc ngoài danh mục / cấm sử dụng; chuyển cảnh báo an toàn & đề xuất gặp chuyên gia.', 'Cao', 'TCVN 11892-1:2026 · Mục 4.6 (Danh mục BVTV)', 'Cảnh báo - Chờ rà soát', `${getOffsetIsoDate(0)} 08:10`);
  insertAiLog.run('AI-LOG-01', 'Cây lúa', 'Mực nước tưới ngập khô xen kẽ (AWD) giai đoạn đẻ nhánh giữ bao nhiêu cm?', 'Để mực nước ruộng rút tự nhiên xuống khoảng -15 cm dưới mặt đất rồi bơm bổ sung, giúp rễ ăn sâu và giảm phát thải khí CH4.', 'Thấp', 'TCVN 11892-1:2026 · Quy trình SRP/AWD', 'An toàn', `${getOffsetIsoDate(1)} 14:25`);
}
