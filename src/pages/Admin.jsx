import { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { request } from '../api/client';
import './Admin.css';

const emptyMovieForm = {
  title: '',
  description: '',
  genre: '',
  duration: 120,
  release_date: '',
  poster_url: '',
};

const emptyTheaterForm = {
  name: '',
  location: '',
};

const formatDateTime = (value) => {
  if (!value) {
    return '';
  }

  return value.slice(0, 16);
};

const toApiDate = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString();
};

const Admin = () => {
  const { user, token, authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [movieForm, setMovieForm] = useState(emptyMovieForm);
  const [theaterForm, setTheaterForm] = useState(emptyTheaterForm);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [editingTheaterId, setEditingTheaterId] = useState(null);

  const isAdmin = user?.role === 'admin';

  const movieSubmitLabel = useMemo(
    () => (editingMovieId ? 'Сохранить фильм' : 'Добавить фильм'),
    [editingMovieId],
  );

  const theaterSubmitLabel = useMemo(
    () => (editingTheaterId ? 'Сохранить кинотеатр' : 'Добавить кинотеатр'),
    [editingTheaterId],
  );

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!authLoading && user && !isAdmin) {
      navigate('/');
    }
  }, [authLoading, user, isAdmin, navigate]);

  useEffect(() => {
    if (authLoading || !isAdmin || !token) {
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const [moviesResponse, theatersResponse] = await Promise.all([
          request('/movies'),
          request('/theaters'),
        ]);

        if (!moviesResponse.ok || !theatersResponse.ok) {
          throw new Error('Не удалось загрузить данные админки');
        }

        setMovies(await moviesResponse.json());
        setTheaters(await theatersResponse.json());
      } catch (loadError) {
        setError(loadError.message || 'Не удалось загрузить данные админки');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [authLoading, isAdmin, token]);

  const resetMovieForm = () => {
    setMovieForm(emptyMovieForm);
    setEditingMovieId(null);
  };

  const resetTheaterForm = () => {
    setTheaterForm(emptyTheaterForm);
    setEditingTheaterId(null);
  };

  const handleMovieSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setStatus('');

    try {
      const payload = {
        ...movieForm,
        duration: Number(movieForm.duration),
        release_date: toApiDate(movieForm.release_date),
      };

      const response = await request(
        editingMovieId ? `/movies/${editingMovieId}` : '/movies',
        {
          method: editingMovieId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          token,
          authRequired: true,
        },
      );

      if (!response.ok) {
        const responseError = await response.json().catch(() => ({}));
        throw new Error(responseError.detail || 'Не удалось сохранить фильм');
      }

      const savedMovie = await response.json();
      if (editingMovieId) {
        setMovies((current) => current.map((movie) => (movie.id === savedMovie.id ? savedMovie : movie)));
        setStatus('Фильм обновлён.');
      } else {
        setMovies((current) => [...current, savedMovie]);
        setStatus('Фильм добавлен.');
      }
      resetMovieForm();
    } catch (submitError) {
      setError(submitError.message || 'Не удалось сохранить фильм');
    }
  };

  const handleTheaterSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setStatus('');

    try {
      const response = await request(
        editingTheaterId ? `/theaters/${editingTheaterId}` : '/theaters',
        {
          method: editingTheaterId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(theaterForm),
          token,
          authRequired: true,
        },
      );

      if (!response.ok) {
        const responseError = await response.json().catch(() => ({}));
        throw new Error(responseError.detail || 'Не удалось сохранить кинотеатр');
      }

      const savedTheater = await response.json();
      if (editingTheaterId) {
        setTheaters((current) => current.map((theater) => (theater.id === savedTheater.id ? savedTheater : theater)));
        setStatus('Кинотеатр обновлён.');
      } else {
        setTheaters((current) => [...current, savedTheater]);
        setStatus('Кинотеатр добавлен.');
      }
      resetTheaterForm();
    } catch (submitError) {
      setError(submitError.message || 'Не удалось сохранить кинотеатр');
    }
  };

  const handleMovieDelete = async (movieId) => {
    setError('');
    setStatus('');

    try {
      const response = await request(`/movies/${movieId}`, {
        method: 'DELETE',
        token,
        authRequired: true,
      });
      if (!response.ok) {
        const responseError = await response.json().catch(() => ({}));
        throw new Error(responseError.detail || 'Не удалось удалить фильм');
      }

      setMovies((current) => current.filter((movie) => movie.id !== movieId));
      if (editingMovieId === movieId) {
        resetMovieForm();
      }
      setStatus('Фильм удалён.');
    } catch (deleteError) {
      setError(deleteError.message || 'Не удалось удалить фильм');
    }
  };

  const handleTheaterDelete = async (theaterId) => {
    setError('');
    setStatus('');

    try {
      const response = await request(`/theaters/${theaterId}`, {
        method: 'DELETE',
        token,
        authRequired: true,
      });
      if (!response.ok) {
        const responseError = await response.json().catch(() => ({}));
        throw new Error(responseError.detail || 'Не удалось удалить кинотеатр');
      }

      setTheaters((current) => current.filter((theater) => theater.id !== theaterId));
      if (editingTheaterId === theaterId) {
        resetTheaterForm();
      }
      setStatus('Кинотеатр удалён.');
    } catch (deleteError) {
      setError(deleteError.message || 'Не удалось удалить кинотеатр');
    }
  };

  if (authLoading || loading) {
    return <div className="admin-page"><p className="admin-status">Загружаем админ-панель...</p></div>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="admin-page">
      <section className="admin-hero">
        <p className="admin-kicker">Админ-панель</p>
        <h1>Управление каталогом и площадками</h1>
        <p className="admin-subtitle">
          Добавляйте премьеры, редактируйте карточки фильмов и поддерживайте список кинотеатров в актуальном состоянии.
        </p>
      </section>

      {status ? <p className="admin-flash success">{status}</p> : null}
      {error ? <p className="admin-flash error">{error}</p> : null}

      <section className="admin-grid">
        <article className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="admin-section-tag">Фильмы</p>
              <h2>{editingMovieId ? 'Редактирование фильма' : 'Новый фильм'}</h2>
            </div>
            {editingMovieId ? (
              <button type="button" className="admin-ghost" onClick={resetMovieForm}>
                Отменить
              </button>
            ) : null}
          </div>

          <form className="admin-form" onSubmit={handleMovieSubmit}>
            <label>
              <span>Название</span>
              <input
                value={movieForm.title}
                onChange={(event) => setMovieForm((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>Описание</span>
              <textarea
                value={movieForm.description}
                onChange={(event) => setMovieForm((current) => ({ ...current, description: event.target.value }))}
                rows="4"
                required
              />
            </label>

            <div className="admin-form-row">
              <label>
                <span>Жанр</span>
                <input
                  value={movieForm.genre}
                  onChange={(event) => setMovieForm((current) => ({ ...current, genre: event.target.value }))}
                  required
                />
              </label>

              <label>
                <span>Длительность, мин</span>
                <input
                  type="number"
                  min="1"
                  value={movieForm.duration}
                  onChange={(event) => setMovieForm((current) => ({ ...current, duration: event.target.value }))}
                  required
                />
              </label>
            </div>

            <div className="admin-form-row">
              <label>
                <span>Дата релиза</span>
                <input
                  type="datetime-local"
                  value={movieForm.release_date}
                  onChange={(event) => setMovieForm((current) => ({ ...current, release_date: event.target.value }))}
                  required
                />
              </label>

              <label>
                <span>Постер</span>
                <input
                  value={movieForm.poster_url}
                  onChange={(event) => setMovieForm((current) => ({ ...current, poster_url: event.target.value }))}
                  placeholder="/posters/movie.svg"
                  required
                />
              </label>
            </div>

            <button type="submit" className="admin-primary">
              {movieSubmitLabel}
            </button>
          </form>
        </article>

        <article className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="admin-section-tag">Кинотеатры</p>
              <h2>{editingTheaterId ? 'Редактирование кинотеатра' : 'Новый кинотеатр'}</h2>
            </div>
            {editingTheaterId ? (
              <button type="button" className="admin-ghost" onClick={resetTheaterForm}>
                Отменить
              </button>
            ) : null}
          </div>

          <form className="admin-form" onSubmit={handleTheaterSubmit}>
            <label>
              <span>Название</span>
              <input
                value={theaterForm.name}
                onChange={(event) => setTheaterForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>Локация</span>
              <input
                value={theaterForm.location}
                onChange={(event) => setTheaterForm((current) => ({ ...current, location: event.target.value }))}
                required
              />
            </label>

            <button type="submit" className="admin-primary">
              {theaterSubmitLabel}
            </button>
          </form>
        </article>
      </section>

      <section className="admin-data-grid">
        <article className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="admin-section-tag">Каталог</p>
              <h2>Текущие фильмы</h2>
            </div>
            <span className="admin-badge">{movies.length}</span>
          </div>

          <div className="admin-list">
            {movies.map((movie) => (
              <div key={movie.id} className="admin-list-card">
                <div>
                  <h3>{movie.title}</h3>
                  <p>{movie.genre}</p>
                </div>
                <div className="admin-actions">
                  <button
                    type="button"
                    className="admin-ghost"
                    onClick={() => {
                      setEditingMovieId(movie.id);
                      setMovieForm({
                        title: movie.title,
                        description: movie.description,
                        genre: movie.genre,
                        duration: movie.duration,
                        release_date: formatDateTime(movie.release_date),
                        poster_url: movie.poster_url,
                      });
                    }}
                  >
                    Изменить
                  </button>
                  <button type="button" className="admin-danger" onClick={() => handleMovieDelete(movie.id)}>
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="admin-section-tag">Площадки</p>
              <h2>Текущие кинотеатры</h2>
            </div>
            <span className="admin-badge">{theaters.length}</span>
          </div>

          <div className="admin-list">
            {theaters.map((theater) => (
              <div key={theater.id} className="admin-list-card">
                <div>
                  <h3>{theater.name}</h3>
                  <p>{theater.location}</p>
                </div>
                <div className="admin-actions">
                  <button
                    type="button"
                    className="admin-ghost"
                    onClick={() => {
                      setEditingTheaterId(theater.id);
                      setTheaterForm({
                        name: theater.name,
                        location: theater.location,
                      });
                    }}
                  >
                    Изменить
                  </button>
                  <button type="button" className="admin-danger" onClick={() => handleTheaterDelete(theater.id)}>
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
};

export default Admin;
