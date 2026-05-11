import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { JWT_SECRET, authMiddleware } from '../middleware/auth.js';

const router = Router();

const toPublic = (u) => {
  const { password, ...rest } = u;
  return rest;
};

// Register
router.post('/register', (req, res) => {
  const { name, email, password, phone = '', city = '', region = '', role = 'user' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Заповніть всі обов\'язкові поля' });

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (exists) return res.status(409).json({ error: 'Користувач з таким email вже існує' });

  const id = `user-${Date.now()}`;
  const hashed = bcrypt.hashSync(password, 10);
  db.prepare(`
    INSERT INTO users (id, name, email, password, phone, city, region, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, email.toLowerCase(), hashed, phone, city, region, role === 'admin' ? 'user' : role);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  res.status(201).json({ token, user: toPublic(user) });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Введіть email та пароль' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Невірний email або пароль' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: toPublic(user) });
});

// Get current user
router.get('/me', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
  res.json(toPublic(user));
});

// Update profile
router.patch('/me', authMiddleware, (req, res) => {
  const { name, phone, city, region } = req.body;
  db.prepare(`
    UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone),
    city = COALESCE(?, city), region = COALESCE(?, region) WHERE id = ?
  `).run(name, phone, city, region, req.user.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json(toPublic(user));
});

// Delete account
router.delete('/me', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
  res.json({ success: true });
});

export default router;
