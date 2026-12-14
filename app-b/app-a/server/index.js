import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return null;
  }
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const where = [];
    const params = [];
    for (const [param, column] of [['date', 'b.date'], ['owner', 'b.owner'], ['roomId', 'b.room_id'], ['status', 'b.status']]) {
      const value = url.searchParams.get(param);
      if (value) {
        where.push(`${column} = ?`);
        params.push(value);
      }
    }
    const sql = `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
        b.start_time AS startTime, b.end_time AS endTime, b.status
      FROM bookings b JOIN rooms r ON r.id = b.room_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY b.date, b.start_time`;
    return send(response, 200, db.prepare(sql).all(...params));
  }
  const cancelPath = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'POST' && cancelPath) {
    const body = await readJson(request);
    if (!body?.owner) return send(response, 400, {error: 'Thiếu người đặt'});
    const result = db
      .prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND owner = ? AND status = 'booked'")
      .run(Number(cancelPath[1]), body.owner);
    if (result.changes === 0) return send(response, 404, {error: 'Không tìm thấy lịch đang đặt này của bạn'});
    return send(response, 200, {ok: true});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    const body = await readJson(request);
    if (!body) return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    const {roomId, owner, title, date, startTime, endTime} = body;
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ? AND status = 'booked'")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
