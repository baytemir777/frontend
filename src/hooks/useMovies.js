import { useEffect, useState } from 'react';
import { request } from '../api/client';

export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await request('/movies');
        if (!response.ok) {
          throw new Error('Не удалось загрузить фильмы');
        }
        setMovies(await response.json());
      } catch (err) {
        setError(err.message || 'Не удалось загрузить фильмы');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  return { movies, loading, error };
}
