import { Router } from 'express';
import db from '../db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

const parseShelter = (s) => ({
  ...s,
  verified: Boolean(s.verified),
  animalsCount: s.animals_count,
  adoptedTotal: s.adopted_total,
  createdAt: s.created_at,
});

router.get('/', (req, res) => {
  const shelters = db.prepare('SELECT * FROM shelters ORDER BY created_at ASC').all();
  res.json(shelters.map(parseShelter));
});

router.get('/:id', (req, res) => {
  const shelter = db.prepare('SELECT * FROM shelters WHERE id = ?').get(req.params.id);
  if (!shelter) return res.status(404).json({ error: 'Притулок не знайдено' });
  res.json(parseShelter(shelter));
});

router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { name, description = '', city = '', region = '', address = '', phone = '',
    email = '', website = '', logo = '🐾', verified = false } = req.body;
  if (!name) return res.status(400).json({ error: 'Назва обов\'язкова' });
  const id = `shelter-${Date.now()}`;
  db.prepare(`
    INSERT INTO shelters (id, name, description, city, region, address, phone, email, website, logo, verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, description, city, region, address, phone, email, website, logo, verified ? 1 : 0);
  res.status(201).json(parseShelter(db.prepare('SELECT * FROM shelters WHERE id = ?').get(id)));
});

router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { name, description, city, region, address, phone, email, website, logo, verified } = req.body;
  const existing = db.prepare('SELECT * FROM shelters WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Притулок не знайдено' });
  db.prepare(`
    UPDATE shelters SET
      name = COALESCE(?, name), description = COALESCE(?, description),
      city = COALESCE(?, city), region = COALESCE(?, region),
      address = COALESCE(?, address), phone = COALESCE(?, phone),
      email = COALESCE(?, email), website = COALESCE(?, website),
      logo = COALESCE(?, logo), verified = ?
    WHERE id = ?
  `).run(name, description, city, region, address, phone, email, website, logo,
    verified !== undefined ? (verified ? 1 : 0) : existing.verified, req.params.id);
  res.json(parseShelter(db.prepare('SELECT * FROM shelters WHERE id = ?').get(req.params.id)));
});

router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const shelter = db.prepare('SELECT id FROM shelters WHERE id = ?').get(req.params.id);
  if (!shelter) return res.status(404).json({ error: 'Притулок не знайдено' });
  db.prepare('DELETE FROM shelters WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
