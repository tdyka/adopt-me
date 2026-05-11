import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { categories } from '../data/categories';
import { useAuth } from '../context/AuthContext';
import AnimalCard from '../components/AnimalCard';
import './AnimalProfile.css';

const formatAge = (age, unit) => {
  if (unit === 'months') return age === 1 ? '1 місяць' : age < 5 ? `${age} місяці` : `${age} місяців`;
  return age === 1 ? '1 рік' : age < 5 ? `${age} роки` : `${age} років`;
};

export default function AnimalProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleFavorite, isFavorite, submitAdoptionRequest } = useAuth();
  const { animals, getShelterById } = useData();

  const animal = animals.find(a => a.id === id);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ message: '', contactDate: '' });
  const [formStatus, setFormStatus] = useState(null);

  if (!animal) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div className="empty-state-icon">🐾</div>
      <h2>Тварину не знайдено</h2>
      <Link to="/browse" className="btn btn-primary" style={{ marginTop: 20 }}>До каталогу</Link>
    </div>
  );

  const shelter = getShelterById(animal.shelterId);
  const category = categories.find(c => c.id === animal.species);
  const fav = isFavorite(animal.id);

  const similar = animals.filter(a => a.id !== animal.id && a.species === animal.species && a.status === 'available').slice(0, 3);

  const statusLabel = { available: 'Доступний для усиновлення', reserved: 'Зарезервований', adopted: 'Усиновлений' };
  const statusClass = { available: 'badge-available', reserved: 'badge-reserved', adopted: 'badge-adopted' };

  const handleAdopt = () => {
    if (!user) { navigate('/login'); return; }
    setShowModal(true);
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    const result = submitAdoptionRequest({
      animalId: animal.id,
      shelterId: animal.shelterId,
      message: form.message,
      contactDate: form.contactDate,
    });
    if (result.success) {
      setFormStatus({ type: 'success', msg: 'Заявку успішно подано! Притулок зв\'яжеться з вами найближчим часом.' });
      setTimeout(() => { setShowModal(false); setFormStatus(null); }, 3000);
    } else {
      setFormStatus({ type: 'error', msg: result.error });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Посилання скопійовано!');
  };

  return (
    <div className="animal-profile-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Головна</Link> / <Link to="/browse">Каталог</Link> / <span>{animal.name}</span>
        </div>

        <div className="profile-layout">
          {/* Left: Photos + Info */}
          <div className="profile-main">
            {/* Gallery */}
            <div className="gallery">
              <div className="gallery-main">
                <img src={animal.photos[activePhoto]} alt={animal.name} className="gallery-main-img" />
              </div>
              {animal.photos.length > 1 && (
                <div className="gallery-thumbs">
                  {animal.photos.map((photo, i) => (
                    <button
                      key={i}
                      className={`thumb ${activePhoto === i ? 'active' : ''}`}
                      onClick={() => setActivePhoto(i)}
                    >
                      <img src={photo} alt={`${animal.name} ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title */}
            <div className="profile-title-row">
              <div>
                <h1 className="profile-name">{animal.name}</h1>
                <p className="profile-breed">{animal.breed} • {category?.icon} {category?.name}</p>
              </div>
              <span className={`badge ${statusClass[animal.status]} badge-lg`}>{statusLabel[animal.status]}</span>
            </div>

            {/* Quick stats */}
            <div className="quick-stats">
              <div className="stat-pill">🎂 <span>{formatAge(animal.age, animal.ageUnit)}</span></div>
              <div className="stat-pill">{animal.gender === 'male' ? '♂' : '♀'} <span>{animal.gender === 'male' ? 'Хлопчик' : 'Дівчинка'}</span></div>
              <div className="stat-pill">📐 <span>{{ small: 'Маленький', medium: 'Середній', large: 'Великий' }[animal.size]}</span></div>
              <div className="stat-pill">🎨 <span>{animal.color}</span></div>
              <div className="stat-pill">📍 <span>{animal.city}, {animal.region}</span></div>
            </div>

            {/* Description */}
            <div className="profile-section">
              <h2 className="section-heading">Про {animal.name}</h2>
              <p className="profile-desc">{animal.description}</p>
              {animal.specialNeeds && (
                <div className="special-needs">⚠️ <strong>Особливі потреби:</strong> {animal.specialNeeds}</div>
              )}
            </div>

            {/* Health */}
            <div className="profile-section">
              <h2 className="section-heading">Здоров'я та догляд</h2>
              <div className="health-grid">
                <div className={`health-card ${animal.vaccinated ? 'yes' : 'no'}`}>
                  <div className="health-icon">{animal.vaccinated ? '✅' : '❌'}</div>
                  <div>
                    <div className="health-title">Щеплення</div>
                    <div className="health-val">{animal.vaccinated ? 'Зроблено' : 'Немає'}</div>
                  </div>
                </div>
                <div className={`health-card ${animal.sterilized ? 'yes' : 'no'}`}>
                  <div className="health-icon">{animal.sterilized ? '✅' : '❌'}</div>
                  <div>
                    <div className="health-title">Стерилізація</div>
                    <div className="health-val">{animal.sterilized ? 'Зроблено' : 'Немає'}</div>
                  </div>
                </div>
                <div className={`health-card ${animal.microchipped ? 'yes' : 'no'}`}>
                  <div className="health-icon">{animal.microchipped ? '✅' : '❌'}</div>
                  <div>
                    <div className="health-title">Мікрочіп</div>
                    <div className="health-val">{animal.microchipped ? 'Є' : 'Немає'}</div>
                  </div>
                </div>
                <div className="health-card neutral">
                  <div className="health-icon">🏥</div>
                  <div>
                    <div className="health-title">Стан здоров'я</div>
                    <div className="health-val">{animal.health}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sidebar */}
          <aside className="profile-sidebar">
            {/* Actions */}
            <div className="action-card card">
              <button
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleAdopt}
                disabled={animal.status !== 'available'}
              >
                💜 Хочу усиновити
              </button>
              <div className="action-row">
                <button
                  className={`btn btn-secondary ${fav ? 'fav-active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => { if (!user) navigate('/login'); else toggleFavorite(animal.id); }}
                >
                  {fav ? '❤️ В обраних' : '🤍 В обрані'}
                </button>
                <button className="btn btn-secondary icon-btn" onClick={handleShare} title="Поділитися">📤</button>
              </div>
              {animal.status === 'reserved' && (
                <p className="status-note">Ця тварина вже зарезервована, але ви можете подивитися схожих.</p>
              )}
            </div>

            {/* Shelter info */}
            {shelter && (
              <div className="shelter-info-card card">
                <div className="shelter-info-header">
                  <div className="shelter-logo-big">{shelter.logo}</div>
                  <div>
                    <h3 className="shelter-info-name">{shelter.name}</h3>
                    <p className="shelter-info-city">📍 {shelter.city}</p>
                  </div>
                </div>
                {shelter.verified && <div className="shelter-verified">✓ Перевірений притулок</div>}
                <div className="shelter-contacts">
                  <div className="contact-row">📞 <a href={`tel:${shelter.phone}`}>{shelter.phone}</a></div>
                  <div className="contact-row">📧 <a href={`mailto:${shelter.email}`}>{shelter.email}</a></div>
                </div>
                <Link to={`/shelters/${shelter.id}`} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  Профіль притулку →
                </Link>
              </div>
            )}

            {/* Map placeholder */}
            <div className="map-placeholder card">
              <div className="map-inner">
                <span>📍</span>
                <p>{animal.city}, {animal.region}</p>
                <span className="map-hint">Показати на карті</span>
              </div>
            </div>

            {/* Added date */}
            <p className="added-date">Додано: {new Date(animal.createdAt).toLocaleDateString('uk-UA')}</p>
          </aside>
        </div>

        {/* Similar */}
        {similar.length > 0 && (
          <div className="similar-section">
            <h2 className="section-title">Схожі тварини</h2>
            <div className="similar-grid">
              {similar.map(a => <AnimalCard key={a.id} animal={a} />)}
            </div>
          </div>
        )}
      </div>

      {/* Adoption Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            <h2 className="modal-title">💜 Заявка на усиновлення</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20, fontSize: '0.9rem' }}>
              Ви подаєте заявку на <strong>{animal.name}</strong>. Притулок розгляне її і зв'яжеться з вами.
            </p>

            {formStatus ? (
              <div className={`alert alert-${formStatus.type}`}>{formStatus.msg}</div>
            ) : (
              <form onSubmit={handleSubmitRequest}>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label className="form-label">Бажана дата знайомства</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.contactDate}
                    onChange={e => setForm(f => ({ ...f, contactDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">Повідомлення для притулку *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Розкажіть про себе: де живете, чи є досвід з тваринами, умови утримання..."
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    required
                    rows={5}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Надіслати заявку 💜
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
