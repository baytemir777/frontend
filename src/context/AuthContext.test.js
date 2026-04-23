import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider, AuthContext } from '../context/AuthContext';

global.fetch = jest.fn();

describe('AuthContext', () => {
  beforeEach(() => {
    fetch.mockClear();
    localStorage.clear();
  });

  test('should register user successfully', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: 'test-token' }) });

    const Component = () => {
      const { register, user } = React.useContext(AuthContext);
      return (
        <div>
          <button onClick={() => register('test@example.com', 'password123')}>Register</button>
          <div>{user ? user.email : 'No user'}</div>
        </div>
      );
    };

    render(<AuthProvider><Component /></AuthProvider>);
    fireEvent.click(screen.getByText('Register'));

    await waitFor(() => {
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
      expect(fetch).toHaveBeenCalledWith('/api/v1/auth/register', expect.any(Object));
    });
  });
});
