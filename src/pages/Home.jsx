import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useMovies } from '../hooks/useMovies';
import './Home.css';

const Home = () => {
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

  const featuredMovie = movies[0];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <p className="section-kicker">Онлайн-киноафиша нового поколения</p>
          <h1>Выбирайте вечер так, будто это премьера именно для вас.</h1>
          <p className="hero-description">
            QuickShow помогает быстро находить фильмы, сравнивать сеансы и бронировать лучшие места
            без лишних шагов. Всё в одном атмосферном интерфейсе.
          </p>

          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate('/movies')}>
              Смотреть все фильмы
            </button>
            <button className="btn-ghost" onClick={() => navigate('/login')}>
              {token ? 'Личный кабинет' : 'Войти в аккаунт'}
            </button>
          </div>

          <div className="hero-metrics">
            <div>
              <strong>{movies.length || '12+'}</strong>
              <span>фильмов в каталоге</span>
            </div>
            <div>
              <strong>4K</strong>
              <span>яркие постеры и афиши</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>быстрое бронирование</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-poster-card">
            <img
              src={featuredMovie?.poster_url || 'https://image.tmdb.org/t/p/original/5h2EsPKNDdB3MAtOk9MB9Ycg9Rz.jpg'}
              alt={featuredMovie?.title || 'Featured movie'}
            />
          </div>

          <div className="floating-note top-note">
            <span>Сегодня в топе</span>
            <strong>{featuredMovie?.title || 'Guardians of the Galaxy'}</strong>
          </div>

          <div className="floating-note bottom-note">
            <span>Настроение вечера</span>
            <strong>Большой экран, живой звук, минимум кликов</strong>
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <article>
          <span>Премьеры</span>
          <p>Следите за горячими релизами до того, как они станут мейнстримом.</p>
        </article>
        <article>
          <span>Подборки</span>
          <p>Боевики, драмы, фантастика и семейные фильмы в удобной навигации.</p>
        </article>
        <article>
          <span>Бронь</span>
          <p>Переход к покупке билета за пару действий без запутанных экранов.</p>
        </article>
      </section>

      <section className="now-showing">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Сейчас в кино</p>
            <h2>Подборка ближайших сеансов</h2>
          </div>
          <button className="btn-ghost" onClick={() => navigate('/movies')}>
            Открыть каталог
          </button>
        </div>

        {loading ? (
          <p className="status-message">Загружаем фильмы...</p>
        ) : error ? (
          <p className="status-message">{error}</p>
        ) : (
          <div className="movies-grid">
            {movies.length > 0 ? (
              movies.slice(0, 3).map((movie) => (
                <article key={movie.id} className="movie-card">
                  <div className="movie-poster-wrap">
                    <img src={movie.poster_url} alt={movie.title} />
                  </div>
                  <div className="movie-info">
                    <div className="movie-meta">
                      <span>{movie.genre}</span>
                      <span>{movie.duration} мин</span>
                    </div>
                    <h3>{movie.title}</h3>
                    <button className="btn-secondary" onClick={() => handleBooking(movie.id)}>
                      Купить билеты
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="status-message">Фильмы не найдены.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
