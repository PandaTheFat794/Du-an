const STORAGE_PREFIX = 'agrimentor_v2_';

export const LOG_TYPE_LABELS = {
  seed: 'Giống / Xuống giống',
  fertilizer: 'Phân bón',
  pesticide: 'Thuốc BVTV',
  water: 'Nước tưới / Chăm sóc',
  harvest: 'Thu hoạch & Sơ chế',
};

export const ROLE_LABELS = {
  farmer: 'Nông dân / HTX',
  enterprise: 'Doanh nghiệp thu mua',
  expert: 'Chuyên gia & Quản trị',
};

export function hashPassword(plainText = '') {
  const input = `agrimentor_v2_salt:${String(plainText)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function registerAccount(accounts = [], payload = {}) {
  const fullName = String(payload.fullName || '').trim();
  const identifier = String(payload.identifier || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const role = payload.role;

  if (!['farmer', 'enterprise', 'expert'].includes(role)) {
    return { ok: false, error: 'Vai trò tài khoản không hợp lệ.' };
  }
  if (fullName.length < 2) {
    return { ok: false, error: 'Vui lòng nhập họ và tên hợp lệ.' };
  }
  if (!identifier) {
    return { ok: false, error: 'Vui lòng nhập Email hoặc Số điện thoại đăng nhập.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
  }
  const duplicated = accounts.some(
    (acc) => acc.identifier.toLowerCase() === identifier
  );
  if (duplicated) {
    return { ok: false, error: 'Email hoặc Số điện thoại này đã được đăng ký.' };
  }

  const user = {
    id: `ACC-${Date.now().toString().slice(-5)}`,
    role,
    fullName,
    identifier,
    organization: String(payload.organization || '').trim(),
    region: String(payload.region || 'Địa bàn thí điểm 1').trim(),
    specialty: String(payload.specialty || '').trim(),
    plan: role === 'farmer' ? 'farmer_basic' : 'none',
    passwordHash: hashPassword(password),
    createdAt: getOffsetIsoDate(0),
  };

  return { ok: true, user, accounts: [user, ...accounts] };
}

export function authenticateAccount(accounts = [], identifier = '', password = '') {
  const normalizedId = String(identifier || '').trim().toLowerCase();
  if (!normalizedId || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.' };
  }
  const found = accounts.find(
    (acc) => acc.identifier.toLowerCase() === normalizedId
  );
  if (!found || found.passwordHash !== hashPassword(password)) {
    return { ok: false, error: 'Email/SĐT hoặc mật khẩu không chính xác.' };
  }
  return { ok: true, user: found };
}

export function canAccessPortal(currentUser, portalId) {
  return Boolean(currentUser && currentUser.role === portalId);
}

export function loadState(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveState(key, value) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage hoặc vượt dung lượng
  }
}

export function resetDemoStore() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Bỏ qua nếu không truy cập được localStorage
  }
}

export function getOffsetIsoDate(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatViDate(isoDateStr) {
  if (!isoDateStr || !isoDateStr.includes('-')) return isoDateStr || '';
  const [y, m, d] = isoDateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function calculateDaysBetween(isoDateStr, referenceDate = new Date()) {
  if (!isoDateStr) return 0;
  const parts = isoDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const [y, m, d] = parts;
  const target = new Date(y, m - 1, d);
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffMs = ref.getTime() - target.getTime();
  return Math.max(0, Math.floor(diffMs / 86400000));
}

export function getLatestSprayPhiStatus(logs = [], referenceDate = new Date()) {
  const sprays = logs
    .filter((item) => item.type === 'pesticide' && item.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (sprays.length === 0) {
    return {
      hasSpray: false,
      daysSinceLastSpray: 99,
      requiredPhi: 0,
      phiValid: true,
      lastSprayLog: null,
    };
  }

  const latest = sprays[0];
  const daysSinceLastSpray = calculateDaysBetween(latest.date, referenceDate);
  const requiredPhi = Number(latest.phiDays) > 0 ? Number(latest.phiDays) : 7;
  return {
    hasSpray: true,
    daysSinceLastSpray,
    requiredPhi,
    phiValid: daysSinceLastSpray >= requiredPhi,
    lastSprayLog: latest,
  };
}

export function evaluateCompliance(
  checkedIds = [],
  criteriaList = [],
  phiValid = true,
  hasRiskyLog = false
) {
  const mandatoryFailed = criteriaList.filter(
    (c) => c.mandatory && !checkedIds.includes(c.id)
  );
  const totalScore = criteriaList.reduce(
    (sum, c) => (checkedIds.includes(c.id) ? sum + c.weight : sum),
    0
  );
  const qrUnlocked =
    mandatoryFailed.length === 0 &&
    totalScore >= 80 &&
    Boolean(phiValid) &&
    !hasRiskyLog;
  return { mandatoryFailed, totalScore, hasRiskyLog, qrUnlocked };
}

export function detectRiskyMaterial(text = '', bannedKeywords = []) {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return null;
  return bannedKeywords.find((kw) => normalized.includes(kw.toLowerCase())) || null;
}

export function compressImageFile(file, maxWidth = 480, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải ảnh hợp lệ'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function exportLogsToCsv(logs = [], farmProfile = {}) {
  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const header = [
    'Hộ / Vùng trồng',
    'Ngày thực hiện',
    'Loại hoạt động',
    'Vật tư / Hoạt chất',
    'PHI (ngày)',
    'Ghi chú',
    'Cảnh báo an toàn',
    'Thời điểm ghi nhận',
  ];
  const rows = logs.map((l) => [
    farmProfile.farmName || 'Hộ thí điểm',
    formatViDate(l.date),
    LOG_TYPE_LABELS[l.type] || l.type,
    l.material,
    l.type === 'pesticide' ? l.phiDays : 0,
    l.note,
    l.warning || 'Không',
    l.createdAt || '',
  ]);
  const csvBody = [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nhat-ky-canh-tac-${getOffsetIsoDate(0)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getBatchTraceUrl(batchCode) {
  if (typeof window === 'undefined') return `#/trace/${batchCode}`;
  return `${window.location.origin}/#/trace/${batchCode}`;
}
