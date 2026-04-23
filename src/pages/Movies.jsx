import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useMovies } from '../hooks/useMovies';
import './Movies.css';

const Movies = () => {
  const { movies, loading, error } = useMovies();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleBooking = (movieId) => {
    if (!token) {
      navigate('/login');
      return;
    }
    navigate(`/booking/${movieId}`);
  };

  if (loading) {
    return <div className="movies-page"><p className="movies-status">Загружаем фильмы...</p></div>;
  }

  if (error) {
    return <div className="movies-page"><p className="movies-status">{error}</p></div>;
  }

  return (
    <div className="movies-page">
      <section className="movies-hero">
        <p className="movies-kicker">Каталог</p>
        <h1>Все фильмы в одном месте</h1>
        <p className="movies-subtitle">
          Ищите премьеры, проверяйте жанры и переходите к бронированию без лишних экранов.
        </p>
      </section>

      <div className="movies-grid">
        {movies.length > 0 ? (
          movies.map((movie) => (
            <article key={movie.id} className="movie-card">
              <div className="movie-card-image">
                <img src={movie.poster_url} alt={movie.title} />
              </div>
              <div className="movie-card-body">
                <div className="movie-chip-row">
                  <span>{movie.genre}</span>
                  <span>{movie.duration} мин</span>
                </div>
                <h3>{movie.title}</h3>
                <button className="btn-book" onClick={() => handleBooking(movie.id)}>
                  Купить билеты
                </button>
              </div>
            </article>
          ))
        ) : (
          <p className="movies-status">Фильмы не найдены.</p>
        )}
      </div>
    </div>
  );
};

export default Movies;
