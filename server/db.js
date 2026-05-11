import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'adoptme-database.sqlite');

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// ─── Schema ──────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT UNIQUE NOT NULL,
    password    TEXT NOT NULL,
    phone       TEXT DEFAULT '',
    city        TEXT DEFAULT '',
    region      TEXT DEFAULT '',
    role        TEXT DEFAULT 'user',
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS shelters (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    description   TEXT DEFAULT '',
    city          TEXT DEFAULT '',
    region        TEXT DEFAULT '',
    address       TEXT DEFAULT '',
    phone         TEXT DEFAULT '',
    email         TEXT DEFAULT '',
    website       TEXT DEFAULT '',
    logo          TEXT DEFAULT '🐾',
    verified      INTEGER DEFAULT 0,
    animals_count INTEGER DEFAULT 0,
    adopted_total INTEGER DEFAULT 0,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS animals (
    id            TEXT PRIMARY KEY,
    shelter_id    TEXT NOT NULL,
    name          TEXT NOT NULL,
    species       TEXT NOT NULL,
    breed         TEXT DEFAULT '',
    age           INTEGER DEFAULT 1,
    age_unit      TEXT DEFAULT 'years',
    gender        TEXT DEFAULT 'male',
    size          TEXT DEFAULT 'medium',
    color         TEXT DEFAULT '',
    description   TEXT DEFAULT '',
    health        TEXT DEFAULT '',
    vaccinated    INTEGER DEFAULT 0,
    sterilized    INTEGER DEFAULT 0,
    microchipped  INTEGER DEFAULT 0,
    status        TEXT DEFAULT 'available',
    special_needs TEXT,
    photos        TEXT DEFAULT '[]',
    city          TEXT DEFAULT '',
    region        TEXT DEFAULT '',
    created_at    TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (shelter_id) REFERENCES shelters(id)
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL,
    animal_id   TEXT NOT NULL,
    created_at  TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, animal_id),
    FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
    FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS adoption_requests (
    id           TEXT PRIMARY KEY,
    user_id      TEXT NOT NULL,
    animal_id    TEXT NOT NULL,
    shelter_id   TEXT NOT NULL,
    message      TEXT DEFAULT '',
    contact_date TEXT DEFAULT '',
    status       TEXT DEFAULT 'pending',
    created_at   TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (animal_id) REFERENCES animals(id)  ON DELETE CASCADE
  );
`);

// ─── Seed ─────────────────────────────────────────────────────────────────────
const seedIfEmpty = () => {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (userCount > 0) return; // already seeded

  // Users
  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password, phone, city, region, role)
    VALUES (@id, @name, @email, @password, @phone, @city, @region, @role)
  `);
  [
    { id: 'user-demo',  name: 'Демо Користувач',  email: 'demo@adoptme.ua',  password: bcrypt.hashSync('demo123', 10),  phone: '+380 50 123 45 67', city: 'Київ',  region: 'м. Київ',      role: 'user'  },
    { id: 'user-admin', name: 'Адміністратор',     email: 'admin@adoptme.ua', password: bcrypt.hashSync('admin123', 10), phone: '+380 44 000 00 01', city: 'Київ',  region: 'м. Київ',      role: 'admin' },
    { id: 'user-olena', name: 'Олена Іваненко',    email: 'olena@example.ua', password: bcrypt.hashSync('olena123', 10), phone: '+380 67 234 56 78', city: 'Львів', region: 'Львівська',    role: 'user'  },
    { id: 'user-mykola',name: 'Микола Петренко',   email: 'mykola@example.ua',password: bcrypt.hashSync('mykola123',10), phone: '+380 93 345 67 89', city: 'Одеса', region: 'Одеська',     role: 'user'  },
  ].forEach(u => insertUser.run(u));

  // Shelters
  const insertShelter = db.prepare(`
    INSERT INTO shelters (id, name, description, city, region, address, phone, email, website, logo, verified, animals_count, adopted_total)
    VALUES (@id, @name, @description, @city, @region, @address, @phone, @email, @website, @logo, @verified, @animals_count, @adopted_total)
  `);
  [
    { id: 'shelter-1', name: 'Притулок "Добрі Лапки"',        description: 'Ми — команда волонтерів, яка рятує безпритульних тварин і знаходить для них нові домівки. Заснований у 2015 році, за цей час врятував понад 3000 тварин.',                               city: 'Київ',  region: 'м. Київ',        address: 'вул. Солом\'янська, 15', phone: '+380 44 123 45 67', email: 'info@dobrilappy.ua',     website: 'https://dobrilappy.ua', logo: '🐾', verified: 1, animals_count: 48, adopted_total: 1240 },
    { id: 'shelter-2', name: 'Притулок "Хвостата Родина"',     description: 'Хвостата Родина — притулок у Львові, що спеціалізується на порятунку котів та собак. Щодня рятуємо тварин з вулиць, лікуємо та готуємо до усиновлення.',                           city: 'Львів', region: 'Львівська',      address: 'вул. Шевченка, 42',     phone: '+380 32 987 65 43', email: 'contact@khvostata.lviv.ua', website: '', logo: '🐶', verified: 1, animals_count: 35, adopted_total: 890  },
    { id: 'shelter-3', name: 'ГО "Тварини Одеси"',             description: 'Громадська організація захисту тварин в Одесі. Займаємося стерилізацією, лікуванням та пошуком господарів для безпритульних тварин Причорномор\'я.',                              city: 'Одеса', region: 'Одеська',       address: 'вул. Дерибасівська, 7', phone: '+380 48 555 12 34', email: 'tvarynyodesy@gmail.com',    website: '', logo: '🐱', verified: 1, animals_count: 29, adopted_total: 650  },
    { id: 'shelter-4', name: 'Дніпровський притулок "Лапа до Лапи"', description: 'Маленький притулок з великим серцем. Рятуємо, лікуємо і любимо кожну тваринку. Допоможіть нам знайти господарів для наших підопічних!',                                  city: 'Дніпро',region: 'Дніпропетровська', address: 'вул. Гагаріна, 101',    phone: '+380 56 234 56 78', email: 'lapadolopy@ukr.net',         website: '', logo: '🐕', verified: 0, animals_count: 22, adopted_total: 410  },
  ].forEach(s => insertShelter.run(s));

  // Animals
  const insertAnimal = db.prepare(`
    INSERT INTO animals (id, shelter_id, name, species, breed, age, age_unit, gender, size, color,
      description, health, vaccinated, sterilized, microchipped, status, special_needs, photos, city, region, created_at)
    VALUES (@id, @shelter_id, @name, @species, @breed, @age, @age_unit, @gender, @size, @color,
      @description, @health, @vaccinated, @sterilized, @microchipped, @status, @special_needs, @photos, @city, @region, @created_at)
  `);

  const animals = [
    // ── КОТИ ────────────────────────────────────────────────────────────────
    {
      id:'animal-1', shelter_id:'shelter-1', name:'Персик', species:'cats',
      breed:'Британська короткошерста', age:2, age_unit:'years', gender:'male', size:'medium', color:'Рудий з білим',
      description:'Персик — дуже ласкавий і спокійний кіт. Любить лежати на руках і муркотіти. Добре ладить з дітьми та іншими котами. Ідеально підійде для тихої домашньої атмосфери.',
      health:'Здоровий', vaccinated:1, sterilized:1, microchipped:1, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1702701752458-19366f87fad8?q=80&w=816&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1759789333114-e913629903a0?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Київ', region:'м. Київ', created_at:'2024-01-15',
    },
    {
      id:'animal-3', shelter_id:'shelter-2', name:'Сніжинка', species:'cats',
      breed:'Метис', age:8, age_unit:'months', gender:'female', size:'small', color:'Біла',
      description:'Сніжинка — маленька, граційна і дуже допитлива кішечка. Вона ще дитя — любить бігати, стрибати і вивчати кожен куточок будинку. Дуже ніжна і любляча.',
      health:'Здорова', vaccinated:1, sterilized:0, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1652362759797-bc0d168a8cb8?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1561389881-dac6bb97f175?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Львів', region:'Львівська', created_at:'2024-02-01',
    },
    {
      id:'animal-6', shelter_id:'shelter-3', name:'Луна', species:'cats',
      breed:'Мейн-кун', age:4, age_unit:'years', gender:'female', size:'large', color:'Сіро-смугаста',
      description:'Луна — величезна красуня породи мейн-кун з м\'яким характером. Дуже розумна, навчається командам як собака. Добре ладить з іншими котами.',
      health:'Здорова', vaccinated:1, sterilized:1, microchipped:1, status:'reserved', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1675450062716-1d9d1bbebafb?q=80&w=729&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1699397237798-5da43e3212a6?q=80&w=524&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Одеса', region:'Одеська', created_at:'2024-01-05',
    },
    {
      id:'animal-8', shelter_id:'shelter-1', name:'Попелюшка', species:'cats',
      breed:'Метис', age:6, age_unit:'years', gender:'female', size:'medium', color:'Сіра',
      description:'Попелюшка — доросла, мудра і дуже тиха кішечка. Вона пережила важкий час на вулиці, але зараз повністю одужала. Шукає спокійний дім без дітей та інших тварин.',
      health:'Здорова', vaccinated:1, sterilized:1, microchipped:0, status:'available',
      special_needs:'Потребує спокійного середовища без гучних звуків',
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1601808881948-aa68248b1df7?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1602884935770-2305ab2f951f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1594401035615-be283a7c2bce?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Київ', region:'м. Київ', created_at:'2024-02-20',
    },
    {
      id:'animal-12', shelter_id:'shelter-1', name:'Мімі', species:'cats',
      breed:'Сіамська', age:1, age_unit:'years', gender:'female', size:'small', color:'Кремова з темними лапками',
      description:'Мімі — чарівна сіамська кішка з голубими очима. Дуже товариська і балакуча. Любить людей і завжди хоче бути в центрі уваги.',
      health:'Здорова', vaccinated:1, sterilized:1, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1763536132111-222cfdb10dfc?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1699384685576-449bba3b18d1?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1568309386325-ef86f13ac533?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Київ', region:'м. Київ', created_at:'2024-03-10',
    },
    // ── СОБАКИ ──────────────────────────────────────────────────────────────
    {
      id:'animal-2', shelter_id:'shelter-1', name:'Байрон', species:'dogs',
      breed:'Лабрадор', age:3, age_unit:'years', gender:'male', size:'large', color:'Золотистий',
      description:'Байрон — активний, добрий і відданий пес. Обожнює прогулянки та ігри на свіжому повітрі. Добре виконує базові команди. Дуже дружній до дітей і незнайомців.',
      health:'Здоровий', vaccinated:1, sterilized:0, microchipped:1, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=662&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1591200687582-77abaf45de25?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Київ', region:'м. Київ', created_at:'2024-01-20',
    },
    {
      id:'animal-4', shelter_id:'shelter-2', name:'Рекс', species:'dogs',
      breed:'Метис вівчарки', age:5, age_unit:'years', gender:'male', size:'large', color:'Чорно-коричневий',
      description:'Рекс — серйозний і відданий охоронець. Добре навчений, знає багато команд. Потребує досвідченого господаря. Дуже вірний і любить своїх людей.',
      health:'Здоровий', vaccinated:1, sterilized:1, microchipped:1, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1625321483581-e4b662b8abf1?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1670059631410-cb400870041d?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Львів', region:'Львівська', created_at:'2024-01-28',
    },
    {
      id:'animal-7', shelter_id:'shelter-4', name:'Зефір', species:'dogs',
      breed:'Шпіц', age:2, age_unit:'years', gender:'male', size:'small', color:'Білий',
      description:'Зефір — пухнастий і веселий шпіц з чудовим характером. Дуже грайливий і любить увагу. Ідеально підійде для маленьких квартир. Вже привчений до гігієнічних процедур.',
      health:'Здоровий', vaccinated:1, sterilized:0, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://plus.unsplash.com/premium_photo-1717857017912-d152be92fa2e?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://plus.unsplash.com/premium_photo-1717857017551-e58d39a3beec?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Дніпро', region:'Дніпропетровська', created_at:'2024-02-15',
    },
    {
      id:'animal-11', shelter_id:'shelter-4', name:'Буян', species:'dogs',
      breed:'Безпородний', age:7, age_unit:'years', gender:'male', size:'medium', color:'Коричневий',
      description:'Буян — дорослий пес з золотим серцем. Незважаючи на вік, дуже активний і любить прогулянки. Відданий і ніжний, вже навчений усім основним командам.',
      health:'Здоровий', vaccinated:1, sterilized:1, microchipped:1, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://plus.unsplash.com/premium_photo-1681882793555-668b95faf3d6?q=80&w=1159&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=800&q=80https://plus.unsplash.com/premium_photo-1681882818664-f2a38235b6be?q=80&w=1136&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Дніпро', region:'Дніпропетровська', created_at:'2024-03-05',
    },
    // ── КРОЛИКИ ─────────────────────────────────────────────────────────────
    {
      id:'animal-5', shelter_id:'shelter-3', name:'Пончик', species:'rabbits',
      breed:'Декоративний кролик', age:1, age_unit:'years', gender:'male', size:'small', color:'Рудий',
      description:'Пончик — чудовий декоративний кролик. Дуже активний і допитливий. Любить, коли його гладять, і швидко звикає до нових людей. Ідеально підійде як перший улюбленець.',
      health:'Здоровий', vaccinated:0, sterilized:0, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1535241749838-299277b6305f?q=80&w=746&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      'https://images.unsplash.com/photo-1538640206218-edd12e7624fc?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Одеса', region:'Одеська', created_at:'2024-02-10',
    },
    // ── ПТАХИ ───────────────────────────────────────────────────────────────
    {
      id:'animal-9', shelter_id:'shelter-2', name:'Чіко', species:'birds',
      breed:'Хвилястий папуга', age:3, age_unit:'years', gender:'male', size:'small', color:'Зелено-жовтий',
      description:'Чіко — розумний і балакучий папуга. Вміє повторювати слова і дуже любить спілкування. Підійде активній родині, де хтось завжди вдома.',
      health:'Здоровий', vaccinated:0, sterilized:0, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800&q=80',
      'https://plus.unsplash.com/premium_photo-1764519699932-7d317478681e?q=80&w=1165&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Львів', region:'Львівська', created_at:'2024-02-25',
    },
    // ── ГРИЗУНИ ─────────────────────────────────────────────────────────────
    {
      id:'animal-10', shelter_id:'shelter-3', name:'Хом\'як Чак', species:'rodents',
      breed:'Джунгарський хом\'як', age:6, age_unit:'months', gender:'male', size:'small', color:'Сірий',
      description:'Чак — активний і допитливий хом\'як, який обожнює бігати у колесі та досліджувати свій простір. Ідеальний перший улюбленець для дитини.',
      health:'Здоровий', vaccinated:0, sterilized:0, microchipped:0, status:'available', special_needs:null,
      photos: JSON.stringify([
       'https://images.unsplash.com/photo-1577099595920-bf19294bc408?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      ]),
      city:'Одеса', region:'Одеська', created_at:'2024-03-01',
    },
  ];
  animals.forEach(a => insertAnimal.run(a));

  console.log('✅ Database seeded');
};

seedIfEmpty();

export default db;
