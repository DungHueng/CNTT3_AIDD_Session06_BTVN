import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {CURRENT_USER, formatDate, today} from './currentUser.js';

export default function BookingForm({rooms: givenRooms, roomId, date, onBooked, onCancel}) {
  const [rooms, setRooms] = useState(givenRooms ?? []);
  const [form, setForm] = useState({roomId: String(roomId ?? 1), title: '', date: date ?? today(), startTime: '09:00', endTime: '10:00'});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (givenRooms) return;
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => setMessage({ok: false, text: 'Không tải được danh sách phòng'}));
  }, [givenRooms]);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    if (!form.date) return setMessage({ok: false, text: 'Ngày chưa đúng dạng ngày/tháng/năm'});
    setSaving(true);
    try {
      const response = await fetch('/api/bookings', {method: 'POST', body: JSON.stringify({...form, owner: CURRENT_USER})});
      const result = await response.json();
      if (!response.ok) return setMessage({ok: false, text: result.error});
      const room = rooms.find((item) => String(item.id) === form.roomId);
      setMessage({ok: true, text: `Đã đặt ${room?.name ?? 'phòng'} ngày ${formatDate(form.date)}, ${form.startTime}–${form.endTime}`});
      setForm({...form, title: ''});
      onBooked?.(form);
    } catch {
      setMessage({ok: false, text: 'Không kết nối được máy chủ'});
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="booking-form" onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input required {...field('title')} /></label>
      <label>Ngày <DateField value={form.date} onChange={(iso) => setForm({...form, date: iso})} /></label>
      <label>Từ <input type="time" required {...field('startTime')} /></label>
      <label>Đến <input type="time" required {...field('endTime')} /></label>
      <div className="actions">
        <button className="primary" disabled={saving}>{saving ? 'Đang đặt…' : 'Đặt phòng'}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Đóng</button>}
      </div>
      {message && <p className={message.ok ? 'success' : 'error'}>{message.text}</p>}
    </form>
  );
}
