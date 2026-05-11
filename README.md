# 🐾 Adopt Me

## Запуск (один термінал)

```
# 1. Встановити залежності фронтенду
npm install

# 2. Зібрати фронтенд
npm run build

# 3. Встановити залежності сервера
cd server
npm install

# 4. Запустити
node --experimental-sqlite index.js
```

Відкрити у браузері: **http://localhost:3001**

---

## Акаунти

| Роль | Email | Пароль |
|------|-------|--------|
| Адмін | admin@adoptme.ua | admin123 |
| Юзер | demo@adoptme.ua | demo123 |

Адмін панель: **http://localhost:3001/admin**

---

## Для розробки (два термінали)

```bash
# Термінал 1 — сервер
cd server && npm install && npm run dev

# Термінал 2 — фронтенд з hot reload
npm run dev  # → http://localhost:5173
```
