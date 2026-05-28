import React from 'react';

function Footer() {
  return (
    <footer>
      <div className="container-lg">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="brand">Novertz<em>API</em></div>
            <p style={{ marginTop: '4px', fontStyle: 'italic', fontSize: '0.72rem' }}>無料のリアルタイム REST API — 和のスピード</p>
            <p style={{ marginTop: '12px' }}>Platform REST API gratis secara real-time untuk mengambil berbagai data web publik.</p>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Tautan WA & Donasi</div>
            <div className="footer-col-links">
              <a href="https://whatsapp.com/channel/0029VaGwJmiEquiV5Q2OeI2X" target="_blank" rel="noreferrer">📢 Channel WhatsApp</a>
              <a href="https://chat.whatsapp.com/FtbSaDdVF9c75zq35DOzsG" target="_blank" rel="noreferrer">💬 Grup WhatsApp</a>
              <a href="https://saweria.co/yahikopain" target="_blank" rel="noreferrer">☕ Donasi (Saweria)</a>
              <a href="https://forms.gle/N6L9ZJTDzs673G6SA" target="_blank" rel="noreferrer">⚠️ Request Endpoint & Fitur</a>
            </div>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Status Layanan</div>
            <div className="footer-status">
              <div className="dot dot-green"></div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>稼働中 (Normal)</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} NovertzAPI. Dibuat untuk dev gabut ngebet full fitur 🏮.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
