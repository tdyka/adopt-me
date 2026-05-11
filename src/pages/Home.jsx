import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { categories } from '../data/categories';
import { getAllCities } from '../data/locations';
import AnimalCard from '../components/AnimalCard';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const { animals, shelters: sheltersData } = useData();
  const [searchCity, setSearchCity] = useState('');
  const [searchSpecies, setSearchSpecies] = useState('');
  const cities = getAllCities();

  const featuredAnimals = animals.filter(a => a.status === 'available').slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.set('city', searchCity);
    if (searchSpecies) params.set('species', searchSpecies);
    navigate(`/browse?${params.toString()}`);
  };

  const speciesCounts = categories.map(cat => ({
    ...cat,
    count: animals.filter(a => a.species === cat.id && a.status === 'available').length,
  }));

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge">🐾 Понад 1 200 тварин чекають на тебе</div>
              <h1 className="hero-title">
                Знайди свого<br />
                <span className="hero-accent">ідеального компаньйона</span>
              </h1>
              <p className="hero-desc">
                Тисячі тварин у притулках України чекають на люблячий дім.
                Допоможи їм знайти родину — усинови тварину вже сьогодні.
              </p>

              <form className="hero-search" onSubmit={handleSearch}>
                <div className="search-field">
                  <span className="search-icon">📍</span>
                  <select
                    className="search-select"
                    value={searchCity}
                    onChange={e => setSearchCity(e.target.value)}
                  >
                    <option value="">Усі міста</option>
                    {cities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="search-field">
                  <span className="search-icon">🐾</span>
                  <select
                    className="search-select"
                    value={searchSpecies}
                    onChange={e => setSearchSpecies(e.target.value)}
                  >
                    <option value="">Всі тварини</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn btn-primary search-btn">
                  🔍 Знайти
                </button>
              </form>
            </div>

            <div className="hero-visual">
              <div className="hero-image-grid">
                <div className="hero-img hero-img-1">
                  <img src="https://images.unsplash.com/photo-1615497001839-b0a0eac3274c?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Кіт" />
                </div>
                <div className="hero-img hero-img-2">
                  <img src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80" alt="Собака" />
                </div>
                <div className="hero-img hero-img-3">
                  <img src="https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400&q=80" alt="Кролик" />
                </div>
                <div className="hero-img hero-img-4">
                  <img src="https://images.unsplash.com/photo-1638667168629-58c2516fbd22?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Кіт 2" />
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">1 240+</span>
              <span className="stat-label">Тварин чекають</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">85+</span>
              <span className="stat-label">Притулків</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">3 400+</span>
              <span className="stat-label">Щасливих родин</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-number">24</span>
              <span className="stat-label">Регіони України</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Оберіть тип тварини</h2>
            <p className="section-subtitle">Знайдіть свого ідеального компаньйона серед різних видів</p>
          </div>
          <div className="categories-grid">
            {speciesCounts.map(cat => (
              <Link
                key={cat.id}
                to={`/browse?species=${cat.id}`}
                className="category-card"
              >
                <div className="cat-icon">{cat.icon}</div>
                <div className="cat-name">{cat.name}</div>
                <div className="cat-count">{cat.count} доступних</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Animals */}
      <section className="section" style={{ background: 'var(--color-surface)' }}>
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Нещодавно додані</h2>
              <p className="section-subtitle">Тварини, які потребують вашої уваги прямо зараз</p>
            </div>
            <Link to="/browse" className="btn btn-secondary">Переглянути всіх →</Link>
          </div>
          <div className="animals-grid">
            {featuredAnimals.map(animal => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section how-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Як це працює?</h2>
            <p className="section-subtitle">Три прості кроки до щастя — і вашого, і тварини</p>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon">🔍</div>
              <h3>Знайдіть тварину</h3>
              <p>Переглядайте профілі тварин, фільтруйте за видом, містом, віком та іншими параметрами.</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon">📋</div>
              <h3>Подайте заявку</h3>
              <p>Зв'яжіться з притулком через платформу. Заповніть анкету і познайомтеся з вашим майбутнім улюбленцем.</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon">🏠</div>
              <h3>Забирайте додому</h3>
              <p>Після схвалення заявки тварина знаходить свій новий дім — і починається нова сторінка для вас обох!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shelters */}
      <section className="section shelters-section" style={{ background: 'var(--color-surface)' }}>
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Наші притулки-партнери</h2>
              <p className="section-subtitle">Перевірені організації, яким ми довіряємо</p>
            </div>
            <Link to="/shelters" className="btn btn-secondary">Всі притулки →</Link>
          </div>
          <div className="shelters-grid">
            {sheltersData.map(shelter => (
              <Link key={shelter.id} to={`/shelters/${shelter.id}`} className="shelter-card card">
                <div className="shelter-logo">{shelter.logo}</div>
                <div className="shelter-info">
                  <h4>{shelter.name}</h4>
                  <p>📍 {shelter.city}</p>
                  <div className="shelter-stats">
                    <span>🐾 {shelter.animalsCount} тварин</span>
                    <span>❤️ {shelter.adoptedTotal} усиновлень</span>
                  </div>
                </div>
                {shelter.verified && <span className="verified-badge">✓ Перевірений</span>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <div className="cta-emoji">🐾</div>
            <h2>Маєш притулок або організацію?</h2>
            <p>Приєднуйтесь до нашої платформи та знайдіть нових господарів для ваших підопічних</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">Зареєструвати притулок</Link>
              <Link to="/contact" className="btn btn-secondary btn-lg">Дізнатися більше</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
