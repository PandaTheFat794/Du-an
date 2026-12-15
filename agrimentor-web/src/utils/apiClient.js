const TOKEN_KEY = 'agrimentor_v2_token';
const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, token, adminPasscode, timeoutMs = 8000 } = {}
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = { 'Content-Type': 'application/json' };
  const activeToken = token ?? getAuthToken();
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }
  if (adminPasscode) {
    headers['x-admin-passcode'] = adminPasscode;
  }

  try {
    const targetUrl = /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`;
    const response = await fetch(targetUrl, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Lỗi máy chủ (${response.status})`);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Hết thời gian kết nối tới API server.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
