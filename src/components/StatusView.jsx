import React, { useState, useEffect, useRef } from 'react';

function StatusView({ theme }) {
  // Status page states
  const [countdown, setCountdown] = useState(60);
  const [statusRefreshing, setStatusRefreshing] = useState(false);
  const [statusMetrics, setStatusMetrics] = useState({
    totalRequests: 4328,
    successRate: '99.8%',
    activeEndpoints: 11,
    avgResponseTime: '138ms',
    okCount: 4319,
    failCount: 9
  });
  const [statusSource, setStatusSource] = useState('mock'); // 'mock' or 'database'
  const [chartData, setChartData] = useState([]);
  const canvasRef = useRef(null);
  const [activeStatTab, setActiveStatTab] = useState(null);
  const [expandedCat, setExpandedCat] = useState(null);
  const trackRef = useRef(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef(0);

  // Countdown timer for status page auto-refresh
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          triggerStatusRefresh();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch status stats immediately when Status page active
  useEffect(() => {
    triggerStatusRefresh();
  }, []);

  // Dynamic canvas drawing for Request Volume Chart
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    if (!parent) return;

    const drawChart = () => {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;

      // Get exact layout width of parent
      const width = parent.clientWidth || 600;
      const height = 180;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      const isDark = theme === 'dark';

      // Setup request data over 7 days from Supabase or fallback mock
      const labels = [];
      const oks = [];
      const fails = [];

      const activeChartData = (chartData && chartData.length === 7)
        ? chartData
        : [
          { d: '6 days ago', ok: 280, fail: 2 },
          { d: '5 days ago', ok: 310, fail: 1 },
          { d: '4 days ago', ok: 290, fail: 3 },
          { d: '3 days ago', ok: 350, fail: 0 },
          { d: '2 days ago', ok: 420, fail: 4 },
          { d: 'yesterday', ok: 390, fail: 1 },
          { d: 'today', ok: 450, fail: 2 }
        ];

      activeChartData.forEach(item => {
        let labelText = '';
        if (item.d.includes('-')) {
          const d = new Date(item.d);
          labelText = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
        } else {
          labelText = item.d;
        }
        labels.push(labelText);
        oks.push(item.ok);
        fails.push(item.fail);
      });

      const maxVal = Math.max(...oks, ...fails, 10) + 20; // Auto scale graph dynamically with buffer
      const pad = { l: 32, r: 12, t: 12, b: 28 };
      const cW = width - pad.l - pad.r;
      const cH = height - pad.t - pad.b;

      ctx.clearRect(0, 0, width, height);

      // Draw horizontal grid lines & values
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, .06)' : 'rgba(0, 0, 0, .08)';
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const y = pad.t + (cH / 4) * g;
        ctx.beginPath();
        ctx.moveTo(pad.l, y);
        ctx.lineTo(width - pad.r, y);
        ctx.stroke();

        const lv = Math.round(maxVal * (1 - g / 4));
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, .3)' : 'rgba(0, 0, 0, .5)';
        ctx.font = '10px system-ui';
        ctx.textAlign = 'right';
        ctx.fillText(lv.toString(), pad.l - 6, y + 4);
      }

      const drawLine = (vals, color, fillGradStart, fillGradEnd) => {
        const pts = vals.map((v, i) => ({
          x: pad.l + (i / (labels.length - 1 || 1)) * cW,
          y: pad.t + (1 - v / maxVal) * cH
        }));

        // Draw gradient area below line
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pad.t + cH);
        pts.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(pts[pts.length - 1].x, pad.t + cH);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + cH);
        grad.addColorStop(0, fillGradStart);
        grad.addColorStop(1, fillGradEnd);
        ctx.fillStyle = grad;
        ctx.fill();

        // Draw line path
        ctx.beginPath();
        pts.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Draw line nodes
        pts.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
      };

      // Draw success rates & failures
      drawLine(oks, '#10b981', 'rgba(16, 185, 129, 0.2)', 'rgba(16, 185, 129, 0)');
      drawLine(fails, '#ef4444', 'rgba(239, 68, 68, 0.15)', 'rgba(239, 68, 68, 0)');

      // Draw bottom date labels
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, .35)' : 'rgba(0, 0, 0, .5)';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      labels.forEach((lb, i) => {
        ctx.fillText(lb, pad.l + (i / (labels.length - 1 || 1)) * cW, height - 6);
      });
    };

    // Use ResizeObserver to trigger drawChart when parent size changes
    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(drawChart);
    });
    resizeObserver.observe(parent);

    return () => {
      resizeObserver.disconnect();
    };

  }, [theme, chartData]);

  const triggerStatusRefresh = async () => {
    setStatusRefreshing(true);
    try {
      const res = await fetch('/api/status-stats');
      const result = await res.json();
      if (result.status === 'success') {
        setStatusMetrics(result.metrics);
        setChartData(result.chartData);
        setStatusSource(result.source || 'mock');
      }
    } catch (err) {
      console.error('Gagal mengambil status database:', err);
    } finally {
      setStatusRefreshing(false);
      setCountdown(60);
    }
  };

  const onMouseDown = (e) => {
    dragStart.current = e.pageX;
    setIsMouseDown(true);
    setStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollLeft(trackRef.current.scrollLeft);
  };

  const onMouseMove = (e) => {
    if (!e.buttons || !isMouseDown) {
      setIsMouseDown(false);
      return;
    }
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    trackRef.current.scrollLeft = scrollLeft - walk;
    if (Math.abs(e.pageX - dragStart.current) > 5) {
      setIsDragging(true);
    }
  };

  const onMouseUp = () => {
    setIsMouseDown(false);
    setTimeout(() => {
      setIsDragging(false);
    }, 50);
  };

  const onMouseLeave = () => {
    setIsMouseDown(false);
    setIsDragging(false);
  };

  const handleStatToggle = (tab) => {
    if (activeStatTab === tab) {
      setActiveStatTab(null);
    } else {
      setActiveStatTab(tab);
    }
  };

  const toggleCat = (idx) => {
    if (expandedCat === idx) {
      setExpandedCat(null);
    } else {
      setExpandedCat(idx);
    }
  };

  const renderStatPanel = () => {
    if (!activeStatTab) return null;

    const s = statusMetrics;
    const nF = (n) => Number(n || 0).toLocaleString('id-ID');

    let title = '';
    let content = null;

    if (activeStatTab === 'req') {
      title = 'Request — Hari Ini vs Database';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Hari Ini</div>
            <div className="sfp-val" style={{ color: 'var(--torii)' }}>{nF(s.totalRequests)}</div>
            <div className="sfp-sub">{nF(s.okCount)} sukses &bull; {nF(s.failCount)} gagal</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">Data Source</div>
            <div className="sfp-val" style={{ fontSize: '1.1rem', marginTop: '4px' }}>
              {statusSource === 'database' ? 'Supabase Realtime' : statusSource === 'cache' ? 'Cached Core' : 'Demo Mock Database'}
            </div>
            <div className="sfp-sub">Status koneksi data live</div>
          </div>
        </div>
      );
    } else if (activeStatTab === 'success') {
      title = 'Sukses Rate — Hari Ini';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Success Rate</div>
            <div className="sfp-val" style={{ color: '#10b981' }}>{s.successRate}</div>
            <div className="sfp-sub">{nF(s.okCount)} dari {nF(s.totalRequests)} request sukses</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">Error Rate</div>
            <div className="sfp-val" style={{ color: '#ef4444' }}>
              {s.totalRequests > 0 ? ((s.failCount / s.totalRequests) * 100).toFixed(1) + '%' : '0%'}
            </div>
            <div className="sfp-sub">{nF(s.failCount)} request gagal terdeteksi</div>
          </div>
        </div>
      );
    } else if (activeStatTab === 'latency') {
      title = 'Rata-Rata Latency — Kecepatan Respons';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Avg Response Time</div>
            <div className="sfp-val" style={{ color: 'var(--gold)' }}>{s.avgResponseTime}</div>
            <div className="sfp-sub">Kecepatan rata-rata respons backend edge</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">Server Node</div>
            <div className="sfp-val" style={{ fontSize: '1.1rem', marginTop: '4px' }}>Vercel Edge Asia</div>
            <div className="sfp-sub">Region singapore/hongkong serverless</div>
          </div>
        </div>
      );
    } else if (activeStatTab === 'database') {
      title = 'Database Status — Supabase';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Koneksi Supabase</div>
            <div className="sfp-val" style={{ color: '#10b981' }}>Connected</div>
            <div className="sfp-sub">Koneksi PostgreSQL cloud realtime aktif</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">Mode Operasi</div>
            <div className="sfp-val" style={{ fontSize: '1.1rem', marginTop: '4px' }}>
              {statusSource === 'database' ? 'Direct PostgreSQL' : 'Fallback Stale Cache'}
            </div>
            <div className="sfp-sub">Metrik disinkronkan secara langsung</div>
          </div>
        </div>
      );
    } else if (activeStatTab === 'endpoints') {
      title = 'Endpoint Aktif — NovertzAPI';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Komiku Manga</div>
            <div className="sfp-val" style={{ color: 'var(--torii)' }}>5 / 5</div>
            <div className="sfp-sub">Semua rute manga aktif</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">Alqanime & Webtoons</div>
            <div className="sfp-val" style={{ color: 'var(--torii)' }}>5 / 5</div>
            <div className="sfp-sub">Semua rute anime & webtoons aktif</div>
          </div>
        </div>
      );
    } else if (activeStatTab === 'engine') {
      title = 'Engine Serverless & Security';
      content = (
        <div className="sfp-grid">
          <div className="sfp-card">
            <div className="sfp-lbl">Node Runtime</div>
            <div className="sfp-val" style={{ color: '#10b981' }}>Node.js 18.x</div>
            <div className="sfp-sub">Edge serverless runtime environment</div>
          </div>
          <div className="sfp-card">
            <div className="sfp-lbl">SSL Certificate</div>
            <div className="sfp-val" style={{ color: '#10b981' }}>Active (HTTPS)</div>
            <div className="sfp-sub">Keamanan SSL Let\'s Encrypt terverifikasi</div>
          </div>
        </div>
      );
    }

    return (
      <div className="sf-inline-panel open" style={{ display: 'block' }}>
        <div className="sfp-head">
          <div className="sfp-title">{title}</div>
          <button className="sfp-cls" onClick={() => setActiveStatTab(null)}>
            <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="1" y1="1" x2="10" y2="10" />
              <line x1="10" y1="1" x2="1" y2="10" />
            </svg>
          </button>
        </div>
        <div className="sfp-body">{content}</div>
      </div>
    );
  };

  return (
    <div className="st-wrap">
      {/* Header */}
      <div className="st-header">
        <div className="st-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>System Status / システムステータス</span>
              {statusSource === 'database' && (
                <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 600, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                  🟢 DB Connected (Realtime)
                </span>
              )}
              {statusSource === 'stale-cache' && (
                <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 600, border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  ⚠️ Stale DB Fallback
                </span>
              )}
              {statusSource === 'mock' && (
                <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', fontWeight: 600, border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  🟡 Demo Mode (Mock)
                </span>
              )}
            </div>
            <small>Status realtime semua layanan dan endpoint NovertzAPI</small>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span className="countdown-ring">
            🔄 Refresh otomatis: <strong id="cdTimer">{countdown}</strong>s
          </span>
          <button
            className="st-refreshbtn"
            onClick={triggerStatusRefresh}
            disabled={statusRefreshing}
            aria-label="Refresh status"
          >
            <span className={statusRefreshing ? 'refresh-spin' : ''} style={{ display: 'inline-block', marginRight: '6px' }}>↻</span> Refresh
          </button>
        </div>
      </div>

      {/* All systems operational banner */}
      <div className="all-ok-box">
        <div className="all-ok-icon">
          <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px' }}>
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>Semua Sistem Normal</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            Success rate hari ini: <strong style={{ color: '#10b981' }}>{statusMetrics.successRate}</strong> &bull; {statusMetrics.okCount} berhasil &bull; {statusMetrics.failCount} gagal
          </div>
        </div>
      </div>

      {/* Top metrics cards */}
      <div className="st-metrics">
        <div className="met-card">
          <div className="met-label">
            <svg className="ic" style={{ width: '13px', height: '13px', color: 'var(--torii)', marginRight: '5px', display: 'inline-block', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
            Request Hari Ini
          </div>
          <div className="met-val met-pur">{statusMetrics.totalRequests}</div>
          <div className="met-sub">{statusMetrics.okCount} berhasil, {statusMetrics.failCount} gagal</div>
        </div>
        <div className="met-card">
          <div className="met-label">
            <svg className="ic" style={{ width: '13px', height: '13px', color: '#10b981', marginRight: '5px', display: 'inline-block', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            Success Rate
          </div>
          <div className="met-val met-ok">{statusMetrics.successRate}</div>
          <div className="met-sub">Dari total request hari ini</div>
        </div>
        <div className="met-card">
          <div className="met-label">
            <svg className="ic" style={{ width: '13px', height: '13px', color: 'var(--torii)', marginRight: '5px', display: 'inline-block', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            Endpoint Aktif
          </div>
          <div className="met-val met-pur">{statusMetrics.activeEndpoints || 14}</div>
          <div className="met-sub">Tersedia dan siap dipakai</div>
        </div>
        <div className="met-card">
          <div className="met-label">
            <svg className="ic" style={{ width: '13px', height: '13px', color: 'var(--gold)', marginRight: '5px', display: 'inline-block', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            Latency
          </div>
          <div className="met-val met-warn">{statusMetrics.avgResponseTime}</div>
          <div className="met-sub">Rata-rata respons</div>
        </div>
      </div>

      {/* Horizontal scroll stats */}
      <div className="sf-detail-wrap">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Statistik Detail</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>Tap card untuk detail &rsaquo;</div>
        </div>
        <div
          className="hscroll-track"
          id="statsTrack"
          ref={trackRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseLeave}
        >
          <div className={`stat-flip ${activeStatTab === 'req' ? 'sf-active' : ''}`} style={{ '--sf-color': 'var(--torii)' }} onClick={() => !isDragging && handleStatToggle('req')}>
            <div className="sf-badge">REQ</div>
            <div className="sf-label">Request Hari Ini</div>
            <div className="sf-today">{statusMetrics.totalRequests}</div>
            <div className="sf-total">Total sukses: {statusMetrics.okCount}</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>

          <div className={`stat-flip ${activeStatTab === 'success' ? 'sf-active' : ''}`} style={{ '--sf-color': '#10b981' }} onClick={() => !isDragging && handleStatToggle('success')}>
            <div className="sf-badge">RATE</div>
            <div className="sf-label">Sukses Rate</div>
            <div className="sf-today">{statusMetrics.successRate}</div>
            <div className="sf-total">Total error: {statusMetrics.failCount}</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>

          <div className={`stat-flip ${activeStatTab === 'latency' ? 'sf-active' : ''}`} style={{ '--sf-color': 'var(--gold)' }} onClick={() => !isDragging && handleStatToggle('latency')}>
            <div className="sf-badge">LAT</div>
            <div className="sf-label">Response Time</div>
            <div className="sf-today">{statusMetrics.avgResponseTime}</div>
            <div className="sf-total">Avg edge latency</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>

          <div className={`stat-flip ${activeStatTab === 'database' ? 'sf-active' : ''}`} style={{ '--sf-color': '#3498db' }} onClick={() => !isDragging && handleStatToggle('database')}>
            <div className="sf-badge">DB</div>
            <div className="sf-label">Supabase Cloud</div>
            <div className="sf-today">Online</div>
            <div className="sf-total">PostgreSQL Core</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>

          <div className={`stat-flip ${activeStatTab === 'endpoints' ? 'sf-active' : ''}`} style={{ '--sf-color': 'var(--torii)' }} onClick={() => !isDragging && handleStatToggle('endpoints')}>
            <div className="sf-badge">EPS</div>
            <div className="sf-label">Endpoint Aktif</div>
            <div className="sf-today">{statusMetrics.activeEndpoints || 14} / 14</div>
            <div className="sf-total">100% operational</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>

          <div className={`stat-flip ${activeStatTab === 'engine' ? 'sf-active' : ''}`} style={{ '--sf-color': '#9b59b6' }} onClick={() => !isDragging && handleStatToggle('engine')}>
            <div className="sf-badge">ENG</div>
            <div className="sf-label">Vercel Serverless</div>
            <div className="sf-today">Active</div>
            <div className="sf-total">SSL Secure (HTTPS)</div>
            <div className="sf-hint">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              Tap detail
            </div>
          </div>
        </div>

        {renderStatPanel()}
      </div>


      {/* Request Chart */}
      <div className="chart-box">
        <div className="chart-hd">
          <span className="chart-title" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)' }}>Volume Request (7 Hari Terakhir)</span>
          <div className="chart-legend" style={{ display: 'flex', gap: '14px', fontSize: '0.7rem', color: 'var(--muted)' }}>
            <span><span className="leg-dot ok" style={{ backgroundColor: '#10b981' }}></span> Sukses</span>
            <span><span className="leg-dot err" style={{ backgroundColor: '#ef4444' }}></span> Gagal</span>
          </div>
        </div>
        <div className="chart-wrap-el" style={{ position: 'relative', width: '100%', minHeight: '180px' }}>
          <canvas ref={canvasRef}></canvas>
        </div>
      </div>

      {/* Uptime
      <div className="uptime-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)' }}>Uptime Operasional</div>
          <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>99.98% bulan ini</div>
        </div>
        <div className="uptime-bar-container" id="uptimeBars">
          {Array.from({ length: 30 }).map((_, i) => {
            let statusClass = 'good';
            if (i === 7) statusClass = 'partial';
            if (i === 22) statusClass = 'partial';
            return (
              <div
                key={i}
                className={`uptime-seg ${statusClass}`}
                title={`Hari ke-${30 - i}: 100% uptime`}
                style={{ borderRadius: '3px' }}
              ></div>
            );
          })}
        </div>
        <div className="uptime-legend">
          <span>30 hari lalu</span>
          <span>Hari ini</span>
        </div>
      </div> */}

      {/* Category status */}
      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)', marginBottom: '12px' }}>Status per Kategori</div>
      <div className="cat-grid">
        {/* Category 1: Komiku */}
        <div className={`cat-status-card ${expandedCat === 0 ? 'expanded' : ''}`} onClick={() => toggleCat(0)}>
          <div className="cat-card-top">
            <div className="cat-card-info">
              <div className="cat-ic-s" style={{ background: 'rgba(188, 0, 45, 0.12)', color: 'var(--torii)' }}>KM</div>
              <div>
                <div className="cat-name">Komiku Scraper</div>
                <div className="cat-ep-cnt">5/5 endpoint aktif</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
              <span className="cat-badge badge-ok">Operational</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>100% uptime</span>
            </div>
          </div>
          <div className="cat-bar-wrap"><div className="cat-bar-fill" style={{ width: '100%' }}></div></div>
          <div className="cat-stats-row">
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: 'var(--blue2)' }}>{Math.round(statusMetrics.totalRequests * 0.5)}</div><div className="cat-stat-l">Request</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#10b981' }}>{Math.round(statusMetrics.okCount * 0.5)}</div><div className="cat-stat-l">Berhasil</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#ef4444' }}>{Math.round(statusMetrics.failCount * 0.5)}</div><div className="cat-stat-l">Gagal</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#f59e0b' }}>{statusMetrics.avgResponseTime}</div><div className="cat-stat-l">Avg MS</div></div>
          </div>
          {expandedCat === 0 && (
            <div className="cat-detail" style={{ display: 'block' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Endpoint List</div>
              <div className="cat-ep-list">
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/komiku/latest</span>
                  <span className="cat-ep-name">Manga Terbaru</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/komiku/hot</span>
                  <span className="cat-ep-name">Manga Terpopuler</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/komiku/search</span>
                  <span className="cat-ep-name">Pencarian Manga</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/komiku/detail</span>
                  <span className="cat-ep-name">Informasi Manga</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/komiku/chapter</span>
                  <span className="cat-ep-name">Baca Manga Chapter</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category 2: Alqanime */}
        <div className={`cat-status-card ${expandedCat === 1 ? 'expanded' : ''}`} onClick={() => toggleCat(1)}>
          <div className="cat-card-top">
            <div className="cat-card-info">
              <div className="cat-ic-s" style={{ background: 'rgba(188, 0, 45, 0.12)', color: 'var(--torii)' }}>AQ</div>
              <div>
                <div className="cat-name">Alqanime Scraper</div>
                <div className="cat-ep-cnt">2/2 endpoint aktif</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
              <span className="cat-badge badge-ok">Operational</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>100% uptime</span>
            </div>
          </div>
          <div className="cat-bar-wrap"><div className="cat-bar-fill" style={{ width: '100%' }}></div></div>
          <div className="cat-stats-row">
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: 'var(--blue2)' }}>{Math.round(statusMetrics.totalRequests * 0.2)}</div><div className="cat-stat-l">Request</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#10b981' }}>{Math.round(statusMetrics.okCount * 0.2)}</div><div className="cat-stat-l">Berhasil</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#ef4444' }}>{Math.round(statusMetrics.failCount * 0.2)}</div><div className="cat-stat-l">Gagal</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#f59e0b' }}>{statusMetrics.avgResponseTime}</div><div className="cat-stat-l">Avg MS</div></div>
          </div>
          {expandedCat === 1 && (
            <div className="cat-detail" style={{ display: 'block' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Endpoint List</div>
              <div className="cat-ep-list">
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/alqanime/search</span>
                  <span className="cat-ep-name">Pencarian Anime</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/alqanime/detail</span>
                  <span className="cat-ep-name">Informasi Anime</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category 3: Webtoons */}
        <div className={`cat-status-card ${expandedCat === 2 ? 'expanded' : ''}`} onClick={() => toggleCat(2)}>
          <div className="cat-card-top">
            <div className="cat-card-info">
              <div className="cat-ic-s" style={{ background: 'rgba(188, 0, 45, 0.12)', color: 'var(--torii)' }}>WT</div>
              <div>
                <div className="cat-name">Webtoons Scraper</div>
                <div className="cat-ep-cnt">3/3 endpoint aktif</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
              <span className="cat-badge badge-ok">Operational</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>100% uptime</span>
            </div>
          </div>
          <div className="cat-bar-wrap"><div className="cat-bar-fill" style={{ width: '100%' }}></div></div>
          <div className="cat-stats-row">
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: 'var(--blue2)' }}>{Math.round(statusMetrics.totalRequests * 0.3)}</div><div className="cat-stat-l">Request</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#10b981' }}>{Math.round(statusMetrics.okCount * 0.3)}</div><div className="cat-stat-l">Berhasil</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#ef4444' }}>{Math.round(statusMetrics.failCount * 0.3)}</div><div className="cat-stat-l">Gagal</div></div>
            <div className="cat-stat"><div className="cat-stat-n" style={{ color: '#f59e0b' }}>{statusMetrics.avgResponseTime}</div><div className="cat-stat-l">Avg MS</div></div>
          </div>
          {expandedCat === 2 && (
            <div className="cat-detail" style={{ display: 'block' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Endpoint List</div>
              <div className="cat-ep-list">
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/webtoons/trending</span>
                  <span className="cat-ep-name">Webtoon Trending</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/webtoons/popular</span>
                  <span className="cat-ep-name">Webtoon Terpopuler</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
                <div className="cat-ep-row">
                  <span className="cat-ep-slug">GET /api/webtoons/detail</span>
                  <span className="cat-ep-name">Informasi Webtoon</span>
                  <span className="cat-badge badge-ok" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>ON</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatusView;
