import {createServer} from 'node:http';
import {db} from './db.js';

// Chỉ có một người dùng, chưa có đăng nhập (AGENTS.md, quyết định 11).
const CURRENT_USER = 'Nam';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
};

const isDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};
const isTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const bookingColumns = `
  b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
  b.start_time AS startTime, b.end_time AS endTime, b.status
  FROM bookings b JOIN rooms r ON r.id = b.room_id`;

const createBooking = async (request, response) => {
  const body = await readJson(request);
  if (!body) return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
  const roomId = Number(body.roomId);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const {date, startTime, endTime} = body;
  if (!Number.isInteger(roomId) || !db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)) {
    return send(response, 400, {error: 'Phòng không tồn tại'});
  }
  if (!title) return send(response, 400, {error: 'Vui lòng nhập nội dung cuộc họp'});
  if (!isDate(date)) return send(response, 400, {error: 'Ngày không hợp lệ'});
  if (!isTime(startTime) || !isTime(endTime)) return send(response, 400, {error: 'Giờ không hợp lệ'});
  if (endTime <= startTime) return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});

  // Lịch đã hủy không còn chiếm phòng (quyết định 6).
  const clash = db
    .prepare(`SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?`)
    .get(roomId, date, endTime, startTime);
  if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

  const {lastInsertRowid} = db
    .prepare(`INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')`)
    .run(roomId, CURRENT_USER, title, date, startTime, endTime);
  return send(response, 201, db.prepare(`SELECT ${bookingColumns} WHERE b.id = ?`).get(lastInsertRowid));
};

const listBookings = (url, response) => {
  const where = [];
  const params = [];
  if (url.searchParams.get('mine') === '1') {
    where.push('b.owner = ?');
    params.push(CURRENT_USER);
  }
  const date = url.searchParams.get('date');
  if (date !== null) {
    if (!isDate(date)) return send(response, 400, {error: 'Ngày không hợp lệ'});
    where.push('b.date = ?');
    params.push(date);
  }
  const status = url.searchParams.get('status');
  if (status !== null) {
    if (status !== 'booked' && status !== 'cancelled') return send(response, 400, {error: 'Trạng thái không hợp lệ'});
    where.push('b.status = ?');
    params.push(status);
  }
  const sql = `SELECT ${bookingColumns} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY b.date, b.start_time, b.id`;
  return send(response, 200, db.prepare(sql).all(...params));
};

// Hủy là đổi trạng thái, không xóa dòng (quyết định 5).
const cancelBooking = (id, response) => {
  const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(id);
  if (!booking || booking.owner !== CURRENT_USER) return send(response, 404, {error: 'Không tìm thấy lịch này'});
  if (booking.status === 'cancelled') return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(id);
  return send(response, 200, db.prepare(`SELECT ${bookingColumns} WHERE b.id = ?`).get(id));
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    // Phòng chỉ được đọc; thêm, sửa, xóa phòng không có ở app này (quyết định 10).
    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
    }
    if (request.method === 'GET' && url.pathname === '/api/bookings') return listBookings(url, response);
    if (request.method === 'POST' && url.pathname === '/api/bookings') return await createBooking(request, response);
    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (request.method === 'POST' && cancelMatch) return cancelBooking(Number(cancelMatch[1]), response);
    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error(error);
    return send(response, 500, {error: 'Máy chủ gặp lỗi, vui lòng thử lại sau'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
