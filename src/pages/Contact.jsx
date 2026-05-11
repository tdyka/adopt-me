import { useState } from 'react';
import './Contact.css';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Введіть ваше ім'я";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Введіть коректний email';
    if (!form.subject.trim()) e.subject = 'Вкажіть тему';
    if (!form.message.trim() || form.message.length < 10) e.message = 'Повідомлення має бути не менше 10 символів';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSent(true);
  };

  const handleChange = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  return (
    <div className="contact-page">
      <div className="contact-hero">
        <h1>Зв'яжіться з нами</h1>
        <p>Маєте запитання? Ми завжди раді допомогти!</p>
      </div>

      <div className="contact-container">
        <div className="contact-info">
          <h2>Наші контакти</h2>

          <div className="info-card">
            <div className="info-icon">📧</div>
            <div>
              <h3>Email</h3>
              <p>hello@adoptme.ua</p>
              <p>support@adoptme.ua</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">📞</div>
            <div>
              <h3>Телефон</h3>
              <p>+380 44 123 45 67</p>
              <p>Пн–Пт: 9:00–18:00</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">📍</div>
            <div>
              <h3>Адреса</h3>
              <p>вул. Степана Руданського, 7</p>
              <p>Київ, 04115</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">🌐</div>
            <div>
              <h3>Соціальні мережі</h3>
              <div className="social-links">
                <a href="#" className="social-link">Instagram</a>
                <a href="#" className="social-link">Facebook</a>
                <a href="#" className="social-link">Telegram</a>
              </div>
            </div>
          </div>

          <div className="faq-block">
            <h3>Часті запитання</h3>
            <details>
              <summary>Як подати заявку на усиновлення?</summary>
              <p>Знайдіть тварину на сторінці пошуку, відкрийте її профіль і натисніть "Хочу усиновити". Заповніть форму — притулок зв'яжеться з вами протягом 2–3 робочих днів.</p>
            </details>
            <details>
              <summary>Як зареєструвати притулок?</summary>
              <p>Під час реєстрації оберіть опцію "Зареєструватись як притулок" і заповніть додаткові поля. Після верифікації ви зможете додавати тварин.</p>
            </details>
            <details>
              <summary>Чи є плата за усиновлення?</summary>
              <p>Використання платформи безкоштовне. Окремі притулки можуть стягувати символічний внесок — уточнюйте безпосередньо у них.</p>
            </details>
          </div>
        </div>

        <div className="contact-form-wrap">
          {sent ? (
            <div className="success-message">
              <div className="success-icon">🐾</div>
              <h2>Повідомлення надіслано!</h2>
              <p>Дякуємо за звернення. Ми відповімо протягом 1–2 робочих днів на вашу електронну адресу.</p>
              <button className="btn-primary" onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                Надіслати ще одне
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <h2>Написати нам</h2>

              <div className="form-group">
                <label>Ваше ім'я *</label>
                <input
                  type="text"
                  placeholder="Введіть ваше ім'я"
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-msg">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Тема *</label>
                <select
                  value={form.subject}
                  onChange={e => handleChange('subject', e.target.value)}
                  className={errors.subject ? 'error' : ''}
                >
                  <option value="">Оберіть тему</option>
                  <option value="adoption">Питання щодо усиновлення</option>
                  <option value="shelter">Реєстрація притулку</option>
                  <option value="technical">Технічна підтримка</option>
                  <option value="report">Повідомити про проблему</option>
                  <option value="other">Інше</option>
                </select>
                {errors.subject && <span className="error-msg">{errors.subject}</span>}
              </div>

              <div className="form-group">
                <label>Повідомлення *</label>
                <textarea
                  rows={6}
                  placeholder="Опишіть ваше питання..."
                  value={form.message}
                  onChange={e => handleChange('message', e.target.value)}
                  className={errors.message ? 'error' : ''}
                />
                {errors.message && <span className="error-msg">{errors.message}</span>}
              </div>

              <button type="submit" className="btn-submit">
                Надіслати повідомлення 🐾
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
