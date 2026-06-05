import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FolderKanban, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register, loading, error } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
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
        <p className="auth-subtitle">Crea tu cuenta para empezar</p>

        {error && <div className="auth-error">{error}</div>}

        <div className="form-group">
          <label className="form-label" htmlFor="name">Nombre</label>
          <input
            id="name"
            type="text"
            className="form-control"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
            autoComplete="name"
          />
        </div>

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
          <label className="form-label" htmlFor="password">Contrasena (min. 6 caracteres)</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
          <UserPlus size={18} /> {loading ? 'Creando...' : 'Crear cuenta'}
        </button>

        <p className="auth-footer">
          Ya tienes cuenta? <Link to="/login">Iniciar sesion</Link>
        </p>
      </form>
    </div>
  );
}
