import React, { useEffect } from 'react';

function HomeView({ setCurrentPage, scrollToEndpoint }) {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, {
      threshold: 0.1
    });

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach(el => observer.observe(el));

    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, []);

  return (
    <div className="container-lg" style={{ position: 'relative' }}>

      <div className="home-hero">
        <div className="hero-content fadeInUp">
          <div className="hero-badge">🏮 リアルタイム API</div>
          <h1 className="hero-title">
            Menghubungkan Aplikasi Anda dengan <span className="text-gradient">Data Publik</span> Real-Time.
          </h1>
          <p className="hero-desc">
            NovertzAPI menyediakan akses REST API, cepat, dan tanpa autentikasi untuk mengambil berbagai data web populer langsung dari sumbernya dengan kecepatan tingkat tinggi.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => setCurrentPage('docs')}>
              Mulai Integrasi 🚀
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => setCurrentPage('status')}>
              Pantau Status 📊
            </button>
          </div>
        </div>

        <div className="hero-visual fadeInUp delay-1">
          <div className="visual-card-wrapper">
            <div className="visual-card-header">
              <div className="window-dots">
                <span className="dot-red"></span>
                <span className="dot-yellow"></span>
                <span className="dot-green"></span>
              </div>
              <span className="window-title">GET /api/webtoons/trending</span>
            </div>
            <pre className="visual-code">
              <code>{`{
  "status": "success",
  "credit": "NovertzAPI",
  "total_items": 25,
  "data": [
    {
      "rank": 1,
      "title": "Designated Bully",
      "link": "https://www.webtoons.com/id/action/designated-bully/list?title_no=4710",
      "title_no": "4710",
      "genre": "Aksi",
      "genre_code": "ACTION",
      "likes": "3,7JT",
      "image": "https://webtoon-phinf.pstatic.net/...",
      "badge": "",
      "trend_change": "0"
    }
  ]
}`}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Feature section */}
      <div className="home-features scroll-reveal">
        <div className="section-header">
          <h2 className="section-title">Kenapa Memilih Kami? / 特徴</h2>
          <p className="section-subtitle">Didukung oleh arsitektur handal untuk kebutuhan pengikisan data tercepat tanpa hambatan.</p>
        </div>
        <div className="features-grid">
          <div className="feat-card">
            <div className="feat-icon">⚡</div>
            <h3 className="feat-title">Kecepatan Real-time</h3>
            <p className="feat-desc">Setiap request melakukan scraping secara langsung (real-time) dengan latensi minimal dalam milidetik.</p>
          </div>
          <div className="feat-card">
            <div className="feat-icon">🔓</div>
            <h3 className="feat-title">100% Gratis & Terbuka</h3>
            <p className="feat-desc">Tidak memerlukan API Key, pendaftaran akun, atau otorisasi token. Gunakan langsung di aplikasi Anda.</p>
          </div>
          <div className="feat-card">
            <div className="feat-icon">⛩️</div>
            <h3 className="feat-title">Desain Kuat & Bersih</h3>
            <p className="feat-desc">Visual layout modern dipadukan dengan struktur endpoints yang ringkas untuk integrasi tanpa kerumitan.</p>
          </div>
          <div className="feat-card">
            <div className="feat-icon">☁️</div>
            <h3 className="feat-title">Serverless Edge</h3>
            <p className="feat-desc">Backend yang terdistribusi dan berjalan di jaringan edge Vercel Serverless untuk keandalan maksimal.</p>
          </div>
        </div>
      </div>

      {/* 3-Step Integration Section */}
      <div className="home-endpoints-section scroll-reveal">
        <div className="section-header">
          <h2 className="section-title">Integrasi 3 Langkah / ３ステップ統合</h2>
          <p className="section-subtitle">Cara tercepat untuk menghubungkan berbagai data web populer ke dalam proyek web atau mobile Anda secara instan.</p>
        </div>
        <div className="steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>

          <div className="step-card" style={{ background: 'var(--card)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '30px 24px', position: 'relative', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', top: '12px', right: '18px', fontSize: '3.5rem', fontWeight: 900, color: 'var(--border2)', fontFamily: 'var(--font-jp)', lineHeight: 1, transition: 'color var(--ease)' }}>一</span>
            <div style={{ fontSize: '2.2rem', marginBottom: '20px' }}>🔍</div>
            <h3 style={{ fontFamily: 'var(--font-jp)', fontSize: '1.2rem', fontWeight: 800, marginBottom: '10px' }}>1. Pilih Rute API</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.65 }}>Pilih rute data yang tersedia di halaman dokumentasi sesuai dengan kebutuhan proyek Anda.</p>
          </div>

          <div className="step-card" style={{ background: 'var(--card)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '30px 24px', position: 'relative', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', top: '12px', right: '18px', fontSize: '3.5rem', fontWeight: 900, color: 'var(--border2)', fontFamily: 'var(--font-jp)', lineHeight: 1, transition: 'color var(--ease)' }}>二</span>
            <div style={{ fontSize: '2.2rem', marginBottom: '20px' }}>🚀</div>
            <h3 style={{ fontFamily: 'var(--font-jp)', fontSize: '1.2rem', fontWeight: 800, marginBottom: '10px' }}>2. Panggil Langsung</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.65 }}>Lakukan HTTP GET fetch request secara langsung dari aplikasi atau backend Anda tanpa perlu registrasi token maupun API key.</p>
          </div>

          <div className="step-card" style={{ background: 'var(--card)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '30px 24px', position: 'relative', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', top: '12px', right: '18px', fontSize: '3.5rem', fontWeight: 900, color: 'var(--border2)', fontFamily: 'var(--font-jp)', lineHeight: 1, transition: 'color var(--ease)' }}>三</span>
            <div style={{ fontSize: '2.2rem', marginBottom: '20px' }}>🎨</div>
            <h3 style={{ fontFamily: 'var(--font-jp)', fontSize: '1.2rem', fontWeight: 800, marginBottom: '10px' }}>3. Tampilkan Data</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.65 }}>Gunakan data JSON real-time berkecepatan tinggi dari Vercel serverless edge untuk merender antarmuka aplikasi Anda secara kilat.</p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default HomeView;
