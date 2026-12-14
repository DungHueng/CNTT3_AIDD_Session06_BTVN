import {useEffect, useState} from 'react';
import {api} from './api.js';
import {formatDate, timeRange, today} from './dates.js';
import {DateInput, TimeSelect} from './fields.jsx';

const initialForm = () => ({roomId: '', title: '', date: today(), startTime: '09:00', endTime: '10:00'});

// Kiểm trước khi gửi để báo lỗi rõ ràng; API vẫn kiểm lại.
export function checkBooking(form) {
  if (!form.title.trim()) return 'Vui lòng nhập nội dung cuộc họp.';
  if (!form.date) return 'Ngày không hợp lệ, hãy nhập dạng ngày/tháng/năm, ví dụ 14/12/2026.';
  if (form.endTime <= form.startTime) return 'Giờ kết thúc phải sau giờ bắt đầu.';
  return '';
}

export const bookedMessage = (booking) =>
  `Đã đặt ${booking.roomName} ngày ${formatDate(booking.date)}, ${timeRange(booking)}.`;

export default function BookingForm() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/rooms')
      .then((list) => {
        setRooms(list);
        setForm((current) => (current.roomId || !list.length ? current : {...current, roomId: String(list[0].id)}));
      })
      .catch((error) => setMessage({error: true, text: error.message}));
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    const problem = checkBooking(form);
    if (problem) return setMessage({error: true, text: problem});
    setBusy(true);
    try {
      const booking = await api('/api/bookings', {method: 'POST', body: form});
      setMessage({error: false, text: bookedMessage(booking)});
      setForm({...form, title: ''});
    } catch (error) {
      setMessage({error: true, text: error.message});
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Đặt phòng</h1>
      <form className="card form" onSubmit={submit}>
        <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
        <label>Nội dung <input {...field('title')} /></label>
        <label>Ngày <DateInput value={form.date} onChange={(date) => setForm({...form, date: date ?? ''})} /></label>
        <div className="row">
          <label>Từ <TimeSelect {...field('startTime')} /></label>
          <label>Đến <TimeSelect {...field('endTime')} /></label>
        </div>
        <div><button className="btn-primary" disabled={busy}>Đặt phòng</button></div>
        {message && <p className={message.error ? 'msg msg-error' : 'msg msg-ok'} role="status">{message.text}</p>}
      </form>
    </>
  );
}
