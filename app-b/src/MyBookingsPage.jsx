import {useEffect, useRef, useState} from 'react';
import {api} from './api.js';
import {formatDate, timeRange} from './dates.js';

// Hộp xác nhận tự làm để nút bấm bằng tiếng Việt (window.confirm hiện "OK/Cancel").
function ConfirmDialog({booking, busy, error, onConfirm, onClose}) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="dialog" onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="confirm-title">
      <h2 id="confirm-title">Hủy lịch này?</h2>
      <p>
        <strong>{booking.title}</strong> · {booking.roomName}<br />
        {formatDate(booking.date)} · {timeRange(booking)}
      </p>
      {error && <p className="msg msg-error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn-primary" disabled={busy} onClick={onConfirm}>Đồng ý hủy lịch</button>
        <button className="btn-secondary" autoFocus onClick={onClose}>Hủy bỏ</button>
      </div>
    </dialog>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const load = () =>
    api('/api/bookings?mine=1')
      .then((list) => { setBookings(list); setLoadError(''); })
      .catch((error) => { setBookings((current) => current ?? []); setLoadError(error.message); });

  useEffect(() => { load(); }, []);

  const confirmCancel = async () => {
    setBusy(true);
    try {
      const cancelled = await api(`/api/bookings/${confirming.id}/cancel`, {method: 'POST'});
      setBookings((list) => list.map((item) => (item.id === cancelled.id ? cancelled : item)));
      setMessage(`Đã hủy lịch "${cancelled.title}" ngày ${formatDate(cancelled.date)}, ${timeRange(cancelled)}.`);
      setConfirming(null);
    } catch (error) {
      setCancelError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Lịch của tôi</h1>
      {loadError && <p className="msg msg-error" role="alert">{loadError}</p>}
      {message && <p className="msg msg-ok" role="status">{message}</p>}
      {bookings === null ? (
        <p className="muted">Đang tải…</p>
      ) : bookings.length === 0 && !loadError ? (
        <p className="muted">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="cards">
          {bookings.map((booking) => (
            <article className="card" key={booking.id}>
              <h2>{booking.title}</h2>
              <p>{booking.roomName}</p>
              <p>{formatDate(booking.date)} · {timeRange(booking)}</p>
              {booking.status === 'cancelled'
                ? <span className="badge badge-cancelled">Đã hủy</span>
                : <span className="badge badge-booked">Đã đặt</span>}
              {booking.status === 'booked' && (
                <div>
                  <button className="btn-outline" onClick={() => { setMessage(''); setCancelError(''); setConfirming(booking); }}>Hủy lịch</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      {confirming && (
        <ConfirmDialog booking={confirming} busy={busy} error={cancelError} onConfirm={confirmCancel} onClose={() => setConfirming(null)} />
      )}
    </>
  );
}
