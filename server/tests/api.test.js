/**
 * Adopt Me — Автоматизоване тестування API
 * Запуск: node tests/api.test.js
 * Сервер має бути запущений на http://localhost:3001
 */

import http from 'http';

const BASE_HOST = 'localhost';
const BASE_PORT = 3001;
const BASE_PATH = '/api';

const req = (method, path, body, token) => new Promise((resolve, reject) => {
  const payload = body ? JSON.stringify(body) : null;
  const options = {
    hostname: BASE_HOST,
    port: BASE_PORT,
    path: BASE_PATH + path,
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
    },
  };

  const httpReq = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
      catch { resolve({ status: res.statusCode, data: {} }); }
    });
  });

  httpReq.on('error', reject);
  if (payload) httpReq.write(payload);
  httpReq.end();
});

let passed = 0, failed = 0;
let adminToken = '', userToken = '', createdAnimalId = '';

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const run = async (id, description, fn) => {
  process.stdout.write(`  ${id}  ${description}\n       → `);
  try {
    await fn();
    process.stdout.write('\x1b[32m✓ Пройдено\x1b[0m\n\n');
    passed++;
  } catch (e) {
    process.stdout.write(`\x1b[31m✗ Не пройдено: ${e.message}\x1b[0m\n\n`);
    failed++;
  }
};

console.log('\n\x1b[1m🐾 Adopt Me — Автоматизоване тестування API\x1b[0m');
console.log('═'.repeat(55));

try {
  const { status } = await req('GET', '/health');
  if (status !== 200) throw new Error();
  console.log('\x1b[32m✓ Сервер доступний на localhost:3001\x1b[0m\n');
} catch {
  console.log('\x1b[31m✗ Сервер недоступний. Запустіть: node --experimental-sqlite index.js\x1b[0m\n');
  process.exit(1);
}

console.log('\x1b[1mГрупа 1: Авторизація\x1b[0m');
console.log('─'.repeat(55));

await run('TC-01', 'Реєстрація з валідними даними → HTTP 201 + JWT', async () => {
  const email = `test_${Date.now()}@adoptme.ua`;
  const { status, data } = await req('POST', '/auth/register', {
    name: 'Тестовий Юзер', email, password: 'test123',
    city: 'Київ', region: 'м. Київ',
  });
  assert(status === 201, `Очікувався 201, отримано ${status}`);
  assert(typeof data.token === 'string', 'JWT токен відсутній');
  assert(!data.user.password, 'Пароль не повинен повертатись');
  userToken = data.token;
});

await run('TC-02', 'Реєстрація з email що вже існує → HTTP 409', async () => {
  const { status, data } = await req('POST', '/auth/register', {
    name: 'Дублікат', email: 'demo@adoptme.ua', password: 'demo123',
  });
  assert(status === 409, `Очікувався 409, отримано ${status}`);
  assert(typeof data.error === 'string', 'Повідомлення про помилку відсутнє');
});

await run('TC-03', 'Вхід з коректними даними → HTTP 200 + роль admin', async () => {
  const { status, data } = await req('POST', '/auth/login', {
    email: 'admin@adoptme.ua', password: 'admin123',
  });
  assert(status === 200, `Очікувався 200, отримано ${status}`);
  assert(typeof data.token === 'string', 'JWT токен відсутній');
  assert(data.user.role === 'admin', `Очікувалась роль admin, отримано ${data.user.role}`);
  adminToken = data.token;
});

await run('TC-04', 'Вхід з невірним паролем → HTTP 401', async () => {
  const { status, data } = await req('POST', '/auth/login', {
    email: 'demo@adoptme.ua', password: 'wrongpassword',
  });
  assert(status === 401, `Очікувався 401, отримано ${status}`);
  assert(typeof data.error === 'string', 'Повідомлення про помилку відсутнє');
});

await run('TC-05', 'GET /auth/me без токена → HTTP 401', async () => {
  const { status } = await req('GET', '/auth/me', null, null);
  assert(status === 401, `Очікувався 401, отримано ${status}`);
});

console.log('\x1b[1mГрупа 2: Каталог та CRUD тварин\x1b[0m');
console.log('─'.repeat(55));

await run('TC-06', 'GET /animals → HTTP 200 + коректні типи даних', async () => {
  const { status, data } = await req('GET', '/animals');
  assert(status === 200, `Очікувався 200, отримано ${status}`);
  assert(Array.isArray(data), 'Відповідь має бути масивом');
  assert(data.length > 0, 'Масив тварин порожній');
  assert(Array.isArray(data[0].photos), 'photos має бути масивом');
  assert(typeof data[0].vaccinated === 'boolean', 'vaccinated має бути boolean');
});

await run('TC-07', 'POST /animals звичайним юзером → HTTP 403', async () => {
  const { status } = await req('POST', '/animals', {
    name: 'Спроба', species: 'cats', shelterId: 'shelter-1',
  }, userToken);
  assert(status === 403, `Очікувався 403, отримано ${status}`);
});

await run('TC-08', 'POST /animals адміном → HTTP 201', async () => {
  const { status, data } = await req('POST', '/animals', {
    name: 'Тестовий Кіт', species: 'cats', breed: 'Тестова',
    age: 2, ageUnit: 'years', gender: 'male', size: 'medium',
    shelterId: 'shelter-1', city: 'Київ', region: 'м. Київ',
    photos: ['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400'],
    vaccinated: true, sterilized: false, microchipped: false, status: 'available',
  }, adminToken);
  assert(status === 201, `Очікувався 201, отримано ${status}`);
  assert(typeof data.id === 'string', 'ID відсутній у відповіді');
  createdAnimalId = data.id;
});

console.log('\x1b[1mГрупа 3: Улюблені та видалення\x1b[0m');
console.log('─'.repeat(55));

await run('TC-09', 'POST /favorites/:id → toggle add та remove', async () => {
  const { status: s1, data: d1 } = await req('POST', `/favorites/${createdAnimalId}`, null, userToken);
  assert(s1 === 200, `Очікувався 200, отримано ${s1}`);
  assert(d1.action === 'added', `Очікувалось added, отримано ${d1.action}`);

  const { data: favs } = await req('GET', '/favorites', null, userToken);
  assert(favs.includes(createdAnimalId), 'Тварина не з\'явилась в обраних');

  const { data: d2 } = await req('POST', `/favorites/${createdAnimalId}`, null, userToken);
  assert(d2.action === 'removed', `Очікувалось removed, отримано ${d2.action}`);
});

await run('TC-10', 'DELETE /animals/:id → 200, потім GET → 404', async () => {
  const { status: s1 } = await req('DELETE', `/animals/${createdAnimalId}`, null, adminToken);
  assert(s1 === 200, `Очікувався 200, отримано ${s1}`);
  const { status: s2 } = await req('GET', `/animals/${createdAnimalId}`);
  assert(s2 === 404, `Тварина має повертати 404 після видалення, отримано ${s2}`);
});

console.log('═'.repeat(55));
if (failed === 0) {
  console.log(`\x1b[32m\n  ✅  Всі ${passed + failed} тестів пройдено успішно\n\x1b[0m`);
} else {
  console.log(`\x1b[31m\n  ⚠️   ${passed} пройдено / ${failed} не пройдено\n\x1b[0m`);
  process.exit(1);
}