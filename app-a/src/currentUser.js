// Chưa có đăng nhập: người dùng thử duy nhất là "Nam".
export const CURRENT_USER = 'Nam';

const pad = (n) => String(n).padStart(2, '0');
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const today = () => toIso(new Date());

// Dữ liệu giữ dạng 2026-12-14; người dùng thấy 14/12/2026.
export const formatDate = (iso) => {
  const [y, m, d] = String(iso).split('-');
  return d && m && y ? `${d}/${m}/${y}` : iso;
};

export const parseDate = (text) => {
  const match = String(text).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, d, m, y] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getDate() === d && date.getMonth() === m - 1 ? toIso(date) : null;
};

export const addDays = (iso, days) => {
  const [y, m, d] = iso.split('-').map(Number);
  return toIso(new Date(y, m - 1, d + days));
};
