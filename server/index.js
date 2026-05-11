import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRouter from './routes/auth.js';
import animalsRouter from './routes/animals.js';
import sheltersRouter from './routes/shelters.js';
import { favoritesRouter, requestsRouter } from './routes/userRoutes.js';
import adminRouter from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'dist');

const app = express();
const PORT = 3001;

// В режимі розробки — дозволяємо Vite (5173)
// В режимі продакшн — фронтенд роздається самим Express з dist/
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// API routes
app.use('/api/auth',      authRouter);
app.use('/api/animals',   animalsRouter);
app.use('/api/shelters',  sheltersRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/requests',  requestsRouter);
app.use('/api/admin',     adminRouter);
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Роздаємо зібраний фронтенд (після npm run build)
import { existsSync } from 'fs';
if (existsSync(DIST)) {
  app.use(express.static(DIST));
  // SPA fallback — всі маршрути повертають index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST, 'index.html'));
  });
  console.log('📦 Serving built frontend from dist/');
} else {
  console.log('⚡ Frontend: run "npm run dev" in the root folder (dev mode)');
}

app.listen(PORT, () => {
  console.log(`\n🐾 Adopt Me → http://localhost:${PORT}`);
  console.log(`   Admin: admin@adoptme.ua / admin123`);
});
