import { Router } from 'express';
import db from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

// ─── Favorites ───────────────────────────────────────────────────────────────
export const favoritesRouter = Router();

favoritesRouter.get('/', authMiddleware, (req, res) => {
  const favs = db.prepare('SELECT animal_id FROM favorites WHERE user_id = ?').all(req.user.id);
  res.json(favs.map(f => f.animal_id));
});

favoritesRouter.post('/:animalId', authMiddleware, (req, res) => {
  const { animalId } = req.params;
  const exists = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND animal_id = ?').get(req.user.id, animalId);
  if (exists) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND animal_id = ?').run(req.user.id, animalId);
    return res.json({ action: 'removed' });
  }
  const id = `fav-${Date.now()}`;
  db.prepare('INSERT INTO favorites (id, user_id, animal_id) VALUES (?, ?, ?)').run(id, req.user.id, animalId);
  res.json({ action: 'added' });
});

// ─── Adoption Requests ────────────────────────────────────────────────────────
export const requestsRouter = Router();

requestsRouter.get('/', authMiddleware, (req, res) => {
  const requests = db.prepare(`
    SELECT r.*, a.name as animal_name, a.photos as animal_photos, a.species,
           s.name as shelter_name
    FROM adoption_requests r
    LEFT JOIN animals a ON r.animal_id = a.id
    LEFT JOIN shelters s ON r.shelter_id = s.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
  `).all(req.user.id);

  res.json(requests.map(r => ({
    ...r,
    animal: r.animal_name ? {
      id: r.animal_id,
      name: r.animal_name,
      photos: JSON.parse(r.animal_photos || '[]'),
      species: r.species,
    } : null,
    shelter: r.shelter_name ? { id: r.shelter_id, name: r.shelter_name } : null,
  })));
});

requestsRouter.post('/', authMiddleware, (req, res) => {
  const { animalId, shelterId, message = '', contactDate = '' } = req.body;
  if (!animalId || !shelterId) return res.status(400).json({ error: 'animalId та shelterId обов\'язкові' });

  const pending = db.prepare(`
    SELECT id FROM adoption_requests WHERE user_id = ? AND animal_id = ? AND status = 'pending'
  `).get(req.user.id, animalId);
  if (pending) return res.status(409).json({ error: 'Ви вже подали заявку на цю тварину' });

  const id = `req-${Date.now()}`;
  db.prepare(`
    INSERT INTO adoption_requests (id, user_id, animal_id, shelter_id, message, contact_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, animalId, shelterId, message, contactDate);
  res.status(201).json({ id, status: 'pending' });
});
