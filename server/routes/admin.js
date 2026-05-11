import { Router } from 'express';
import db from '../db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware, adminMiddleware);

// Stats
router.get('/stats', (req, res) => {
  const stats = {
    animals:   db.prepare("SELECT COUNT(*) as c FROM animals").get().c,
    available: db.prepare("SELECT COUNT(*) as c FROM animals WHERE status='available'").get().c,
    shelters:  db.prepare("SELECT COUNT(*) as c FROM shelters").get().c,
    users:     db.prepare("SELECT COUNT(*) as c FROM users WHERE role='user'").get().c,
    requests:  db.prepare("SELECT COUNT(*) as c FROM adoption_requests").get().c,
    pending:   db.prepare("SELECT COUNT(*) as c FROM adoption_requests WHERE status='pending'").get().c,
    favorites: db.prepare("SELECT COUNT(*) as c FROM favorites").get().c,
  };
  res.json(stats);
});

// All users
router.get('/users', (req, res) => {
  const users = db.prepare('SELECT id, name, email, phone, city, region, role, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

// Update user role
router.patch('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'Некоректна роль' });
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Не можна змінити власну роль' });
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  res.json({ success: true });
});

// Delete user
router.delete('/users/:id', (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Не можна видалити себе' });
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// All requests with details
router.get('/requests', (req, res) => {
  const requests = db.prepare(`
    SELECT r.*,
      u.name as user_name, u.email as user_email, u.phone as user_phone,
      a.name as animal_name, a.species as animal_species,
      s.name as shelter_name
    FROM adoption_requests r
    LEFT JOIN users   u ON r.user_id    = u.id
    LEFT JOIN animals a ON r.animal_id  = a.id
    LEFT JOIN shelters s ON r.shelter_id = s.id
    ORDER BY r.created_at DESC
  `).all();
  res.json(requests);
});

// Update request status
router.patch('/requests/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Некоректний статус' });
  db.prepare('UPDATE adoption_requests SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

export default router;
