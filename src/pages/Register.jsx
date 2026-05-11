import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { regions, citiesByRegion } from '../data/locations';
import './Auth.css';

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', region: '', city: '', isShelter: false,
    shelterName: '', shelterAddress: '', shelterDesc: '',
    agree: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  if (user) { navigate('/dashboard', { replace: true }); return null; }

  const availableCities = form.region ? (citiesByRegion[form.region] || []) : [];

  const set = (key, val) => {
    setForm(f => {
      const updated = { ...f, [key]: val };
      if (key === 'region') updated.city = '';
      return updated;
    });
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Введіть ім\'я';
    if (!form.email) e.email = 'Введіть email';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Невірний формат email';
    if (!form.password) e.password = 'Введіть пароль';
    else if (form.password.length < 6) e.password = 'Мінімум 6 символів';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Паролі не збігаються';
    if (!form.agree) e.agree = 'Прийміть умови використання';
    if (form.isShelter && !form.shelterName.trim()) e.shelterName = 'Введіть назву притулку';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setGlobalError('');
    const result = await register({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      city: form.city,
      region: form.region,
      role: form.isShelter ? 'shelter_admin' : 'user',
    });
    setLoading(false);
    if (result.success) navigate('/dashboard');
    else setGlobalError(result.error);
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">🐾 Adopt Me</Link>
          <h1>Створити акаунт</h1>
          <p>Приєднуйтесь і знайдіть свого улюбленця!</p>
        </div>

        {globalError && <div className="alert alert-error">{globalError}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Повне ім'я *</label>
              <input className={`form-input ${errors.name ? 'input-error' : ''}`} placeholder="Іван Петренко" value={form.name} onChange={e => set('name', e.target.value)} />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Телефон</label>
              <input className="form-input" placeholder="+380 50 123 45 67" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className={`form-input ${errors.email ? 'input-error' : ''}`} type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Пароль *</label>
              <input className={`form-input ${errors.password ? 'input-error' : ''}`} type="password" placeholder="Мінімум 6 символів" value={form.password} onChange={e => set('password', e.target.value)} />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Підтвердити пароль *</label>
              <input className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`} type="password" placeholder="••••••••" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Регіон</label>
              <select className="form-select" value={form.region} onChange={e => set('region', e.target.value)}>
                <option value="">Оберіть регіон</option>
                {regions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Місто</label>
              <select className="form-select" value={form.city} onChange={e => set('city', e.target.value)} disabled={!form.region}>
                <option value="">{form.region ? 'Оберіть місто' : 'Спочатку регіон'}</option>
                {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Shelter option */}
          <div className="shelter-toggle">
            <label className="checkbox-label">
              <input type="checkbox" checked={form.isShelter} onChange={e => set('isShelter', e.target.checked)} />
              🏠 Реєструюсь як притулок / організація
            </label>
          </div>

          {form.isShelter && (
            <div className="shelter-fields">
              <div className="form-group">
                <label className="form-label">Назва притулку *</label>
                <input className={`form-input ${errors.shelterName ? 'input-error' : ''}`} placeholder="Притулок 'Добрі Лапки'" value={form.shelterName} onChange={e => set('shelterName', e.target.value)} />
                {errors.shelterName && <span className="form-error">{errors.shelterName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Адреса</label>
                <input className="form-input" placeholder="вул. Шевченка, 42" value={form.shelterAddress} onChange={e => set('shelterAddress', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Опис організації</label>
                <textarea className="form-textarea" placeholder="Розкажіть про ваш притулок..." value={form.shelterDesc} onChange={e => set('shelterDesc', e.target.value)} rows={3} />
              </div>
            </div>
          )}

          <div>
            <label className="checkbox-label">
              <input type="checkbox" checked={form.agree} onChange={e => set('agree', e.target.checked)} />
              Я погоджуюсь з <a href="#" style={{ color: 'var(--color-primary)' }}>умовами використання</a> та{' '}
              <a href="#" style={{ color: 'var(--color-primary)' }}>політикою конфіденційності</a>
            </label>
            {errors.agree && <span className="form-error" style={{ display: 'block', marginTop: 4 }}>{errors.agree}</span>}
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? '⏳ Реєстрація...' : 'Створити акаунт →'}
          </button>
        </form>

        <div className="auth-footer">
          Вже є акаунт?{' '}
          <Link to="/login">Увійти</Link>
        </div>
      </div>
    </div>
  );
}
