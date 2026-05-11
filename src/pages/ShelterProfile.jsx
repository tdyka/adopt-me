import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import AnimalCard from '../components/AnimalCard';
import './ShelterProfile.css';

export default function ShelterProfile() {
  const { id } = useParams();
  const { animals, getShelterById } = useData();
  const shelter = getShelterById(id);
  const shelterAnimals = animals.filter(a => (a.shelterId || a.shelter_id) === id && a.status === 'available');

  if (!shelter) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <h2>Притулок не знайдено</h2>
      <Link to="/shelters" className="btn btn-primary" style={{ marginTop: 20 }}>До всіх притулків</Link>
    </div>
  );

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        <Link to="/shelters" className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }}>← Всі притулки</Link>

        <div className="card" style={{ padding: '36px', marginBottom: '36px', borderTop: '4px solid var(--color-primary)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '28px', flexWrap: 'wrap' }}>
            <div style={{ fontSize: '4rem' }}>{shelter.logo}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem' }}>{shelter.name}</h1>
                {shelter.verified && <span className="badge badge-available">✓ Перевірений</span>}
              </div>
              <p style={{ color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 16 }}>📍 {shelter.address}, {shelter.city}, {shelter.region}</p>
              <p style={{ color: 'var(--color-text)', lineHeight: 1.7, marginBottom: 20 }}>{shelter.description}</p>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                {[
                  { num: shelter.animalsCount, label: 'тварин зараз' },
                  { num: shelter.adoptedTotal, label: 'усиновлень' },
                  { num: new Date(shelter.createdAt || shelter.created_at).getFullYear(), label: 'рік заснування' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary-dark)', fontFamily: 'var(--font-display)' }}>{s.num}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 200 }}>
              <a href={`tel:${shelter.phone}`} className="btn btn-primary">📞 Зателефонувати</a>
              <a href={`mailto:${shelter.email}`} className="btn btn-secondary">📧 Написати</a>
              {shelter.website && <a href={shelter.website} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">🌐 Сайт</a>}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 48 }}>
          <h2 className="section-title" style={{ marginBottom: 24 }}>Тварини притулку ({shelterAnimals.length})</h2>
          {shelterAnimals.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🐾</div>
              <h3>Наразі немає доступних тварин</h3>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {shelterAnimals.map(a => <AnimalCard key={a.id} animal={a} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
