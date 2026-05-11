import { Router } from 'express';
import db from '../db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

const parseAnimal = (a) => ({
  ...a,
  photos: JSON.parse(a.photos || '[]'),
  vaccinated: Boolean(a.vaccinated),
  sterilized: Boolean(a.sterilized),
  microchipped: Boolean(a.microchipped),
  shelterId: a.shelter_id,
  ageUnit: a.age_unit,
  specialNeeds: a.special_needs,
  createdAt: a.created_at,
});

// GET all animals
router.get('/', (req, res) => {
  const animals = db.prepare('SELECT * FROM animals ORDER BY created_at DESC').all();
  res.json(animals.map(parseAnimal));
});

// GET single animal
router.get('/:id', (req, res) => {
  const animal = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
  if (!animal) return res.status(404).json({ error: 'Тварину не знайдено' });
  res.json(parseAnimal(animal));
});

// POST create (admin)
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { shelterId, name, species, breed = '', age, ageUnit = 'years', gender, size,
    color = '', description = '', health = '', vaccinated = false, sterilized = false,
    microchipped = false, status = 'available', specialNeeds, photos = [], city = '', region = '' } = req.body;

  if (!shelterId || !name || !species) return res.status(400).json({ error: 'shelterId, name та species обов\'язкові' });

  const id = `animal-${Date.now()}`;
  db.prepare(`
    INSERT INTO animals (id, shelter_id, name, species, breed, age, age_unit, gender, size, color,
      description, health, vaccinated, sterilized, microchipped, status, special_needs, photos, city, region)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, shelterId, name, species, breed, age, ageUnit, gender, size, color,
    description, health, vaccinated ? 1 : 0, sterilized ? 1 : 0, microchipped ? 1 : 0,
    status, specialNeeds || null, JSON.stringify(photos), city, region);

  const animal = db.prepare('SELECT * FROM animals WHERE id = ?').get(id);
  res.status(201).json(parseAnimal(animal));
});

// PUT update (admin)
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { name, species, breed, age, ageUnit, gender, size, color, description,
    health, vaccinated, sterilized, microchipped, status, specialNeeds, photos, city, region, shelterId } = req.body;

  const existing = db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Тварину не знайдено' });

  db.prepare(`
    UPDATE animals SET
      shelter_id = COALESCE(?, shelter_id),
      name = COALESCE(?, name), species = COALESCE(?, species),
      breed = COALESCE(?, breed), age = COALESCE(?, age),
      age_unit = COALESCE(?, age_unit), gender = COALESCE(?, gender),
      size = COALESCE(?, size), color = COALESCE(?, color),
      description = COALESCE(?, description), health = COALESCE(?, health),
      vaccinated = ?, sterilized = ?, microchipped = ?,
      status = COALESCE(?, status), special_needs = ?,
      photos = COALESCE(?, photos), city = COALESCE(?, city), region = COALESCE(?, region)
    WHERE id = ?
  `).run(
    shelterId, name, species, breed, age, ageUnit, gender, size, color, description, health,
    vaccinated !== undefined ? (vaccinated ? 1 : 0) : existing.vaccinated,
    sterilized !== undefined ? (sterilized ? 1 : 0) : existing.sterilized,
    microchipped !== undefined ? (microchipped ? 1 : 0) : existing.microchipped,
    status, specialNeeds !== undefined ? specialNeeds : existing.special_needs,
    photos ? JSON.stringify(photos) : null, city, region,
    req.params.id
  );

  res.json(parseAnimal(db.prepare('SELECT * FROM animals WHERE id = ?').get(req.params.id)));
});

// DELETE (admin)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const animal = db.prepare('SELECT id FROM animals WHERE id = ?').get(req.params.id);
  if (!animal) return res.status(404).json({ error: 'Тварину не знайдено' });
  db.prepare('DELETE FROM animals WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
