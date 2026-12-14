import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {addDays, formatDate, today} from './currentUser.js';

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [date, setDate] = useState(today());
  const [bookings, setBookings] = useState([]);
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => setError('Không tải được danh sách phòng'));
  }, []);

  const loadBookings = () =>
    fetch(`/api/bookings?status=booked&date=${encodeURIComponent(date)}`)
      .then((response) => response.json())
      .then(setBookings)
      .catch(() => setError('Không tải được lịch đặt phòng'));

  useEffect(() => {
    loadBookings();
  }, [date]);

  return (
    <section>
      <h1>Phòng họp</h1>
      <div className="date-chip">
        <button type="button" className="link" aria-label="Ngày trước" onClick={() => setDate(addDays(date, -1))}>‹</button>
        <span>Ngày: {formatDate(date)}</span>
        <button type="button" className="link" aria-label="Ngày sau" onClick={() => setDate(addDays(date, 1))}>›</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="cards">
        {rooms.map((room) => {
          const roomBookings = bookings.filter((booking) => booking.roomId === room.id);
          return (
            <article key={room.id} className="card">
              <h3>{room.name}</h3>
              <p>Sức chứa: {room.capacity} người</p>
              {roomBookings.length === 0 ? (
                <p>Còn trống cả ngày</p>
              ) : (
                roomBookings.map((booking) => <p key={booking.id}>{booking.startTime}–{booking.endTime} đã đặt</p>)
              )}
              {bookingRoomId === room.id ? (
                <BookingForm
                  rooms={rooms}
                  roomId={room.id}
                  date={date}
                  onBooked={(form) => (form.date !== date ? setDate(form.date) : loadBookings())}
                  onCancel={() => setBookingRoomId(null)}
                />
              ) : (
                <button className="primary" onClick={() => setBookingRoomId(room.id)}>Đặt phòng này</button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
