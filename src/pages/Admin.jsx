import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { api } from '../api/client';
import './Admin.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_LABELS = { available: 'Доступний', reserved: 'Зарезервований', adopted: 'Усиновлений' };
const REQ_LABELS    = { pending: 'Очікує', approved: 'Схвалено', rejected: 'Відхилено' };
const REQ_CLASSES   = { pending: 'badge-reserved', approved: 'badge-available', rejected: 'badge-adopted' };

const EMPTY_ANIMAL = {
  name: '', species: 'cats', breed: '', age: 1, ageUnit: 'years',
  gender: 'male', size: 'medium', color: '', description: '', health: 'Здоровий',
  vaccinated: false, sterilized: false, microchipped: false,
  status: 'available', specialNeeds: '', city: '', region: '', shelterId: '',
  photos: '',
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = 'var(--color-primary)' }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" style={{ background: color + '22', color }}>{icon}</div>
      <div>
        <div className="admin-stat-value" style={{ color }}>{value}</div>
        <div className="admin-stat-label">{label}</div>
        {sub && <div className="admin-stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

// ─── Animal Modal ─────────────────────────────────────────────────────────────
function AnimalModal({ animal, shelters, onSave, onClose }) {
  const [form, setForm] = useState(animal ? {
    ...animal,
    photos: Array.isArray(animal.photos) ? animal.photos.join('\n') : animal.photos || '',
    shelterId: animal.shelterId || animal.shelter_id || '',
  } : { ...EMPTY_ANIMAL });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const payload = {
        ...form,
        photos: form.photos.split('\n').map(s => s.trim()).filter(Boolean),
        age: Number(form.age),
      };
      if (animal?.id) {
        await api.put(`/animals/${animal.id}`, payload);
      } else {
        await api.post('/animals', payload);
      }
      onSave();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h2>{animal?.id ? 'Редагувати тварину' : 'Додати тварину'}</h2>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-body">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div className="admin-form-grid">
            <div className="form-group">
              <label>Притулок *</label>
              <select value={form.shelterId} onChange={e => set('shelterId', e.target.value)} required>
                <option value="">Оберіть притулок</option>
                {shelters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Ім'я *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Вид *</label>
              <select value={form.species} onChange={e => set('species', e.target.value)}>
                {[['cats','Кіт'],['dogs','Собака'],['rabbits','Кролик'],['birds','Птах'],['rodents','Гризун'],['reptiles','Рептилія'],['other','Інше']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Порода</label>
              <input value={form.breed} onChange={e => set('breed', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Вік</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" min="0" value={form.age} onChange={e => set('age', e.target.value)} style={{ width: 80 }} />
                <select value={form.ageUnit} onChange={e => set('ageUnit', e.target.value)}>
                  <option value="months">місяців</option>
                  <option value="years">років</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Стать</label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option value="male">Хлопчик</option>
                <option value="female">Дівчинка</option>
              </select>
            </div>
            <div className="form-group">
              <label>Розмір</label>
              <select value={form.size} onChange={e => set('size', e.target.value)}>
                <option value="small">Маленький</option>
                <option value="medium">Середній</option>
                <option value="large">Великий</option>
              </select>
            </div>
            <div className="form-group">
              <label>Статус</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="available">Доступний</option>
                <option value="reserved">Зарезервований</option>
                <option value="adopted">Усиновлений</option>
              </select>
            </div>
            <div className="form-group">
              <label>Місто</label>
              <input value={form.city} onChange={e => set('city', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Регіон</label>
              <input value={form.region} onChange={e => set('region', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Колір</label>
              <input value={form.color} onChange={e => set('color', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Опис</label>
              <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Фото (по одному URL на рядок)</label>
              <textarea rows={3} value={form.photos} onChange={e => set('photos', e.target.value)} placeholder="https://images.unsplash.com/photo-..." />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Особливі потреби</label>
              <input value={form.specialNeeds || ''} onChange={e => set('specialNeeds', e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Здоров'я</label>
              <div className="admin-checkboxes">
                {[['vaccinated','💉 Щеплений'],['sterilized','✂️ Стерилізований'],['microchipped','📡 Мікрочіп']].map(([k,l]) => (
                  <label key={k} className="admin-checkbox-label">
                    <input type="checkbox" checked={Boolean(form[k])} onChange={e => set(k, e.target.checked)} />
                    {l}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="admin-modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Скасувати</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Збереження...' : animal?.id ? 'Зберегти зміни' : 'Додати тварину'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Admin Component ──────────────────────────────────────────────────────
export default function Admin() {
  const { user, loading } = useAuth();
  const { animals, shelters, refresh: refreshData } = useData();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [editAnimal, setEditAnimal] = useState(null);
  const [showAnimalModal, setShowAnimalModal] = useState(false);
  const [searchAnimals, setSearchAnimals] = useState('');
  const [searchUsers, setSearchUsers] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadStats = useCallback(() => api.get('/admin/stats').then(setStats).catch(() => {}), []);
  const loadUsers = useCallback(() => api.get('/admin/users').then(setUsers).catch(() => {}), []);
  const loadRequests = useCallback(() => api.get('/admin/requests').then(setRequests).catch(() => {}), []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { if (tab === 'users') loadUsers(); }, [tab, loadUsers]);
  useEffect(() => { if (tab === 'requests') loadRequests(); }, [tab, loadRequests]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  const filteredAnimals = animals.filter(a =>
    !searchAnimals || a.name.toLowerCase().includes(searchAnimals.toLowerCase()) ||
    a.species.toLowerCase().includes(searchAnimals.toLowerCase())
  );
  const filteredUsers = users.filter(u =>
    !searchUsers || u.name.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUsers.toLowerCase())
  );

  const handleDeleteAnimal = async (id) => {
    if (!confirm('Видалити цю тварину?')) return;
    try {
      await api.delete(`/animals/${id}`);
      await refreshData(); loadStats();
      showToast('Тварину видалено');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleAnimalSaved = async () => {
    await refreshData(); loadStats();
    setShowAnimalModal(false); setEditAnimal(null);
    showToast('Збережено!');
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      await loadUsers();
      showToast('Роль оновлено');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Видалити користувача?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      await loadUsers(); loadStats();
      showToast('Користувача видалено');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleRequestStatus = async (id, status) => {
    try {
      await api.patch(`/admin/requests/${id}/status`, { status });
      await loadRequests(); loadStats();
      showToast('Статус оновлено');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const TABS = [
    { key: 'overview',  label: '📊 Огляд' },
    { key: 'animals',   label: `🐾 Тварини (${animals.length})` },
    { key: 'requests',  label: `📋 Заявки${stats ? ` (${stats.pending} нових)` : ''}` },
    { key: 'users',     label: `👥 Користувачі` },
    { key: 'shelters',  label: `🏠 Притулки (${shelters.length})` },
  ];

  return (
    <div className="admin-page">
      {/* Toast */}
      {toast && (
        <div className={`admin-toast admin-toast-${toast.type}`}>{toast.msg}</div>
      )}

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <span>🐾</span>
          <div>
            <div className="admin-sidebar-title">Adopt Me</div>
            <div className="admin-sidebar-sub">Адмін панель</div>
          </div>
        </div>

        <nav className="admin-nav">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`admin-nav-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {t.key === 'requests' && stats?.pending > 0 && (
                <span className="admin-badge-dot">{stats.pending}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <a href="/" className="admin-nav-btn">← На сайт</a>
        </div>
      </aside>

      {/* Main content */}
      <main className="admin-main">

        {/* ── Overview ── */}
        {tab === 'overview' && (
          <div>
            <h1 className="admin-page-title">Огляд</h1>
            <div className="admin-stats-grid">
              <StatCard icon="🐾" label="Тварин" value={stats?.animals ?? '…'} sub={`${stats?.available ?? 0} доступних`} />
              <StatCard icon="🏠" label="Притулків" value={stats?.shelters ?? '…'} color="#4caf50" />
              <StatCard icon="👥" label="Користувачів" value={stats?.users ?? '…'} color="#2196f3" />
              <StatCard icon="📋" label="Заявок" value={stats?.requests ?? '…'} sub={`${stats?.pending ?? 0} очікують`} color="#ff9800" />
              <StatCard icon="❤️" label="Улюблених" value={stats?.favorites ?? '…'} color="#e91e63" />
            </div>

            <div className="admin-overview-grid">
              <div className="admin-card">
                <h3>Останні тварини</h3>
                <table className="admin-table">
                  <thead><tr><th>Ім'я</th><th>Вид</th><th>Місто</th><th>Статус</th></tr></thead>
                  <tbody>
                    {animals.slice(0, 6).map(a => (
                      <tr key={a.id}>
                        <td><strong>{a.name}</strong></td>
                        <td>{a.species}</td>
                        <td>{a.city}</td>
                        <td><span className={`badge ${a.status === 'available' ? 'badge-available' : 'badge-reserved'}`}>{STATUS_LABELS[a.status]}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-card">
                <h3>По притулках</h3>
                <div className="admin-shelter-bars">
                  {shelters.map(s => {
                    const count = animals.filter(a => (a.shelterId || a.shelter_id) === s.id).length;
                    const max = Math.max(...shelters.map(sh => animals.filter(a => (a.shelterId || a.shelter_id) === sh.id).length), 1);
                    return (
                      <div key={s.id} className="admin-shelter-bar-row">
                        <span className="admin-shelter-name">{s.logo} {s.city}</span>
                        <div className="admin-bar-wrap">
                          <div className="admin-bar-fill" style={{ width: `${(count / max) * 100}%` }} />
                        </div>
                        <span className="admin-bar-count">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Animals ── */}
        {tab === 'animals' && (
          <div>
            <div className="admin-section-header">
              <h1 className="admin-page-title">Тварини</h1>
              <button className="btn btn-primary" onClick={() => { setEditAnimal(null); setShowAnimalModal(true); }}>
                + Додати тварину
              </button>
            </div>

            <div className="admin-toolbar">
              <input
                className="admin-search"
                placeholder="🔍 Пошук за ім'ям або видом…"
                value={searchAnimals}
                onChange={e => setSearchAnimals(e.target.value)}
              />
              <span className="admin-count">{filteredAnimals.length} тварин</span>
            </div>

            <div className="admin-card">
              <table className="admin-table">
                <thead>
                  <tr><th>Фото</th><th>Ім'я</th><th>Вид / Порода</th><th>Вік</th><th>Місто</th><th>Притулок</th><th>Статус</th><th>Дії</th></tr>
                </thead>
                <tbody>
                  {filteredAnimals.map(a => {
                    const shelter = shelters.find(s => s.id === (a.shelterId || a.shelter_id));
                    return (
                      <tr key={a.id}>
                        <td>
                          {a.photos?.[0]
                            ? <img src={a.photos[0]} alt={a.name} className="admin-animal-thumb" />
                            : <div className="admin-animal-thumb-empty">🐾</div>}
                        </td>
                        <td><strong>{a.name}</strong></td>
                        <td><div>{a.species}</div><div className="admin-muted">{a.breed}</div></td>
                        <td>{a.age} {a.ageUnit === 'months' ? 'міс.' : 'р.'}</td>
                        <td>{a.city}</td>
                        <td className="admin-muted">{shelter?.name || '—'}</td>
                        <td><span className={`badge ${a.status === 'available' ? 'badge-available' : a.status === 'reserved' ? 'badge-reserved' : 'badge-adopted'}`}>{STATUS_LABELS[a.status]}</span></td>
                        <td>
                          <div className="admin-actions">
                            <button className="admin-btn-icon" title="Редагувати" onClick={() => { setEditAnimal(a); setShowAnimalModal(true); }}>✏️</button>
                            <button className="admin-btn-icon danger" title="Видалити" onClick={() => handleDeleteAnimal(a.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredAnimals.length === 0 && <div className="admin-empty">Нічого не знайдено</div>}
            </div>
          </div>
        )}

        {/* ── Requests ── */}
        {tab === 'requests' && (
          <div>
            <h1 className="admin-page-title">Заявки на усиновлення</h1>
            <div className="admin-card">
              <table className="admin-table">
                <thead>
                  <tr><th>Дата</th><th>Користувач</th><th>Тварина</th><th>Притулок</th><th>Бажана дата</th><th>Статус</th><th>Дії</th></tr>
                </thead>
                <tbody>
                  {requests.map(r => (
                    <tr key={r.id} className={r.status === 'pending' ? 'row-highlight' : ''}>
                      <td className="admin-muted">{new Date(r.created_at).toLocaleDateString('uk-UA')}</td>
                      <td>
                        <div><strong>{r.user_name}</strong></div>
                        <div className="admin-muted">{r.user_email}</div>
                        {r.user_phone && <div className="admin-muted">{r.user_phone}</div>}
                      </td>
                      <td><strong>{r.animal_name}</strong><div className="admin-muted">{r.animal_species}</div></td>
                      <td className="admin-muted">{r.shelter_name}</td>
                      <td className="admin-muted">{r.contact_date || '—'}</td>
                      <td><span className={`badge ${REQ_CLASSES[r.status]}`}>{REQ_LABELS[r.status]}</span></td>
                      <td>
                        {r.status === 'pending' && (
                          <div className="admin-actions">
                            <button className="admin-btn-sm success" onClick={() => handleRequestStatus(r.id, 'approved')}>✓ Схвалити</button>
                            <button className="admin-btn-sm danger" onClick={() => handleRequestStatus(r.id, 'rejected')}>✗ Відхилити</button>
                          </div>
                        )}
                        {r.status !== 'pending' && (
                          <button className="admin-btn-sm" onClick={() => handleRequestStatus(r.id, 'pending')}>↩ Скинути</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {requests.length === 0 && <div className="admin-empty">Заявок поки немає</div>}
            </div>
          </div>
        )}

        {/* ── Users ── */}
        {tab === 'users' && (
          <div>
            <h1 className="admin-page-title">Користувачі</h1>
            <div className="admin-toolbar">
              <input
                className="admin-search"
                placeholder="🔍 Пошук за ім'ям або email…"
                value={searchUsers}
                onChange={e => setSearchUsers(e.target.value)}
              />
              <span className="admin-count">{filteredUsers.length} користувачів</span>
            </div>
            <div className="admin-card">
              <table className="admin-table">
                <thead>
                  <tr><th>Ім'я</th><th>Email</th><th>Місто</th><th>Роль</th><th>Дата реєстрації</th><th>Дії</th></tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td className="admin-muted">{u.email}</td>
                      <td className="admin-muted">{u.city || '—'}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-adopted' : 'badge-available'}`}>
                          {u.role === 'admin' ? '⭐ Адмін' : '👤 Юзер'}
                        </span>
                      </td>
                      <td className="admin-muted">{new Date(u.created_at).toLocaleDateString('uk-UA')}</td>
                      <td>
                        <div className="admin-actions">
                          {u.id !== user.id && (
                            <>
                              <button
                                className="admin-btn-sm"
                                onClick={() => handleRoleChange(u.id, u.role === 'admin' ? 'user' : 'admin')}
                              >
                                {u.role === 'admin' ? '↓ Юзер' : '↑ Адмін'}
                              </button>
                              <button className="admin-btn-sm danger" onClick={() => handleDeleteUser(u.id)}>🗑️</button>
                            </>
                          )}
                          {u.id === user.id && <span className="admin-muted">Це ви</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && <div className="admin-empty">Нічого не знайдено</div>}
            </div>
          </div>
        )}

        {/* ── Shelters ── */}
        {tab === 'shelters' && (
          <div>
            <h1 className="admin-page-title">Притулки</h1>
            <div className="admin-shelters-grid">
              {shelters.map(s => {
                const count = animals.filter(a => (a.shelterId || a.shelter_id) === s.id).length;
                return (
                  <div key={s.id} className="admin-card admin-shelter-card">
                    <div className="admin-shelter-logo">{s.logo}</div>
                    <div className="admin-shelter-info">
                      <div className="admin-shelter-title">
                        {s.name}
                        {s.verified && <span className="badge badge-available" style={{ fontSize: '0.72rem' }}>✓</span>}
                      </div>
                      <div className="admin-muted">📍 {s.city}, {s.region}</div>
                      <div className="admin-muted">📞 {s.phone}</div>
                      <div className="admin-muted">📧 {s.email}</div>
                    </div>
                    <div className="admin-shelter-stats">
                      <div><span className="admin-stat-value" style={{ fontSize: '1.4rem' }}>{count}</span><div className="admin-muted" style={{ fontSize: '0.75rem' }}>тварин</div></div>
                      <div><span className="admin-stat-value" style={{ fontSize: '1.4rem', color: '#4caf50' }}>{s.adoptedTotal}</span><div className="admin-muted" style={{ fontSize: '0.75rem' }}>усиновлено</div></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* Animal modal */}
      {showAnimalModal && (
        <AnimalModal
          animal={editAnimal}
          shelters={shelters}
          onSave={handleAnimalSaved}
          onClose={() => { setShowAnimalModal(false); setEditAnimal(null); }}
        />
      )}
    </div>
  );
}
