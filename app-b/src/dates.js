// Dữ liệu giữ dạng 2026-12-14; người dùng chỉ thấy 14/12/2026 (AGENTS.md, quyết định 3).
export function formatDate(iso) {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export function parseDate(text) {
  const match = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return toIso(date);
}

export function toIso(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const today = () => toIso(new Date());

export function addDays(iso, days) {
  const [year, month, day] = iso.split('-').map(Number);
  return toIso(new Date(year, month - 1, day + days));
}

export const timeRange = (booking) => `${booking.startTime}–${booking.endTime}`;
