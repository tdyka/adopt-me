import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { categories } from '../data/categories';
import { regions, citiesByRegion } from '../data/locations';
import AnimalCard from '../components/AnimalCard';
import './Browse.css';
export default function Browse() {
  const [searchParams] = useSearchParams();
  const { animals: animalsData } = useData();

  const [filters, setFilters] = useState({
    query: '',
    species: searchParams.get('species') || '',
    city: searchParams.get('city') || '',
    region: searchParams.get('region') || '',
    gender: '',
    size: '',
    vaccinated: false,
    sterilized: false,
    microchipped: false,
    ageGroup: '',
    status: 'available',
  });
  const [sort, setSort] = useState('newest');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const availableCities = filters.region ? (citiesByRegion[filters.region] || []) : [];

  const setFilter = (key, value) => {
    setFilters(prev => {
      const updated = { ...prev, [key]: value };
      if (key === 'region') updated.city = '';
      return updated;
    });
  };

  const toggleFilter = (key) => setFilters(prev => ({ ...prev, [key]: !prev[key] }));

  const getAgeMonths = (animal) => {
    return animal.ageUnit === 'months' ? animal.age : animal.age * 12;
  };

  const results = useMemo(() => {
    let list = [...animalsData];

    if (filters.query) {
      const q = filters.query.toLowerCase();
      list = list.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.breed.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      );
    }
    if (filters.species) list = list.filter(a => a.species === filters.species);
    if (filters.city) list = list.filter(a => a.city === filters.city);
    if (filters.region) list = list.filter(a => a.region === filters.region);
    if (filters.gender) list = list.filter(a => a.gender === filters.gender);
    if (filters.size) list = list.filter(a => a.size === filters.size);
    if (filters.vaccinated) list = list.filter(a => a.vaccinated);
    if (filters.sterilized) list = list.filter(a => a.sterilized);
    if (filters.microchipped) list = list.filter(a => a.microchipped);
    if (filters.status) list = list.filter(a => a.status === filters.status);

    if (filters.ageGroup) {
      list = list.filter(a => {
        const months = getAgeMonths(a);
        if (filters.ageGroup === 'baby') return months <= 6;
        if (filters.ageGroup === 'young') return months > 6 && months <= 24;
        if (filters.ageGroup === 'adult') return months > 24 && months <= 96;
        if (filters.ageGroup === 'senior') return months > 96;
        return true;
      });
    }

    if (sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'uk'));

    return list;
  }, [filters, sort]);

  const resetFilters = () => {
    setFilters({ query: '', species: '', city: '', region: '', gender: '', size: '', vaccinated: false, sterilized: false, microchipped: false, ageGroup: '', status: 'available' });
  };

  const activeFiltersCount = [
    filters.query, filters.species, filters.city, filters.region,
    filters.gender, filters.size, filters.ageGroup,
    filters.vaccinated, filters.sterilized, filters.microchipped,
  ].filter(Boolean).length;

  return (
    <div className="browse-page">
      <div className="browse-header">
        <div className="container">
          <h1 className="browse-title">🐾 Знайти тварину</h1>
          <p className="browse-subtitle">Оберіть свого майбутнього улюбленця з {animalsData.length} тварин у наших притулках</p>
        </div>
      </div>

      <div className="container browse-body">
        {/* Mobile filter toggle */}
        <button className="filter-toggle-btn btn btn-secondary" onClick={() => setSidebarOpen(!sidebarOpen)}>
          🔧 Фільтри {activeFiltersCount > 0 && <span className="filter-count-badge">{activeFiltersCount}</span>}
        </button>

        <div className="browse-layout">
          {/* Sidebar */}
          <aside className={`filter-sidebar ${sidebarOpen ? 'open' : ''}`}>
            <div className="filter-header">
              <h3>Фільтри</h3>
              {activeFiltersCount > 0 && (
                <button className="reset-btn" onClick={resetFilters}>Скинути все</button>
              )}
            </div>

            {/* Search */}
            <div className="filter-section">
              <label className="filter-label">Пошук за назвою</label>
              <input
                className="form-input"
                placeholder="Ім'я, порода..."
                value={filters.query}
                onChange={e => setFilter('query', e.target.value)}
              />
            </div>

            {/* Status */}
            <div className="filter-section">
              <label className="filter-label">Статус</label>
              <div className="toggle-group">
                {[['', 'Всі'], ['available', 'Доступні'], ['reserved', 'Зарезервовані']].map(([val, label]) => (
                  <button
                    key={val}
                    className={`toggle-btn ${filters.status === val ? 'active' : ''}`}
                    onClick={() => setFilter('status', val)}
                  >{label}</button>
                ))}
              </div>
            </div>

            {/* Species */}
            <div className="filter-section">
              <label className="filter-label">Вид тварини</label>
              <div className="species-list">
                {categories.map(cat => (
                  <label key={cat.id} className="checkbox-label">
                    <input
                      type="radio"
                      name="species"
                      checked={filters.species === cat.id}
                      onChange={() => setFilter('species', filters.species === cat.id ? '' : cat.id)}
                    />
                    {cat.icon} {cat.name}
                  </label>
                ))}
                {filters.species && (
                  <button className="clear-radio" onClick={() => setFilter('species', '')}>✕ Всі види</button>
                )}
              </div>
            </div>

            {/* Region */}
            <div className="filter-section">
              <label className="filter-label">Регіон</label>
              <select className="form-select" value={filters.region} onChange={e => setFilter('region', e.target.value)}>
                <option value="">Всі регіони</option>
                {regions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* City */}
            <div className="filter-section">
              <label className="filter-label">Місто</label>
              {filters.region ? (
                <select className="form-select" value={filters.city} onChange={e => setFilter('city', e.target.value)}>
                  <option value="">Всі міста</option>
                  {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              ) : (
                <select className="form-select" value={filters.city} onChange={e => setFilter('city', e.target.value)}>
                  <option value="">Спочатку оберіть регіон</option>
                </select>
              )}
            </div>

            {/* Gender */}
            <div className="filter-section">
              <label className="filter-label">Стать</label>
              <div className="toggle-group">
                {[['', 'Будь-яка'], ['male', '♂ Хлопчик'], ['female', '♀ Дівчинка']].map(([val, label]) => (
                  <button key={val} className={`toggle-btn ${filters.gender === val ? 'active' : ''}`} onClick={() => setFilter('gender', val)}>{label}</button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="filter-section">
              <label className="filter-label">Розмір</label>
              <div className="toggle-group">
                {[['', 'Будь-який'], ['small', 'Малий'], ['medium', 'Середній'], ['large', 'Великий']].map(([val, label]) => (
                  <button key={val} className={`toggle-btn ${filters.size === val ? 'active' : ''}`} onClick={() => setFilter('size', val)}>{label}</button>
                ))}
              </div>
            </div>

            {/* Age group */}
            <div className="filter-section">
              <label className="filter-label">Вік</label>
              <div className="toggle-group">
                {[['', 'Будь-який'], ['baby', 'До 6 міс.'], ['young', 'До 2 р.'], ['adult', 'До 8 р.'], ['senior', 'Старше']].map(([val, label]) => (
                  <button key={val} className={`toggle-btn ${filters.ageGroup === val ? 'active' : ''}`} onClick={() => setFilter('ageGroup', val)}>{label}</button>
                ))}
              </div>
            </div>

            {/* Health */}
            <div className="filter-section">
              <label className="filter-label">Здоров'я</label>
              <label className="checkbox-label">
                <input type="checkbox" checked={filters.vaccinated} onChange={() => toggleFilter('vaccinated')} />
                💉 Щеплений
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={filters.sterilized} onChange={() => toggleFilter('sterilized')} />
                ✂️ Стерилізований
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={filters.microchipped} onChange={() => toggleFilter('microchipped')} />
                📡 Мікрочіп
              </label>
            </div>
          </aside>

          {/* Results */}
          <div className="browse-results">
            <div className="results-toolbar">
              <div className="results-count">
                Знайдено: <strong>{results.length}</strong> тварин
              </div>
              <div className="sort-control">
                <label>Сортування:</label>
                <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="newest">Спочатку нові</option>
                  <option value="oldest">Спочатку старі</option>
                  <option value="name">За іменем А→Я</option>
                </select>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🐾</div>
                <h3>Нічого не знайдено</h3>
                <p>Спробуйте змінити або скинути фільтри</p>
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={resetFilters}>Скинути фільтри</button>
              </div>
            ) : (
              <div className="results-grid">
                {results.map(animal => <AnimalCard key={animal.id} animal={animal} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
