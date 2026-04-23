import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Navbar from './Navbar';

describe('Navbar Component', () => {
  test('renders navbar with logo and links', () => {
    render(
      <Router>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </Router>
    );

    expect(screen.getByText(/QuickShow/i)).toBeInTheDocument();
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Фильмы')).toBeInTheDocument();
    expect(screen.getByText('Кинотеатры')).toBeInTheDocument();
    expect(screen.getByText('Премьеры')).toBeInTheDocument();
    expect(screen.getByText('Войти')).toBeInTheDocument();
  });
});
