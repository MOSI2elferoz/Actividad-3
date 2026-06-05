import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FolderKanban, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      const dest = location.state?.from?.pathname || '/';
      navigate(dest, { replace: true });
    } catch {
      // error already in context
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card glass-panel" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <FolderKanban size={32} />
          <h1>SyncFlow</h1>
        </div>
        <p className="auth-subtitle">Inicia sesion para gestionar tus proyectos</p>

        {error && <div className="auth-error">{error}</div>}

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Contrasena</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
            autoComplete="current-password"
            minLength={6}
          />
        </div>

        <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
          <LogIn size={18} /> {loading ? 'Validando...' : 'Iniciar sesion'}
        </button>

        <p className="auth-footer">
          No tienes cuenta? <Link to="/register">Crear cuenta</Link>
        </p>
      </form>
    </div>
  );
}
