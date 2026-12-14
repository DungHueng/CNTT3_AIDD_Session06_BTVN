import {useCallback, useEffect, useState} from 'react';
import {api} from './api.js';
import {addDays, timeRange, today} from './dates.js';
import {DateInput, TimeSelect} from './fields.jsx';
import {bookedMessage, checkBooking} from './BookingForm.jsx';

function QuickBook({room, date, onDone, onCancel}) {
  const [form, setForm] = useState({title: '', startTime: '09:00', endTime: '10:00'});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    const payload = {...form, roomId: room.id, date};
    const problem = checkBooking(payload);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      onDone(await api('/api/bookings', {method: 'POST', body: payload}));
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  return (
    <form className="quick-book" onSubmit={submit}>
      <label>Nội dung <input autoFocus {...field('title')} /></label>
      <div className="row">
        <label>Từ <TimeSelect {...field('startTime')} /></label>
        <label>Đến <TimeSelect {...field('endTime')} /></label>
      </div>
      {error && <p className="msg msg-error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn-primary" disabled={busy}>Xác nhận đặt</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Hủy bỏ</button>
      </div>
    </form>
  );
}

export default function RoomsPage() {
  const [date, setDate] = useState(today);
  const [rooms, setRooms] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [openRoom, setOpenRoom] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async (day) => {
    try {
      const [roomList, bookingList] = await Promise.all([
        api('/api/rooms'),
        api(`/api/bookings?date=${day}&status=booked`),
      ]);
      setRooms(roomList);
      setBookings(bookingList);
    } catch (error) {
      setRooms((current) => current ?? []);
      setMessage({error: true, text: error.message});
    }
  }, []);

  useEffect(() => {
    if (date) load(date);
  }, [date, load]);

  const changeDate = (next) => {
    setOpenRoom(null);
    setMessage(null);
    setDate(next);
  };

  return (
    <>
      <h1>Phòng họp</h1>
      <div className="date-bar">
        <button type="button" className="btn-icon" aria-label="Ngày trước" disabled={!date} onClick={() => changeDate(addDays(date, -1))}>‹</button>
        <label className="date-pill">Ngày: <DateInput value={date} onChange={(next) => next && changeDate(next)} aria-label="Ngày" /></label>
        <button type="button" className="btn-icon" aria-label="Ngày sau" disabled={!date} onClick={() => changeDate(addDays(date, 1))}>›</button>
      </div>
      {message && <p className={message.error ? 'msg msg-error' : 'msg msg-ok'} role="status">{message.text}</p>}
      {rooms === null ? (
        <p className="muted">Đang tải…</p>
      ) : (
        <div className="cards">
          {rooms.map((room) => {
            const taken = bookings.filter((booking) => booking.roomId === room.id);
            return (
              <article className="card" key={room.id}>
                <h2>{room.name}</h2>
                <p>Sức chứa: {room.capacity} người</p>
                {taken.length === 0 ? <p>Còn trống cả ngày</p> : taken.map((booking) => <p key={booking.id}>{timeRange(booking)} đã đặt</p>)}
                {openRoom === room.id ? (
                  <QuickBook
                    room={room}
                    date={date}
                    onCancel={() => setOpenRoom(null)}
                    onDone={(booking) => {
                      setOpenRoom(null);
                      setMessage({error: false, text: bookedMessage(booking)});
                      load(date);
                    }}
                  />
                ) : (
                  <button className="btn-primary" onClick={() => { setMessage(null); setOpenRoom(room.id); }}>Đặt phòng này</button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
