import React from 'react';

function Navbar({
  currentPage,
  setCurrentPage,
  theme,
  toggleTheme,
  mobileMenuOpen,
  setMobileMenuOpen
}) {
  return (
    <>
      {/* Navigation bar */}
      <nav id="mainNav" className="scrolled">
        <div className="nav-inner">
          <a href="/" className="nav-brand" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); }}>
            <div className="brand-icon">
              <span className="brand-abbr">の</span>
            </div>
            <div className="brand-txt">Novertz<em style={{ fontStyle: 'normal' }}>API</em></div>
          </a>
          <div className="nav-links" id="navLinks">
            <a 
              href="/" 
              className={currentPage === 'home' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); setCurrentPage('home'); }}
              data-jp="ホーム"
            >
              Home
            </a>
            <a 
              href="/docs" 
              className={currentPage === 'docs' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); setCurrentPage('docs'); }}
              data-jp="ドキュメント"
            >
              API Docs
            </a>
            <a 
              href="/status" 
              className={currentPage === 'status' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); setCurrentPage('status'); }}
              data-jp="ステータス"
            >
              Status
            </a>
          </div>
          <div className="nav-actions">
            <button className="theme-toggle" onClick={toggleTheme} id="themeBtn" aria-label="Toggle tema">
              <span className="ti-sun">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="4" />
                  <line x1="12" y1="20" x2="12" y2="22" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="2" y1="12" x2="4" y2="12" />
                  <line x1="20" y1="12" x2="22" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              </span>
              <span className="ti-moon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </span>
            </button>
            <button
              className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}
              id="hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`mob-menu ${mobileMenuOpen ? 'open' : ''}`} id="mobMenu">
        <a href="/" className={currentPage === 'home' ? 'm-active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setMobileMenuOpen(false); }}>Home — ホーム</a>
        <a href="/docs" className={currentPage === 'docs' ? 'm-active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('docs'); setMobileMenuOpen(false); }}>API Docs — ドキュメント</a>
        <a href="/status" className={currentPage === 'status' ? 'm-active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('status'); setMobileMenuOpen(false); }}>Status — ステータス</a>
      </div>
    </>
  );
}

export default Navbar;
