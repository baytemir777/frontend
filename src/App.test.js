import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

global.fetch = jest.fn();

test('renders application shell', async () => {
  fetch.mockResolvedValueOnce({ ok: true, json: async () => [] });

  render(<App />);

  expect(screen.getByRole('link', { name: 'QuickShow' })).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText('Фильмы не найдены.')).toBeInTheDocument();
  });
});
