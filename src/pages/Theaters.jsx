import { useEffect, useState } from 'react';
import { request } from '../api/client';
import './Movies.css';

const Theaters = () => {
  const [theaters, setTheaters] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTheaters = async () => {
      try {
        const response = await request('/theaters');
        if (!response.ok) {
          throw new Error('Не удалось загрузить кинотеатры');
        }
        setTheaters(await response.json());
      } catch (err) {
        setError(err.message);
      }
    };

    fetchTheaters();
  }, []);

  return (
    <div className="movies-page">
      <section className="movies-hero">
        <p className="movies-kicker">Кинотеатры</p>
        <h1>Где посмотреть фильм</h1>
        <p className="movies-subtitle">Список доступных площадок для бронирования.</p>
      </section>
      {error ? <p className="movies-status">{error}</p> : (
        <div className="movies-grid">
          {theaters.map((theater) => (
            <article key={theater.id} className="movie-card">
              <div className="movie-card-body">
                <h3>{theater.name}</h3>
                <p>{theater.location}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Theaters;
