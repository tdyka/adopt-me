import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { categories } from '../data/categories';
import './AnimalCard.css';

const formatAge = (age, unit) => {
  if (unit === 'months') return age === 1 ? '1 місяць' : age < 5 ? `${age} місяці` : `${age} місяців`;
  return age === 1 ? '1 рік' : age < 5 ? `${age} роки` : `${age} років`;
};

const genderLabel = { male: '♂ Хлопчик', female: '♀ Дівчинка' };
const sizeLabel = { small: 'Маленький', medium: 'Середній', large: 'Великий' };

export default function AnimalCard({ animal }) {
  const { user, toggleFavorite, isFavorite } = useAuth();
  const { getShelterById } = useData();
  const shelter = getShelterById(animal.shelterId || animal.shelter_id);
  const category = categories.find(c => c.id === animal.species);
  const fav = isFavorite(animal.id);

  const handleFav = (e) => {
    e.preventDefault();
    if (!user) { window.location.href = '/login'; return; }
    toggleFavorite(animal.id);
  };

  const statusLabel = { available: 'Доступний', reserved: 'Зарезервований', adopted: 'Усиновлений' };
  const statusClass = { available: 'badge-available', reserved: 'badge-reserved', adopted: 'badge-adopted' };

  return (
    <div className="animal-card card">
      <Link to={`/animals/${animal.id}`} className="animal-card-link">
        <div className="animal-photo-wrap">
          <img
            src={animal.photos[0]}
            alt={animal.name}
            className="animal-photo"
            loading="lazy"
          />
          <div className="animal-species-badge">
            {category?.icon} {category?.name}
          </div>
          <button
            className={`fav-btn ${fav ? 'active' : ''}`}
            onClick={handleFav}
            aria-label={fav ? 'Видалити з обраних' : 'Додати до обраних'}
          >
            {fav ? '❤️' : '🤍'}
          </button>
        </div>

        <div className="animal-card-body">
          <div className="animal-card-top">
            <h3 className="animal-name">{animal.name}</h3>
            <span className={`badge ${statusClass[animal.status]}`}>
              {statusLabel[animal.status]}
            </span>
          </div>

          <p className="animal-breed">{animal.breed}</p>

          <div className="animal-meta">
            <span>🎂 {formatAge(animal.age, animal.ageUnit)}</span>
            <span>{genderLabel[animal.gender]}</span>
            <span>📐 {sizeLabel[animal.size]}</span>
          </div>

          <div className="animal-location">
            <span>📍 {animal.city}</span>
            {shelter && <span className="shelter-name">• {shelter.name}</span>}
          </div>

          <div className="animal-health-tags">
            {animal.vaccinated && <span className="health-tag">💉 Щеплений</span>}
            {animal.sterilized && <span className="health-tag">✂️ Стерил.</span>}
            {animal.microchipped && <span className="health-tag">📡 Чіп</span>}
          </div>
        </div>
      </Link>
    </div>
  );
}
