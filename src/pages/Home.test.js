import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Home from './Home';

global.fetch = jest.fn();

describe('Home Page', () => {
  beforeEach(() => {
    fetch.mockClear();
    localStorage.clear();
  });

  test('renders home page shell', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => [] });

    render(
      <MemoryRouter>
        <AuthProvider>
          <Home />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Онлайн-киноафиша нового поколения/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Фильмы не найдены./i)).toBeInTheDocument();
    });
  });

  test('shows loading state', () => {
    fetch.mockImplementationOnce(() => new Promise(() => {}));

    render(
      <MemoryRouter>
        <AuthProvider>
          <Home />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Загружаем фильмы...')).toBeInTheDocument();
  });

  test('displays backend error', async () => {
    fetch.mockRejectedValueOnce(new Error('Не удалось загрузить фильмы'));

    render(
      <MemoryRouter>
        <AuthProvider>
          <Home />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Не удалось загрузить фильмы')).toBeInTheDocument();
    });
  });
});
