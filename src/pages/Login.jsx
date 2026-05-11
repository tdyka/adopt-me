import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  if (user) { navigate(from, { replace: true }); return null; }

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Введіть email';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Невірний формат email';
    if (!form.password) e.password = 'Введіть пароль';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setGlobalError('');
    const result = await login({ email: form.email, password: form.password });
    setLoading(false);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setGlobalError(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">🐾 Adopt Me</Link>
          <h1>Вхід в акаунт</h1>
          <p>Раді бачити вас знову!</p>
        </div>

        {globalError && <div className="alert alert-error">{globalError}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className={`form-input ${errors.email ? 'input-error' : ''}`}
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(er => ({ ...er, email: '' })); }}
              autoComplete="email"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input
              className={`form-input ${errors.password ? 'input-error' : ''}`}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(er => ({ ...er, password: '' })); }}
              autoComplete="current-password"
            />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <div className="auth-row">
            <label className="checkbox-label" style={{ fontSize: '0.85rem' }}>
              <input type="checkbox" checked={form.remember} onChange={e => setForm(f => ({ ...f, remember: e.target.checked }))} />
              Запам'ятати мене
            </label>
            <a href="#" className="forgot-link">Забули пароль?</a>
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? '⏳ Вхід...' : 'Увійти →'}
          </button>

          <div className="auth-divider"><span>або</span></div>

          <button type="button" className="btn-google">
            <span>G</span> Продовжити з Google
          </button>
        </form>

        <div className="auth-footer">
          Немає акаунту?{' '}
          <Link to="/register">Зареєструватися</Link>
        </div>
      </div>
    </div>
  );
}
