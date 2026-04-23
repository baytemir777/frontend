import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Movies from './Movies';

global.fetch = jest.fn();

describe('Movies Page', () => {
  beforeEach(() => {
    fetch.mockClear();
    localStorage.clear();
  });

  test('should render loading state initially', () => {
    fetch.mockImplementationOnce(() => new Promise(() => {}));

    render(
      <MemoryRouter>
        <AuthProvider>
          <Movies />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Загружаем фильмы...')).toBeInTheDocument();
  });

  test('should display movies', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ id: 1, title: 'Test Movie', genre: 'Action', duration: 120, poster_url: 'http://example.com/poster.jpg' }],
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <Movies />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Movie')).toBeInTheDocument();
    });
  });
});
