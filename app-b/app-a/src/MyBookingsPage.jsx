import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDate} from './currentUser.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [message, setMessage] = useState(null);
  const [asking, setAsking] = useState(null);

  const load = () =>
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((response) => response.json())
      .then(setBookings)
      .catch(() => setMessage({ok: false, text: 'Không tải được lịch của bạn'}));

  useEffect(() => {
    load();
  }, []);

  // Hỏi lại bằng hộp tự dựng: nút của window.confirm theo ngôn ngữ trình duyệt (OK/Cancel).
  const cancel = async (booking) => {
    setAsking(null);
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'POST', body: JSON.stringify({owner: CURRENT_USER})});
      const result = await response.json();
      setMessage(response.ok ? {ok: true, text: 'Đã hủy lịch'} : {ok: false, text: result.error});
    } catch {
      setMessage({ok: false, text: 'Không kết nối được máy chủ'});
    }
    load();
  };

  return (
    <section>
      <h1>Lịch của tôi</h1>
      {message && <p className={message.ok ? 'success' : 'error'}>{message.text}</p>}
      {bookings === null ? (
        !message && <p className="muted">Đang tải…</p>
      ) : bookings.length === 0 ? (
        <p>Bạn chưa đặt lịch nào.</p>
      ) : (
        <div className="cards">
          {bookings.map((booking) => {
            const cancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card">
                <h3>{booking.title}</h3>
                <p>{booking.roomName}</p>
                <p>{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</p>
                <p><span className={cancelled ? 'badge cancelled' : 'badge booked'}>{cancelled ? 'Đã hủy' : 'Đã đặt'}</span></p>
                {!cancelled && <button className="outline" onClick={() => setAsking(booking)}>Hủy lịch</button>}
              </article>
            );
          })}
        </div>
      )}
      {asking && (
        <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="dialog">
            <h3 id="confirm-title">Hủy lịch này?</h3>
            <p><strong>{asking.title}</strong> · {asking.roomName}<br />{formatDate(asking.date)} · {asking.startTime}–{asking.endTime}</p>
            <div className="actions">
              <button className="primary" onClick={() => cancel(asking)}>Đồng ý hủy lịch</button>
              <button className="secondary" onClick={() => setAsking(null)}>Không hủy</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
