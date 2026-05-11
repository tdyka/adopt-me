import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">🐾 Adopt Me</div>
            <p className="footer-desc">
              Платформа для пошуку та усиновлення тварин із притулків України.
              Кожна тварина заслуговує на люблячий дім.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Facebook">📘</a>
              <a href="#" className="social-link" aria-label="Instagram">📸</a>
              <a href="#" className="social-link" aria-label="Telegram">✈️</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Знайти</h4>
            <ul>
              <li><Link to="/browse">Всі тварини</Link></li>
              <li><Link to="/browse?species=dogs">Собаки</Link></li>
              <li><Link to="/browse?species=cats">Коти</Link></li>
              <li><Link to="/shelters">Притулки</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Інформація</h4>
            <ul>
              <li><Link to="/about">Як це працює</Link></li>
              <li><Link to="/about">Про нас</Link></li>
              <li><Link to="/contact">Контакти</Link></li>
              <li><Link to="/contact">Стати партнером</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Акаунт</h4>
            <ul>
              <li><Link to="/register">Реєстрація</Link></li>
              <li><Link to="/login">Увійти</Link></li>
              <li><Link to="/dashboard">Особистий кабінет</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Adopt Me. Зроблено з ❤️ для тварин України</p>
          <div className="footer-links">
            <a href="#">Політика конфіденційності</a>
            <a href="#">Умови використання</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
