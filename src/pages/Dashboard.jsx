import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { regions, citiesByRegion } from '../data/locations';
import AnimalCard from '../components/AnimalCard';
import './Dashboard.css';

export default function Dashboard() {
  const { user, updateProfile, getUserFavorites, getUserRequests, deleteAccount } = useAuth();
  const { animals, getShelterById } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '', region: user?.region || '', email: user?.email || '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [requests, setRequests] = useState([]);

  const availableCities = profile.region ? (citiesByRegion[profile.region] || []) : [];

  const favoriteIds = getUserFavorites();
  const favoriteAnimals = animals.filter(a => favoriteIds.includes(a.id));

  useEffect(() => {
    getUserRequests().then(setRequests);
  }, []);

  const requestsWithDetails = requests.map(r => ({
    ...r,
    animal: animals.find(a => a.id === (r.animalId || r.animal_id)) || r.animal,
    shelter: getShelterById(r.shelterId || r.shelter_id) || r.shelter,
  }));

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const result = await updateProfile(profile);
    setProfileMsg(result.success ? { type: 'success', msg: 'Профіль збережено!' } : { type: 'error', msg: result.error });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const statusLabel = { pending: '⏳ Очікує', approved: '✅ Схвалено', rejected: '❌ Відхилено' };
  const statusClass = { pending: 'status-pending', approved: 'status-approved', rejected: 'status-rejected' };

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  const tabs = [
    { key: 'profile', label: '👤 Профіль' },
    { key: 'favorites', label: `❤️ Обрані (${favoriteAnimals.length})` },
    { key: 'requests', label: `📋 Заявки (${requests.length})` },
    { key: 'settings', label: '⚙️ Налаштування' },
  ];

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-layout">
          {/* Sidebar */}
          <aside className="dashboard-sidebar">
            <div className="user-info-card card">
              <div className="user-avatar-lg">{getInitials(user?.name)}</div>
              <div className="user-info-name">{user?.name}</div>
              <div className="user-info-email">{user?.email}</div>
              {user?.city && <div className="user-info-city">📍 {user.city}</div>}
              <div className="user-since">З нами з {new Date(user?.createdAt).toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })}</div>
            </div>

            <nav className="dashboard-nav">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  className={`dash-nav-btn ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setSearchParams({ tab: tab.key })}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main */}
          <main className="dashboard-main">
            {/* Profile tab */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="dash-title">Мій профіль</h2>
                {profileMsg && <div className={`alert alert-${profileMsg.type}`}>{profileMsg.msg}</div>}
                <form onSubmit={handleSaveProfile} className="profile-form card">
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Повне ім'я</label>
                      <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input className="form-input" type="email" value={profile.email} disabled style={{ opacity: 0.6 }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Телефон</label>
                      <input className="form-input" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+380 50 123 45 67" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Регіон</label>
                      <select className="form-select" value={profile.region} onChange={e => setProfile(p => ({ ...p, region: e.target.value, city: '' }))}>
                        <option value="">Оберіть регіон</option>
                        {regions.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Місто</label>
                      <select className="form-select" value={profile.city} onChange={e => setProfile(p => ({ ...p, city: e.target.value }))} disabled={!profile.region}>
                        <option value="">Оберіть місто</option>
                        {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>💾 Зберегти зміни</button>
                </form>

                <div className="card" style={{ padding: '24px', marginTop: '20px' }}>
                  <h3 style={{ marginBottom: 14 }}>Зміна пароля</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>Функція зміни пароля буде доступна після верифікації email.</p>
                  <button className="btn btn-secondary" disabled style={{ opacity: 0.5 }}>🔐 Змінити пароль</button>
                </div>
              </div>
            )}

            {/* Favorites tab */}
            {activeTab === 'favorites' && (
              <div>
                <h2 className="dash-title">Обрані тварини</h2>
                {favoriteAnimals.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🤍</div>
                    <h3>Немає обраних тварин</h3>
                    <p>Додавайте тварин до обраних, натискаючи ❤️ на картці</p>
                    <Link to="/browse" className="btn btn-primary" style={{ marginTop: 16 }}>Переглянути каталог</Link>
                  </div>
                ) : (
                  <div className="fav-grid">
                    {favoriteAnimals.map(a => <AnimalCard key={a.id} animal={a} />)}
                  </div>
                )}
              </div>
            )}

            {/* Requests tab */}
            {activeTab === 'requests' && (
              <div>
                <h2 className="dash-title">Мої заявки на усиновлення</h2>
                {requestsWithDetails.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <h3>Немає поданих заявок</h3>
                    <p>Знайдіть тваринку і подайте заявку на усиновлення</p>
                    <Link to="/browse" className="btn btn-primary" style={{ marginTop: 16 }}>Знайти тварину</Link>
                  </div>
                ) : (
                  <div className="requests-list">
                    {requestsWithDetails.map(r => (
                      <div key={r.id} className="request-card card">
                        <div className="request-animal">
                          {r.animal && (
                            <>
                              <img src={r.animal.photos[0]} alt={r.animal.name} className="req-photo" />
                              <div>
                                <Link to={`/animals/${r.animal.id}`} className="req-name">{r.animal.name}</Link>
                                <p className="req-breed">{r.animal.breed}</p>
                              </div>
                            </>
                          )}
                        </div>
                        <div className="request-meta">
                          <div className="req-shelter">{r.shelter?.name}</div>
                          <div className="req-date">{new Date(r.createdAt).toLocaleDateString('uk-UA')}</div>
                        </div>
                        <span className={`req-status ${statusClass[r.status]}`}>{statusLabel[r.status]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Settings tab */}
            {activeTab === 'settings' && (
              <div>
                <h2 className="dash-title">Налаштування</h2>

                <div className="card" style={{ padding: '24px', marginBottom: 20 }}>
                  <h3 style={{ marginBottom: 16 }}>Сповіщення</h3>
                  {[
                    ['Нові тварини у вашому місті', true],
                    ['Оновлення статусу заявок', true],
                    ['Новини платформи', false],
                  ].map(([label, def]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{label}</span>
                      <label className="toggle-switch">
                        <input type="checkbox" defaultChecked={def} />
                        <span className="toggle-slider" />
                      </label>
                    </div>
                  ))}
                </div>

                <div className="danger-zone card">
                  <h3>⚠️ Небезпечна зона</h3>
                  <p>Видалення акаунту є незворотньою дією. Всі ваші дані будуть видалені.</p>
                  {!confirmDelete ? (
                    <button className="btn btn-secondary" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)' }} onClick={() => setConfirmDelete(true)}>
                      🗑️ Видалити акаунт
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn" style={{ background: 'var(--color-error)', color: '#fff' }} onClick={() => deleteAccount()}>Так, видалити</button>
                      <button className="btn btn-secondary" onClick={() => setConfirmDelete(false)}>Скасувати</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
