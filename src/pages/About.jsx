import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--color-primary-pale), #E8EAF6)', padding: '60px 0 50px', marginBottom: 60 }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 className="section-title" style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', marginBottom: 16 }}>
            Adopt Me — усиновлюй, а не купуй 🐾
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto 28px', lineHeight: 1.7 }}>
            Ми створили платформу, де кожен може легко знайти тварину з притулку і подарувати їй новий дім.
          </p>
          <Link to="/browse" className="btn btn-primary btn-lg">Знайти тварину →</Link>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 80 }}>
        {/* Mission */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center', marginBottom: 80 }}>
          <div>
            <h2 className="section-title">Наша місія</h2>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, marginBottom: 16 }}>
              Щороку в Україні тисячі тварин опиняються на вулиці або в притулках. Вони здорові, добрі і чекають на одну лише річ — люблячу родину.
            </p>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
              Adopt Me — це міст між притулками і людьми, які готові стати дбайливими господарями. Ми спрощуємо процес пошуку і усиновлення, щоб кожна тварина мала шанс на краще життя.
            </p>
          </div>
          <div style={{ background: 'var(--color-primary-pale)', borderRadius: 'var(--radius-lg)', padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: '5rem', marginBottom: 16 }}>🐾</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {[['1 240+', 'тварин у базі'], ['85+', 'притулків-партнерів'], ['3 400+', 'щасливих родин'], ['24', 'регіони України']].map(([n, l]) => (
                <div key={l} style={{ background: '#fff', borderRadius: 'var(--radius-md)', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary-dark)' }}>{n}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How it works — detailed */}
        <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 12 }}>Як працює усиновлення</h2>
        <p className="section-subtitle" style={{ textAlign: 'center' }}>Від пошуку до нового члена родини — всього кілька кроків</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 80 }}>
          {[
            { num: '01', icon: '🔍', title: 'Шукайте тварину', desc: 'Переглядайте каталог, фільтруйте за видом, містом, розміром, віком і станом здоров\'я. Зберігайте улюблені картки, щоб повернутися пізніше.' },
            { num: '02', icon: '👤', title: 'Зареєструйтесь', desc: 'Створіть безкоштовний акаунт — це займає менше хвилини. Акаунт дозволяє зберігати обраних тварин і подавати заявки на усиновлення.' },
            { num: '03', icon: '📋', title: 'Подайте заявку', desc: 'На сторінці тварини натисніть "Хочу усиновити". Заповніть коротку анкету і вкажіть зручний час для знайомства.' },
            { num: '04', icon: '🤝', title: 'Познайомтеся', desc: 'Притулок розгляне заявку і зв\'яжеться з вами. Приїдьте познайомитися з тваринкою особисто — це важливий крок.' },
            { num: '05', icon: '🏠', title: 'Забирайте додому!', desc: 'Після схвалення і підписання договору тварина переїжджає у свій новий дім. Вітаємо з новим членом родини! 🎉' },
          ].map(step => (
            <div key={step.num} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: 20, padding: '24px 28px', borderLeft: '4px solid var(--color-primary)' }}>
              <div style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>{step.num}</div>
              <div style={{ fontSize: '2rem', flexShrink: 0 }}>{step.icon}</div>
              <div>
                <h3 style={{ marginBottom: 6 }}>{step.title}</h3>
                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7, fontSize: '0.92rem' }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="card" style={{ padding: '48px', textAlign: 'center', background: 'linear-gradient(135deg, var(--color-primary-pale), #E8EAF6)', borderTop: '3px solid var(--color-primary)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>💜</div>
          <h2 className="section-title">Готові знайти свого улюбленця?</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 28 }}>Тисячі тварин чекають саме на вас</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/browse" className="btn btn-primary btn-lg">Переглянути каталог</Link>
            <Link to="/register" className="btn btn-secondary btn-lg">Зареєструватися</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
