import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setDropOpen(false);
    navigate('/');
  };

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🐾</span>
          <span className="logo-text">Adopt Me</span>
        </Link>

        <nav className={`navbar-nav ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/browse" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>
            Знайти тварину
          </NavLink>
          <NavLink to="/shelters" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>
            Притулки
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>
            Як це працює
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>
            Контакти
          </NavLink>
        </nav>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu" ref={dropRef}>
              <button className="user-avatar-btn" onClick={() => setDropOpen(!dropOpen)}>
                <div className="user-avatar">{getInitials(user.name)}</div>
                <span className="user-name-short">{user.name.split(' ')[0]}</span>
                <span className={`chevron ${dropOpen ? 'up' : ''}`}>▾</span>
              </button>
              {dropOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="user-avatar lg">{getInitials(user.name)}</div>
                    <div>
                      <div className="dropdown-name">{user.name}</div>
                      <div className="dropdown-email">{user.email}</div>
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/dashboard" className="dropdown-item" onClick={() => setDropOpen(false)}>👤 Мій профіль</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="dropdown-item" style={{ color: 'var(--color-primary-dark)', fontWeight: 700 }} onClick={() => setDropOpen(false)}>⭐ Адмін панель</Link>
                  )}
                  <Link to="/dashboard?tab=favorites" className="dropdown-item" onClick={() => setDropOpen(false)}>❤️ Обрані тварини</Link>
                  <Link to="/dashboard?tab=requests" className="dropdown-item" onClick={() => setDropOpen(false)}>📋 Мої заявки</Link>
                  <Link to="/dashboard?tab=settings" className="dropdown-item" onClick={() => setDropOpen(false)}>⚙️ Налаштування</Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>🚪 Вийти</button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Увійти</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Реєстрація</Link>
            </div>
          )}

          <button className="burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
