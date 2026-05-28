import { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
// Lazy-load heavy pages — only downloaded when user navigates to them
const DocsView = lazy(() => import('./components/DocsView'));
const StatusView = lazy(() => import('./components/StatusView'));

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('kapi-theme') || 'dark';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(() => {
    const path = window.location.pathname;
    if (path === '/status') return 'status';
    if (path === '/docs' || path === '/api') return 'docs';
    return localStorage.getItem('kapi-page') || 'home';
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showPage, setShowPage] = useState(currentPage);

  const [introActive, setIntroActive] = useState(true);
  const [introFade, setIntroFade] = useState(false);
  const [isFirstRender, setIsFirstRender] = useState(true);
  const [progress, setProgress] = useState(0);

  // Sync page state to URL history and localStorage
  useEffect(() => {
    localStorage.setItem('kapi-page', currentPage);
    const targetPath = currentPage === 'status' ? '/status' : currentPage === 'docs' ? '/docs' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, [currentPage]);

  // Handle exclusive premium intro loading screen on mount
  useEffect(() => {
    // Progress counter (0 to 100 in 1.8s)
    let start = 0;
    const end = 100;
    const duration = 1800;
    const stepTime = Math.abs(Math.floor(duration / end));

    const progressTimer = setInterval(() => {
      start += 1;
      setProgress(start);
      if (start === end) {
        clearInterval(progressTimer);
      }
    }, stepTime);

    const fadeTimeout = setTimeout(() => {
      setIntroFade(true);
    }, 2000);

    const activeTimeout = setTimeout(() => {
      setIntroActive(false);
    }, 2800);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(fadeTimeout);
      clearTimeout(activeTimeout);
    };
  }, []);

  // Trigger cinematic page transition on change
  useEffect(() => {
    if (isFirstRender) {
      setIsFirstRender(false);
      return;
    }

    setIsTransitioning(true);

    const pageTimeout = setTimeout(() => {
      setShowPage(currentPage);
    }, 600);

    const transitionTimeout = setTimeout(() => {
      setIsTransitioning(false);
    }, 1800);

    return () => {
      clearTimeout(pageTimeout);
      clearTimeout(transitionTimeout);
    };
  }, [currentPage]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/status') {
        setCurrentPage('status');
      } else if (path === '/docs' || path === '/api') {
        setCurrentPage('docs');
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);



  // Independent execution states for each endpoint
  const [endpoints, setEndpoints] = useState({
    'latest': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    },
    'hot': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    },
    'alqanime-detail': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      linkInput: 'https://alqanime.net/ookii-onnanoko-wa-suki-desu-ka/'
    },
    'schedule': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    },
    'manga': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      pageInput: 1
    },
    'manhwa': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      pageInput: 1
    },
    'manhua': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      pageInput: 1
    },
    'popular': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      pageInput: 1
    },
    'anime-search': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      queryInput: 'Tensei'
    },
    'detail': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      linkInput: 'https://komiku.org/manga/overlord-of-insects/'
    },
    'chapter': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      linkInput: 'https://komiku.org/kimi-wa-yotsuba-no-clover-chapter-80/'
    },
    'search': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      queryInput: 'Tensei Shitara Slime Datta Ken'
    },
    'webtoons-trending': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    },
    'webtoons-popular': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    },
    'webtoons-detail': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      linkInput: 'https://www.webtoons.com/id/romance/meet-my-ex-again-as-his-aunt/list?title_no=10184'
    },
    'webtoons-reading': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      linkInput: 'https://www.webtoons.com/id/romance/meet-my-ex-again-as-his-aunt/episode-1/viewer?title_no=10184&episode_no=1'
    },
    'webtoons-schedule': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      previewDay: 'monday'
    },
    'webtoons-search': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js',
      queryInput: 'jeda'
    },
    'webtoons-completed': {
      open: false,
      loading: false,
      status: null,
      result: null,
      time: null,
      activeResTab: 'json',
      activeCodeTab: 'js'
    }
  });

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('kapi-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleExecute = async (endpointId) => {
    setEndpoints(prev => ({
      ...prev,
      [endpointId]: {
        ...prev[endpointId],
        loading: true,
        status: null,
        result: null,
        time: null
      }
    }));
    const startTime = Date.now();

    try {
      let fetchUrl = `/api/v1/alqanime/${endpointId}`;
      if (endpointId === 'manga') fetchUrl = `/api/v1/komiku/manga`;
      if (endpointId === 'manhwa') fetchUrl = `/api/v1/komiku/manhwa`;
      if (endpointId === 'manhua') fetchUrl = `/api/v1/komiku/manhua`;
      if (endpointId === 'webtoons-trending') fetchUrl = `/api/v1/webtoons/trending`;
      if (endpointId === 'webtoons-popular') fetchUrl = `/api/v1/webtoons/popular`;
      // For webtoons detail, append the link query parameter
      if (endpointId === 'webtoons-detail') {
        const linkParam = endpoints['webtoons-detail'].linkInput || '';
        fetchUrl = `/api/v1/webtoons/detail?link=${encodeURIComponent(linkParam)}`;
      }
      // For webtoons reading (viewer), append the link query parameter
      if (endpointId === 'webtoons-reading') {
        const linkParam = endpoints['webtoons-reading'].linkInput || '';
        fetchUrl = `/api/v1/webtoons/reading?link=${encodeURIComponent(linkParam)}`;
      }
      // For webtoons schedule
      if (endpointId === 'webtoons-schedule') fetchUrl = `/api/v1/webtoons/schedule`;
      // For webtoons search
      if (endpointId === 'webtoons-search') {
        const queryParam = endpoints['webtoons-search'].queryInput || '';
        fetchUrl = `/api/v1/webtoons/search?q=${encodeURIComponent(queryParam)}`;
      }
      // For webtoons completed
      if (endpointId === 'webtoons-completed') {
        fetchUrl = `/api/v1/webtoons/completed`;
      }

      // For alqanime detail, append the link query parameter
      if (endpointId === 'alqanime-detail') {
        const linkParam = endpoints['alqanime-detail'].linkInput || '';
        fetchUrl = `/api/v1/alqanime/detail?link=${encodeURIComponent(linkParam)}`;
      }
      // For komiku detail, append the link query parameter
      if (endpointId === 'detail') {
        const linkParam = endpoints['detail'].linkInput || '';
        fetchUrl = `/api/v1/komiku/detail?link=${encodeURIComponent(linkParam)}`;
      }
      // For komiku chapter, append the link query parameter
      if (endpointId === 'chapter') {
        const linkParam = endpoints['chapter'].linkInput || '';
        fetchUrl = `/api/v1/komiku/chapter?link=${encodeURIComponent(linkParam)}`;
      }
      // For komiku search, append the query parameter
      if (endpointId === 'search') {
        const queryParam = endpoints['search'].queryInput || '';
        fetchUrl = `/api/v1/komiku/search?q=${encodeURIComponent(queryParam)}`;
      }
      // For popular, append the page query parameter if provided
      if (endpointId === 'popular') {
        const pageParam = endpoints['popular'].pageInput || 1;
        fetchUrl = `/api/v1/alqanime/popular?page=${pageParam}`;
      }
      // For alqanime search, append the query parameter
      if (endpointId === 'anime-search') {
        const queryParam = endpoints['anime-search'].queryInput || '';
        fetchUrl = `/api/v1/alqanime/search?q=${encodeURIComponent(queryParam)}`;
      }
      const res = await fetch(fetchUrl);
      const duration = Date.now() - startTime;
      const data = await res.json();

      setEndpoints(prev => ({
        ...prev,
        [endpointId]: {
          ...prev[endpointId],
          loading: false,
          status: res.status,
          result: data,
          time: duration
        }
      }));
    } catch (err) {
      setEndpoints(prev => ({
        ...prev,
        [endpointId]: {
          ...prev[endpointId],
          loading: false,
          status: 500,
          result: { status: 'error', message: 'Gagal terhubung ke API' },
          time: Date.now() - startTime
        }
      }));
    }
  };

  const anyLoading =
    endpoints['latest'].loading ||
    endpoints['hot'].loading ||
    endpoints['alqanime-detail'].loading ||
    endpoints['schedule'].loading ||
    endpoints['popular'].loading ||
    endpoints['anime-search'].loading ||
    endpoints['manga'].loading ||
    endpoints['manhwa'].loading ||
    endpoints['manhua'].loading ||
    endpoints['detail'].loading ||
    endpoints['chapter'].loading ||
    endpoints['search'].loading ||
    endpoints['webtoons-trending'].loading ||
    endpoints['webtoons-popular'].loading ||
    endpoints['webtoons-detail'].loading ||
    endpoints['webtoons-reading'].loading ||
    endpoints['webtoons-schedule'].loading ||
    endpoints['webtoons-search'].loading ||
    endpoints['webtoons-completed'].loading;

  // Smooth scroll handler
  const scrollToEndpoint = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      const idMap = {
        'alqanime-latest': 'latest',
        'alqanime-hot': 'hot',
        'alqanime-detail': 'alqanime-detail',
        'alqanime-schedule': 'schedule',
        'alqanime-popular': 'popular',
        'alqanime-search': 'anime-search',
        'komiku-manga': 'manga',
        'komiku-manhwa': 'manhwa',
        'komiku-manhua': 'manhua',
        'komiku-detail': 'detail',
        'komiku-chapter': 'chapter',
        'komiku-search': 'search',
        'webtoons-trending': 'webtoons-trending',
        'webtoons-popular': 'webtoons-popular',
        'webtoons-detail': 'webtoons-detail',
        'webtoons-reading': 'webtoons-reading',
        'webtoons-schedule': 'webtoons-schedule',
        'webtoons-search': 'webtoons-search',
        'webtoons-completed': 'webtoons-completed'
      };
      const endpointId = idMap[id] || 'latest';
      setEndpoints(prev => {
        const nextState = { ...prev };
        Object.keys(nextState).forEach(key => {
          nextState[key] = {
            ...nextState[key],
            open: key === endpointId
          };
        });
        return nextState;
      });
    }
  };

  return (
    <div className="app-root">
      {/* Premium Japanese Ambient Background Particles */}
      <div className="bg-particles">
        {/* Sakura Petals falling */}
        <div className="petal"></div>
        <div className="petal"></div>
        <div className="petal"></div>
        <div className="petal"></div>
        <div className="petal"></div>
        <div className="petal"></div>
      </div>

      {/* Cinematic progress line */}
      <div
        id="kapi-progress"
        className={anyLoading ? 'active' : ''}
        style={{
          transform: anyLoading ? 'scaleX(0.7)' : 'scaleX(0)',
          transition: 'transform 1s ease',
          position: 'fixed',
          top: 0,
          left: 0,
          height: '3px',
          width: '100%',
          zIndex: 9999
        }}
      ></div>

      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        theme={theme}
        toggleTheme={toggleTheme}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <main style={{ minHeight: 'calc(100vh - 140px)' }}>
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 200px)', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid var(--border2)', borderTop: '3px solid var(--torii)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>読み込み中...</p>
          </div>
        }>
          {showPage === 'home' ? (
            <HomeView
              setCurrentPage={setCurrentPage}
              scrollToEndpoint={scrollToEndpoint}
            />
          ) : showPage === 'docs' ? (
            <DocsView
              endpoints={endpoints}
              setEndpoints={setEndpoints}
              handleExecute={handleExecute}
              scrollToEndpoint={scrollToEndpoint}
            />
          ) : (
            <StatusView
              theme={theme}
            />
          )}
        </Suspense>
      </main>

      <Footer />

      {/* Exclusive Premium Intro Loading Screen */}
      {introActive && (
        <div className={`intro-overlay ${introFade ? 'fade-out' : ''}`}>
          <div className={`intro-content ${introFade ? 'exit' : ''}`}>
            <div className="intro-flower-container">
              {/* Detailed 5-petal Sakura Flower SVG with Golden Outline Drawing */}
              <svg viewBox="0 0 100 100" className="sakura-flower-svg-intro" width="150" height="150">
                <g transform="translate(50,50)">
                  {/* Petals with gold outlines */}
                  <g transform="rotate(0)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad-intro)" stroke="var(--gold)" strokeWidth="1.5" className="gold-line" />
                  </g>
                  <g transform="rotate(72)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad-intro)" stroke="var(--gold)" strokeWidth="1.5" className="gold-line" />
                  </g>
                  <g transform="rotate(144)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad-intro)" stroke="var(--gold)" strokeWidth="1.5" className="gold-line" />
                  </g>
                  <g transform="rotate(216)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad-intro)" stroke="var(--gold)" strokeWidth="1.5" className="gold-line" />
                  </g>
                  <g transform="rotate(288)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad-intro)" stroke="var(--gold)" strokeWidth="1.5" className="gold-line" />
                  </g>
                  
                  {/* Pistils and stamens */}
                  <circle cx="0" cy="0" r="5" fill="var(--red-accent)" opacity="0.95" />
                  <circle cx="0" cy="0" r="2.5" fill="var(--gold)" />
                  
                  <path d="M0,0 L0,-14" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="0" cy="-14" r="1.8" fill="var(--gold)" />
                  
                  <path d="M0,0 L10,-10" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="10" cy="-10" r="1.8" fill="var(--gold)" />

                  <path d="M0,0 L13,5" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="13" cy="5" r="1.8" fill="var(--gold)" />

                  <path d="M0,0 L4,13" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="4" cy="13" r="1.8" fill="var(--gold)" />

                  <path d="M0,0 L-8,11" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="-8" cy="11" r="1.8" fill="var(--gold)" />

                  <path d="M0,0 L-13,-2" stroke="var(--red-accent)" strokeWidth="1.2" opacity="0.8" className="gold-line" />
                  <circle cx="-13" cy="-2" r="1.8" fill="var(--gold)" />
                </g>
                <defs>
                  <linearGradient id="sakura-petal-grad-intro" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="var(--sakura)" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="var(--sakura)" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="var(--red-accent)" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            
            <div className="intro-brand">
              <h1 className="intro-title">
                Novertz<span className="brand-accent">API</span>
                <span className="hanko-seal">の</span>
              </h1>
              <p className="intro-subtitle">和の美学とモダンテクノロジー di dalam keharmonisan</p>
              <div className="intro-progress-text">{String(progress).padStart(3, '0')}%</div>
            </div>
            
            <div className="intro-loader">
              <div className="loader-line"></div>
            </div>
          </div>
          
          {/* Gentle Sakura Leaves falling all over the screen */}
          <div className={`intro-leaves ${introFade ? 'exit' : ''}`}>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
            <div className="intro-leaf"></div>
          </div>
        </div>
      )}

      {/* Cinematic Page Transition Overlay */}
      {isTransitioning && (
        <div className="transition-overlay">
          <div className="transition-circle">
            <div className="sakura-flower-wrapper">
              {/* Detailed 5-petal Sakura Flower SVG */}
              <svg viewBox="0 0 100 100" className="sakura-flower-svg" width="120" height="120">
                <g transform="translate(50,50)">
                  <g transform="rotate(0)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad)" />
                  </g>
                  <g transform="rotate(72)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad)" />
                  </g>
                  <g transform="rotate(144)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad)" />
                  </g>
                  <g transform="rotate(216)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad)" />
                  </g>
                  <g transform="rotate(288)">
                    <path d="M0,0 C-12,-18 -15,-30 -8,-38 C-5,-41 -1,-40 0,-36 C1,-40 5,-41 8,-38 C15,-30 12,-18 0,0" fill="url(#sakura-petal-grad)" />
                  </g>
                  
                  {/* Pistils and stamens */}
                  <circle cx="0" cy="0" r="5" fill="var(--red-accent)" opacity="0.9" />
                  <circle cx="0" cy="0" r="2" fill="var(--gold)" />
                  
                  <path d="M0,0 L0,-12" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="0" cy="-12" r="1.5" fill="var(--gold)" />
                  
                  <path d="M0,0 L8,-9" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="8" cy="-9" r="1.5" fill="var(--gold)" />

                  <path d="M0,0 L11,4" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="11" cy="4" r="1.5" fill="var(--gold)" />

                  <path d="M0,0 L3,11" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="3" cy="11" r="1.5" fill="var(--gold)" />

                  <path d="M0,0 L-7,10" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="-7" cy="10" r="1.5" fill="var(--gold)" />

                  <path d="M0,0 L-11,-2" stroke="var(--red-accent)" strokeWidth="1" opacity="0.7" />
                  <circle cx="-11" cy="-2" r="1.5" fill="var(--gold)" />
                </g>
                <defs>
                  <linearGradient id="sakura-petal-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="var(--sakura)" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="var(--sakura)" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="var(--red-accent)" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
              </svg>
              
              {/* Swirling petals and magical sparks */}
              <div className="transition-particles">
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                <div className="swirl-petal"></div>
                
                <div className="spark"></div>
                <div className="spark"></div>
                <div className="spark"></div>
                <div className="spark"></div>
                <div className="spark"></div>
                <div className="spark"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
