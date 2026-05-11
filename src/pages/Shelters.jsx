import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Shelters.css';

export default function Shelters() {
  const { shelters: sheltersData } = useData();
  return (
    <div className="shelters-page">
      <div className="shelters-header">
        <div className="container">
          <h1>🏠 Притулки-партнери</h1>
          <p>Перевірені організації, які рятують та піклуються про тварин по всій Україні</p>
        </div>
      </div>

      <div className="container shelters-body">
        <div className="shelters-list-grid">
          {sheltersData.map(shelter => (
            <Link key={shelter.id} to={`/shelters/${shelter.id}`} className="shelter-full-card card">
              <div className="sfc-logo">{shelter.logo}</div>
              <div className="sfc-content">
                <div className="sfc-header">
                  <h2 className="sfc-name">{shelter.name}</h2>
                  {shelter.verified && <span className="verified-badge">✓ Перевірений</span>}
                </div>
                <p className="sfc-location">📍 {shelter.city}, {shelter.region}</p>
                <p className="sfc-desc">{shelter.description.slice(0, 150)}...</p>
                <div className="sfc-stats">
                  <div className="sfc-stat">
                    <span className="sfc-stat-num">{shelter.animalsCount}</span>
                    <span>тварин зараз</span>
                  </div>
                  <div className="sfc-stat">
                    <span className="sfc-stat-num">{shelter.adoptedTotal}</span>
                    <span>усиновлень</span>
                  </div>
                  <div className="sfc-stat">
                    <span className="sfc-stat-num">{new Date(shelter.createdAt).getFullYear()}</span>
                    <span>рік заснування</span>
                  </div>
                </div>
                <div className="sfc-contacts">
                  <span>📞 {shelter.phone}</span>
                  <span>📧 {shelter.email}</span>
                </div>
              </div>
              <div className="sfc-arrow">→</div>
            </Link>
          ))}
        </div>

        <div className="become-partner card">
          <div className="bp-content">
            <div className="bp-icon">🤝</div>
            <h2>Стати партнером</h2>
            <p>Якщо у вас є притулок або волонтерська організація — зареєструйтеся на нашій платформі та знайдіть нових господарів для ваших підопічних.</p>
            <Link to="/register" className="btn btn-primary btn-lg">Зареєструвати притулок</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
