import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';
import { AuthProvider } from '../context/AuthContext';
import api from '../services/api';

vi.mock('../services/api', () => {
  const post = vi.fn();
  return {
    default: {
      post,
      defaults: { headers: { common: {} } },
      interceptors: { response: { use: vi.fn() } }
    }
  };
});

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Login page', () => {
  beforeEach(() => {
    localStorage.clear();
    api.post.mockReset();
  });

  it('renders the email and password fields and submit button', () => {
    renderLogin();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contrasena/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesion/i })).toBeInTheDocument();
  });

  it('shows an error message when the API rejects the credentials', async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { error: 'Credenciales invalidas' } }
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText(/contrasena/i), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesion/i }));

    await waitFor(() => {
      expect(screen.getByText(/credenciales invalidas/i)).toBeInTheDocument();
    });
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'user@example.com',
      password: 'wrongpass'
    });
  });

  it('persists the token in localStorage on successful login', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        token: 'jwt-token-abc',
        user: { id: 1, name: 'Ada', email: 'ada@example.com' }
      }
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText(/contrasena/i), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesion/i }));

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem('syncflow_auth'));
      expect(stored.token).toBe('jwt-token-abc');
      expect(stored.user.email).toBe('ada@example.com');
    });
  });
});
