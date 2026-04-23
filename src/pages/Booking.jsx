import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { request } from '../api/client';
import { AuthContext } from '../context/AuthContext';
import './Booking.css';

const Booking = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { token, authLoading } = useContext(AuthContext);
  const [theaters, setTheaters] = useState([]);
  const [showTime, setShowTime] = useState('');
  const [seats, setSeats] = useState('');
  const [theaterId, setTheaterId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login');
    }
  }, [authLoading, token, navigate]);

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchTheaters = async () => {
      try {
        const response = await request('/theaters');
        if (!response.ok) {
          throw new Error('Не удалось загрузить кинотеатры');
        }
        const data = await response.json();
        setTheaters(data);
        if (data[0]) {
          setTheaterId(String(data[0].id));
        }
      } catch (error) {
        setStatus(error.message);
      }
    };

    fetchTheaters();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');

    try {
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await request('/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movie_id: Number(movieId),
          theater_id: Number(theaterId),
          show_time: showTime,
          seats: seats.split(',').map((seat) => seat.trim()).filter(Boolean),
        }),
        token,
        authRequired: true,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || 'Не удалось создать бронирование');
      }

      setStatus('Бронирование успешно создано');
      setTimeout(() => navigate('/movies'), 1200);
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-card">
        <p className="booking-kicker">Бронирование</p>
        <h1>Оформление билетов</h1>
        <p className="booking-description">
          Выберите кинотеатр, время сеанса и места через запятую, например: <strong>A1, A2</strong>.
        </p>

        <form className="booking-form" onSubmit={handleSubmit}>
          <label>
            <span>Кинотеатр</span>
            <select value={theaterId} onChange={(event) => setTheaterId(event.target.value)} required>
              {theaters.map((theater) => (
                <option key={theater.id} value={theater.id}>
                  {theater.name} — {theater.location}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Время сеанса</span>
            <input
              type="datetime-local"
              value={showTime}
              onChange={(event) => setShowTime(event.target.value)}
              required
            />
          </label>

          <label>
            <span>Места</span>
            <input
              type="text"
              value={seats}
              onChange={(event) => setSeats(event.target.value)}
              placeholder="A1, A2"
              required
            />
          </label>

          <button type="submit" className="booking-submit">Подтвердить бронь</button>
        </form>

        {status && <p className="booking-status">{status}</p>}
      </div>
    </div>
  );
};

export default Booking;
