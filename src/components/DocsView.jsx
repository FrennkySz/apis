import React, { useState, useEffect } from 'react';

function DocsView({
  endpoints,
  setEndpoints,
  handleExecute,
  scrollToEndpoint
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [baseUrl, setBaseUrl] = useState('http://localhost:5173');

  // Update base URL dynamically from client window
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Kode disalin!');
  };

  const toggleEndpointOpen = (endpointId) => {
    setEndpoints(prev => {
      const isCurrentlyOpen = prev[endpointId].open;
      const nextState = { ...prev };

      // Close all first
      Object.keys(nextState).forEach(key => {
        nextState[key] = {
          ...nextState[key],
          open: false
        };
      });

      // Toggle target
      nextState[endpointId] = {
        ...nextState[endpointId],
        open: !isCurrentlyOpen
      };

      return nextState;
    });
  };

  // Dynamic code snippet generator based on active endpoint & baseUrl
  const getCodeSnippets = (endpointId) => {
    let url = `${baseUrl}/api/alqanime/${endpointId}`;
    if (endpointId === 'manga') {
      const examplePage = endpoints['manga'].pageInput || 1;
      url = `${baseUrl}/api/komiku/manga?page=${examplePage}`;
    }
    if (endpointId === 'manhwa') {
      const examplePage = endpoints['manhwa'].pageInput || 1;
      url = `${baseUrl}/api/komiku/manhwa?page=${examplePage}`;
    }
    if (endpointId === 'manhua') {
      const examplePage = endpoints['manhua'].pageInput || 1;
      url = `${baseUrl}/api/komiku/manhua?page=${examplePage}`;
    }

    // For alqanime-detail, include the link query parameter in examples
    if (endpointId === 'alqanime-detail') {
      const exampleLink = endpoints['alqanime-detail'].linkInput || 'https://alqanime.net/ookii-onnanoko-wa-suki-desu-ka/';
      url = `${baseUrl}/api/alqanime/detail?link=${encodeURIComponent(exampleLink)}`;
    }
    // For komiku-detail, include the link query parameter in examples
    if (endpointId === 'detail') {
      const exampleLink = endpoints['detail'].linkInput || 'https://komiku.org/manga/overlord-of-insects/';
      url = `${baseUrl}/api/komiku/detail?link=${encodeURIComponent(exampleLink)}`;
    }
    // For komiku-chapter, include the link query parameter in examples
    if (endpointId === 'chapter') {
      const exampleLink = endpoints['chapter'].linkInput || 'https://komiku.org/kimi-wa-yotsuba-no-clover-chapter-80/';
      url = `${baseUrl}/api/komiku/chapter?link=${encodeURIComponent(exampleLink)}`;
    }
    // For komiku-search, include the query parameter in examples
    if (endpointId === 'search') {
      const exampleQuery = endpoints['search'].queryInput || 'Tensei Shitara Slime Datta Ken';
      url = `${baseUrl}/api/komiku/search?q=${encodeURIComponent(exampleQuery)}`;
    }
    // For popular, append the page query parameter in examples
    if (endpointId === 'popular') {
      const examplePage = endpoints['popular'].pageInput || 1;
      url = `${baseUrl}/api/alqanime/popular?page=${examplePage}`;
    }
    // For alqanime-search, include the query parameter in examples
    if (endpointId === 'anime-search') {
      const exampleQuery = endpoints['anime-search'].queryInput || 'Tensei';
      url = `${baseUrl}/api/alqanime/search?q=${encodeURIComponent(exampleQuery)}`;
    }
    // For webtoons-trending, simple endpoint
    if (endpointId === 'webtoons-trending') {
      url = `${baseUrl}/api/webtoons/trending`;
    }
    // For webtoons-popular
    if (endpointId === 'webtoons-popular') {
      url = `${baseUrl}/api/webtoons/popular`;
    }
    // For webtoons-detail
    if (endpointId === 'webtoons-detail') {
      const exampleLink = endpoints['webtoons-detail']?.linkInput || 'https://www.webtoons.com/id/romance/meet-my-ex-again-as-his-aunt/list?title_no=10184';
      url = `${baseUrl}/api/webtoons/detail?link=${encodeURIComponent(exampleLink)}`;
    }
    // For webtoons-reading
    if (endpointId === 'webtoons-reading') {
      const exampleLink = endpoints['webtoons-reading']?.linkInput || 'https://www.webtoons.com/id/romance/meet-my-ex-again-as-his-aunt/episode-1/viewer?title_no=10184&episode_no=1';
      url = `${baseUrl}/api/webtoons/reading?link=${encodeURIComponent(exampleLink)}`;
    }
    // For webtoons-schedule
    if (endpointId === 'webtoons-schedule') {
      url = `${baseUrl}/api/webtoons/schedule`;
    }
    // For webtoons-search
    if (endpointId === 'webtoons-search') {
      const q = endpoints['webtoons-search']?.queryInput || 'jeda';
      url = `${baseUrl}/api/webtoons/search?q=${encodeURIComponent(q)}`;
    }
    // For webtoons-completed
    if (endpointId === 'webtoons-completed') {
      url = `${baseUrl}/api/webtoons/completed`;
    }
    return {
      js: `// Menggunakan Fetch API (Browser)
fetch("${url}")
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));`,
      node: `// Menggunakan Axios (Node.js)
const axios = require('axios');

axios.get('${url}')
  .then(response => {
    console.log(response.data);
  })
  .catch(error => {
    console.error('Error fetching data:', error);
  });`,
      python: `# Menggunakan Library requests (Python)
import requests

url = "${url}"
response = requests.get(url)
if response.status_code == 200:
    data = response.json()
    print(data)
else:
    print(f"Error: {response.status_code}")`,
      php: `<?php
// Menggunakan cURL (PHP)
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "${url}");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Accept: application/json'
]);

$response = curl_exec($ch);
if (curl_errno($ch)) {
    echo 'Error:' . curl_error($ch);
} else {
    $data = json_decode($response, true);
    print_r($data);
}
curl_close($ch);`,
      java: `// Menggunakan OkHttp (Java)
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        OkHttpClient client = new OkHttpClient();

        Request request = new Request.Builder()
                .url("${url}")
                .get()
                .addHeader("Accept", "application/json")
                .build();

        try (Response response = client.newCall(request).execute()) {
            if (response.isSuccessful()) {
                System.out.println(response.body().string());
            } else {
                System.out.println("Request failed: " + response.code());
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}`,
      go: `package main
// Menggunakan net/http (Go)
import (
	"fmt"
	"io"
	"net/http"
)

func main() {
	url := "${url}"

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		fmt.Println("Error creating request:", err)
		return
	}
	req.Header.Add("Accept", "application/json")

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		fmt.Println("Error executing request:", err)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		fmt.Println("Error reading response:", err)
		return
	}

	fmt.Println(string(body))
}`,
      curl: `curl -X GET "${url}" \\
  -H "Accept: application/json"`
    };
  };

  // Search matching for latest
  const matchesSearchLatest = 'latest'.includes(searchQuery.toLowerCase()) ||
    'rilisan terbaru'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for hot
  const matchesSearchHot = 'hot'.includes(searchQuery.toLowerCase()) ||
    'lagi hangat saat ini'.includes(searchQuery.toLowerCase()) ||
    'hangat'.includes(searchQuery.toLowerCase()) ||
    'terpopuler'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for detail
  const matchesSearchDetail = 'detail'.includes(searchQuery.toLowerCase()) ||
    'detail anime'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for schedule
  const matchesSearchSchedule = 'schedule'.includes(searchQuery.toLowerCase()) ||
    'jadwal'.includes(searchQuery.toLowerCase()) ||
    'jadwal rilis'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for popular
  const matchesSearchPopular = 'popular'.includes(searchQuery.toLowerCase()) ||
    'anime populer'.includes(searchQuery.toLowerCase()) ||
    'terpopuler'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for anime-search
  const matchesSearchAnimeSearch = 'search'.includes(searchQuery.toLowerCase()) ||
    'cari anime'.includes(searchQuery.toLowerCase()) ||
    'pencarian anime'.includes(searchQuery.toLowerCase()) ||
    'alqanime'.includes(searchQuery.toLowerCase());

  // Search matching for manga (Komiku)
  const matchesSearchManga = 'manga'.includes(searchQuery.toLowerCase()) ||
    'manga terbaru'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for manhwa (Komiku)
  const matchesSearchManhwa = 'manhwa'.includes(searchQuery.toLowerCase()) ||
    'manhwa terbaru'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for manhua (Komiku)
  const matchesSearchManhua = 'manhua'.includes(searchQuery.toLowerCase()) ||
    'manhua terbaru'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for detail (Komiku)
  const matchesSearchDetailKomiku = 'detail'.includes(searchQuery.toLowerCase()) ||
    'detail komik'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for chapter (Komiku)
  const matchesSearchChapter = 'chapter'.includes(searchQuery.toLowerCase()) ||
    'baca chapter'.includes(searchQuery.toLowerCase()) ||
    'baca komik'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for search (Komiku)
  const matchesSearchSearchKomiku = 'search'.includes(searchQuery.toLowerCase()) ||
    'cari'.includes(searchQuery.toLowerCase()) ||
    'pencarian'.includes(searchQuery.toLowerCase()) ||
    'komiku'.includes(searchQuery.toLowerCase());

  // Search matching for trending (Webtoons)
  const matchesSearchWebtoonsTrending = 'trending'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'ranking'.includes(searchQuery.toLowerCase()) ||
    'populer'.includes(searchQuery.toLowerCase());

  // Search matching for popular (Webtoons)
  const matchesSearchWebtoonsPopular = 'popular'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'ranking'.includes(searchQuery.toLowerCase()) ||
    'populer'.includes(searchQuery.toLowerCase());

  // Search matching for detail (Webtoons)
  const matchesSearchWebtoonsDetail = 'detail'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'episode'.includes(searchQuery.toLowerCase()) ||
    'daftar episode'.includes(searchQuery.toLowerCase()) ||
    'detail webtoon'.includes(searchQuery.toLowerCase());

  // Search matching for reading (Webtoons)
  const matchesSearchWebtoonsReading = 'reading'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'baca'.includes(searchQuery.toLowerCase()) ||
    'viewer'.includes(searchQuery.toLowerCase()) ||
    'gambar'.includes(searchQuery.toLowerCase()) ||
    'baca webtoon'.includes(searchQuery.toLowerCase());

  // Search matching for schedule (Webtoons)
  const matchesSearchWebtoonsSchedule2 = 'schedule'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'jadwal'.includes(searchQuery.toLowerCase()) ||
    'hari'.includes(searchQuery.toLowerCase()) ||
    'senin'.includes(searchQuery.toLowerCase()) ||
    'originals'.includes(searchQuery.toLowerCase());

  // Search matching for search (Webtoons)
  const matchesSearchWebtoonsSearch = 'search'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'cari'.includes(searchQuery.toLowerCase()) ||
    'keyword'.includes(searchQuery.toLowerCase()) ||
    'pencarian'.includes(searchQuery.toLowerCase());

  // Search matching for completed (Webtoons)
  const matchesSearchWebtoonsCompleted = 'completed'.includes(searchQuery.toLowerCase()) ||
    'webtoons'.includes(searchQuery.toLowerCase()) ||
    'tamat'.includes(searchQuery.toLowerCase()) ||
    'complete'.includes(searchQuery.toLowerCase()) ||
    'selesai'.includes(searchQuery.toLowerCase());

  const totalAlqanimeVisible = (matchesSearchLatest ? 1 : 0) + (matchesSearchHot ? 1 : 0) + (matchesSearchDetail ? 1 : 0) + (matchesSearchSchedule ? 1 : 0) + (matchesSearchPopular ? 1 : 0) + (matchesSearchAnimeSearch ? 1 : 0);
  const totalKomikuVisible = (matchesSearchManga ? 1 : 0) + (matchesSearchManhwa ? 1 : 0) + (matchesSearchManhua ? 1 : 0) + (matchesSearchDetailKomiku ? 1 : 0) + (matchesSearchChapter ? 1 : 0) + (matchesSearchSearchKomiku ? 1 : 0);
  const totalWebtoonsVisible = (matchesSearchWebtoonsTrending ? 1 : 0) + (matchesSearchWebtoonsPopular ? 1 : 0) + (matchesSearchWebtoonsDetail ? 1 : 0) + (matchesSearchWebtoonsReading ? 1 : 0) + (matchesSearchWebtoonsSchedule2 ? 1 : 0) + (matchesSearchWebtoonsSearch ? 1 : 0) + (matchesSearchWebtoonsCompleted ? 1 : 0);
  const totalEndpointsVisible = totalAlqanimeVisible + totalKomikuVisible + totalWebtoonsVisible;

  return (
    <div className="container-lg">
      <div className="api-page">
        <div className="api-layout">

          {/* Sidebar */}
          <aside className="api-sidebar">
            <div className="sb-section">
              <div className="sb-cat-hd">
                <span>Alqanime / アニメ</span>
              </div>
              <div className="sb-links">
                <button
                  className={`sb-link ${endpoints['latest'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-latest')}
                >
                  /latest
                </button>
                <button
                  className={`sb-link ${endpoints['hot'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-hot')}
                >
                  /hot
                </button>
                <button
                  className={`sb-link ${endpoints['alqanime-detail'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-detail')}
                >
                  /detail
                </button>
                <button
                  className={`sb-link ${endpoints['schedule'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-schedule')}
                >
                  /schedule
                </button>
                <button
                  className={`sb-link ${endpoints['popular'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-popular')}
                >
                  /popular
                </button>
                <button
                  className={`sb-link ${endpoints['anime-search'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('alqanime-search')}
                >
                  /search
                </button>
              </div>
            </div>
            <div className="sb-section" style={{ marginTop: '16px' }}>
              <div className="sb-cat-hd">
                <span>Komiku / コミック</span>
              </div>
              <div className="sb-links">
                <button
                  className={`sb-link ${endpoints['manga'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-manga')}
                >
                  /manga
                </button>
                <button
                  className={`sb-link ${endpoints['manhwa'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-manhwa')}
                >
                  /manhwa
                </button>
                <button
                  className={`sb-link ${endpoints['manhua'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-manhua')}
                >
                  /manhua
                </button>
                <button
                  className={`sb-link ${endpoints['detail'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-detail')}
                >
                  /detail
                </button>
                <button
                  className={`sb-link ${endpoints['chapter'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-chapter')}
                >
                  /chapter
                </button>
                <button
                  className={`sb-link ${endpoints['search'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('komiku-search')}
                >
                  /search
                </button>
              </div>
            </div>
            <div className="sb-section" style={{ marginTop: '16px' }}>
              <div className="sb-cat-hd">
                <span>Webtoons / ウェブトゥーン</span>
              </div>
              <div className="sb-links">
                <button
                  className={`sb-link ${endpoints['webtoons-trending'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-trending')}
                >
                  /trending
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-popular'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-popular')}
                >
                  /popular
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-detail'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-detail')}
                >
                  /detail
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-reading'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-reading')}
                >
                  /reading
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-schedule'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-schedule')}
                >
                  /schedule
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-search'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-search')}
                >
                  /search
                </button>
                <button
                  className={`sb-link ${endpoints['webtoons-completed'].open ? 'active' : ''}`}
                  onClick={() => scrollToEndpoint('webtoons-completed')}
                >
                  /completed
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Column */}
          <section className="api-main">

            {/* Header Dokumentasi */}
            <div className="api-header">
              <div className="api-header-top">
                <h2 className="api-title">Dokumentasi API — NovertzAPI</h2>
                <div className="api-stats">
                  <span className="api-stat">Pucuk Ubi Pucuk Kangkung: Embud</span>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="api-search">
              <span className="api-search-icon">🔍</span>
              <input
                className="input"
                type="text"
                placeholder="Cari endpoint..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Categories */}
            {totalAlqanimeVisible > 0 && (
              <div className="cat-section" id="cat-alqanime">
                <div className="cat-hd">
                  <span className="cat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--blue2)', borderColor: 'rgba(99, 102, 241, 0.2)' }}>AQ</span>
                  <span className="cat-name">Alqanime / アニメ</span>
                  <span className="cat-count">{totalAlqanimeVisible} endpoint{totalAlqanimeVisible > 1 ? 's' : ''}</span>
                </div>

                {/* CARD 1: /api/alqanime/latest */}
                {matchesSearchLatest && (
                  <div className={`ep-card ${endpoints['latest'].open ? 'open' : ''}`} id="alqanime-latest">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('latest')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/latest</span>
                      <span className="ep-label">Anime Rilisan Terbaru</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['latest'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil data artikel anime rilisan terbaru secara real-time dengan mengikis (scraping) website alqanime.net secara otomatis.
                        </p>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-latest"
                              onClick={() => handleExecute('latest')}
                              disabled={endpoints['latest'].loading}
                            >
                              <span>{endpoints['latest'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['latest'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['latest'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['latest'].status} {endpoints['latest'].status === 200 ? 'OK' : 'Error'} {endpoints['latest'].time ? `(${endpoints['latest'].time} ms)` : ''}</span>

                              {endpoints['latest'].result?.source && (
                                <span className={`src-badge ${endpoints['latest'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['latest'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['latest'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['latest'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['latest'].result.source === 'live' ? '🟢 LIVE' : endpoints['latest'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['latest'].result && endpoints['latest'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['latest'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'latest': { ...prev['latest'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['latest'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'latest': { ...prev['latest'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['latest'].result && (
                            endpoints['latest'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['latest'].result, null, 2)}</code>
                              </pre>
                            ) : (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['latest'].result.data.map((anime, idx) => (
                                    <a href={anime.link} target="_blank" rel="noreferrer" className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={anime.image} alt={anime.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{anime.episode}</span>
                                        <span className={`sb-badge-type ${anime.type.toLowerCase()}`}>{anime.type}</span>
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={anime.headline}>{anime.title}</h4>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('latest')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['latest'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'latest': { ...prev['latest'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['latest'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['latest'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['latest'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['latest'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['latest'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['latest'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['latest'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('latest')[endpoints['latest'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('latest')[endpoints['latest'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD 2: /api/alqanime/hot */}
                {matchesSearchHot && (
                  <div className={`ep-card ${endpoints['hot'].open ? 'open' : ''}`} id="alqanime-hot">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('hot')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/hot</span>
                      <span className="ep-label">Anime Lagi Hangat Saat Ini</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['hot'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil daftar anime terpopuler ("Lagi Hangat Saat Ini") secara real-time langsung dari beranda website alqanime.net.
                        </p>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-hot"
                              onClick={() => handleExecute('hot')}
                              disabled={endpoints['hot'].loading}
                            >
                              <span>{endpoints['hot'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['hot'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['hot'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['hot'].status} {endpoints['hot'].status === 200 ? 'OK' : 'Error'} {endpoints['hot'].time ? `(${endpoints['hot'].time} ms)` : ''}</span>

                              {endpoints['hot'].result?.source && (
                                <span className={`src-badge ${endpoints['hot'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['hot'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['hot'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['hot'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['hot'].result.source === 'live' ? '🟢 LIVE' : endpoints['hot'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['hot'].result && endpoints['hot'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['hot'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'hot': { ...prev['hot'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['hot'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'hot': { ...prev['hot'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['hot'].result && (
                            endpoints['hot'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['hot'].result, null, 2)}</code>
                              </pre>
                            ) : (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['hot'].result.data.map((anime, idx) => (
                                    <a href={anime.link} target="_blank" rel="noreferrer" className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={anime.image} alt={anime.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{anime.episode}</span>
                                        <span className={`sb-badge-type ${anime.type.toLowerCase()}`}>{anime.type}</span>
                                        {anime.rating && (
                                          <span className="sb-badge-rating">⭐ {anime.rating}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={anime.headline}>{anime.title}</h4>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('hot')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['hot'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'hot': { ...prev['hot'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['hot'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['hot'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['hot'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['hot'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['hot'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['hot'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['hot'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('hot')[endpoints['hot'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('hot')[endpoints['hot'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD 3: /api/alqanime/detail */}
                {matchesSearchDetail && (
                  <div className={`ep-card ${endpoints['alqanime-detail'].open ? 'open' : ''}`} id="alqanime-detail">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('alqanime-detail')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/detail</span>
                      <span className="ep-label">Detail Lengkap Anime</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['alqanime-detail'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil detail lengkap anime (judul, sinopsis, skor, genre, studio, episode dan download link) secara real-time berdasarkan URL halaman anime di alqanime.net.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--torii)', border: '1px solid var(--border)' }}>link</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— URL halaman anime di alqanime.net</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="https://alqanime.net/nama-anime/"
                                value={endpoints['alqanime-detail'].linkInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'alqanime-detail': { ...prev['alqanime-detail'], linkInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-detail"
                              onClick={() => handleExecute('alqanime-detail')}
                              disabled={endpoints['alqanime-detail'].loading}
                            >
                              <span>{endpoints['alqanime-detail'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['alqanime-detail'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['alqanime-detail'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['alqanime-detail'].status} {endpoints['alqanime-detail'].status === 200 ? 'OK' : 'Error'} {endpoints['alqanime-detail'].time ? `(${endpoints['alqanime-detail'].time} ms)` : ''}</span>

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['alqanime-detail'].result && endpoints['alqanime-detail'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['alqanime-detail'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'alqanime-detail': { ...prev['alqanime-detail'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['alqanime-detail'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'alqanime-detail': { ...prev['alqanime-detail'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual detail preview */}
                          {endpoints['alqanime-detail'].result && (
                            endpoints['alqanime-detail'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['alqanime-detail'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['alqanime-detail'].result.data ? (
                              <div className="exec-media">
                                <div className="detail-preview" style={{ padding: '16px' }}>
                                  {endpoints['alqanime-detail'].result.data.cover && (
                                    <div style={{ marginBottom: '12px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                      <img
                                        src={endpoints['alqanime-detail'].result.data.cover}
                                        alt={`${endpoints['alqanime-detail'].result.data.title} Cover`}
                                        style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block' }}
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                      />
                                    </div>
                                  )}
                                  <div className="detail-top" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                    <div className="detail-poster" style={{ flexShrink: 0 }}>
                                      <img
                                        src={endpoints['alqanime-detail'].result.data.image}
                                        alt={endpoints['alqanime-detail'].result.data.title}
                                        style={{ width: '160px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }}
                                      />
                                    </div>
                                    <div className="detail-info" style={{ flex: 1, minWidth: '200px' }}>
                                      <h3 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--text)' }}>{endpoints['alqanime-detail'].result.data.title}</h3>
                                      {endpoints['alqanime-detail'].result.data.alternative_title && (
                                        <p style={{ margin: '0 0 8px', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>{endpoints['alqanime-detail'].result.data.alternative_title}</p>
                                      )}
                                      {endpoints['alqanime-detail'].result.data.score && (
                                        <div style={{ marginBottom: '6px', fontSize: '0.8rem' }}>
                                          <span style={{ color: '#f59e0b', fontWeight: 700 }}>⭐ {endpoints['alqanime-detail'].result.data.score}</span>
                                        </div>
                                      )}
                                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                                        {endpoints['alqanime-detail'].result.data.type && (
                                          <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(188,0,45,0.08)', color: 'var(--torii)', fontWeight: 600 }}>{endpoints['alqanime-detail'].result.data.type}</span>
                                        )}
                                        {endpoints['alqanime-detail'].result.data.status && (
                                          <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: endpoints['alqanime-detail'].result.data.status === 'Ongoing' ? 'rgba(46,204,113,0.15)' : 'rgba(212,175,55,0.15)', color: endpoints['alqanime-detail'].result.data.status === 'Ongoing' ? '#2ecc71' : '#d4af37', fontWeight: 600 }}>{endpoints['alqanime-detail'].result.data.status}</span>
                                        )}
                                        {endpoints['alqanime-detail'].result.data.season && (
                                          <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg2)', color: 'var(--muted)', fontWeight: 600 }}>{endpoints['alqanime-detail'].result.data.season}</span>
                                        )}
                                      </div>
                                      {endpoints['alqanime-detail'].result.data.studio && (
                                        <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--muted)' }}>Studio: <strong style={{ color: 'var(--text)' }}>{endpoints['alqanime-detail'].result.data.studio}</strong></p>
                                      )}
                                      {endpoints['alqanime-detail'].result.data.genres && endpoints['alqanime-detail'].result.data.genres.length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                                          {endpoints['alqanime-detail'].result.data.genres.map((g, i) => (
                                            <span key={i} style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border)', color: 'var(--muted)' }}>{g}</span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  {endpoints['alqanime-detail'].result.data.synopsis && (
                                    <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: 'var(--radius)', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>
                                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text)', marginBottom: '4px', textTransform: 'uppercase' }}>Sinopsis</div>
                                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.6 }}>{endpoints['alqanime-detail'].result.data.synopsis}</p>
                                    </div>
                                  )}
                                  {endpoints['alqanime-detail'].result.data.episodes && endpoints['alqanime-detail'].result.data.episodes.length > 0 && (
                                    <div style={{ marginTop: '12px' }}>
                                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase' }}>Episodes ({endpoints['alqanime-detail'].result.data.episodes.length})</div>
                                      {endpoints['alqanime-detail'].result.data.episodes.slice(0, 3).map((ep, idx) => (
                                        <div key={idx} style={{ marginBottom: '8px', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>{ep.episode}</div>
                                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                            {ep.download_links.map((dl, j) => (
                                              <span key={j} style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(188,0,45,0.08)', color: 'var(--torii)' }}>{dl.resolution}</span>
                                            ))}
                                          </div>
                                        </div>
                                      ))}
                                      {endpoints['alqanime-detail'].result.data.episodes.length > 3 && (
                                        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', textAlign: 'center' }}>... dan {endpoints['alqanime-detail'].result.data.episodes.length - 3} episode lainnya (lihat JSON)</p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('alqanime-detail')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['alqanime-detail'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'alqanime-detail': { ...prev['alqanime-detail'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['alqanime-detail'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['alqanime-detail'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('alqanime-detail')[endpoints['alqanime-detail'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('alqanime-detail')[endpoints['alqanime-detail'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD 4: /api/alqanime/schedule */}
                {matchesSearchSchedule && (
                  <div className={`ep-card ${endpoints['schedule'].open ? 'open' : ''}`} id="alqanime-schedule">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('schedule')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/schedule</span>
                      <span className="ep-label">Jadwal Rilis Mingguan</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['schedule'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil jadwal rilis anime mingguan per hari, dilengkapi dengan informasi tipe, status, dan skor rating dari alqanime.net secara real-time.
                        </p>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-schedule"
                              onClick={() => handleExecute('schedule')}
                              disabled={endpoints['schedule'].loading}
                            >
                              <span>{endpoints['schedule'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['schedule'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['schedule'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['schedule'].status} {endpoints['schedule'].status === 200 ? 'OK' : 'Error'} {endpoints['schedule'].time ? `(${endpoints['schedule'].time} ms)` : ''}</span>

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['schedule'].result && endpoints['schedule'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['schedule'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'schedule': { ...prev['schedule'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['schedule'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'schedule': { ...prev['schedule'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or schedule preview */}
                          {endpoints['schedule'].result && (
                            endpoints['schedule'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['schedule'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['schedule'].result.data ? (
                              <div className="exec-media">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                  {endpoints['schedule'].result.data.map((daySchedule, dayIdx) => (
                                    <div key={dayIdx} style={{ borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                                      <div style={{ backgroundColor: 'var(--blue2)', color: 'white', padding: '12px 16px', fontWeight: 700, fontSize: '0.9rem' }}>
                                        {daySchedule.day}
                                      </div>
                                      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {daySchedule.anime_list.map((anime, animeIdx) => (
                                          <div key={animeIdx} style={{ display: 'flex', gap: '10px', padding: '8px 10px', borderRadius: '6px', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>
                                            {anime.image && (
                                              <div style={{ flexShrink: 0 }}>
                                                <img
                                                  src={anime.image}
                                                  alt={anime.title}
                                                  style={{ width: '80px', height: '120px', borderRadius: '4px', objectFit: 'cover' }}
                                                  onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                              </div>
                                            )}
                                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                              <div>
                                                <h4 style={{ margin: '0 0 4px', fontSize: '0.85rem', color: 'var(--text)', fontWeight: 600 }}>{anime.title}</h4>
                                                <p style={{ margin: '0 0 6px', fontSize: '0.7rem', color: 'var(--muted)' }}>{anime.full_title}</p>
                                                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
                                                  {anime.type && (
                                                    <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '3px', backgroundColor: 'rgba(99,102,241,0.15)', color: 'var(--blue2)', fontWeight: 600 }}>{anime.type}</span>
                                                  )}
                                                  {anime.status && (
                                                    <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '3px', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981', fontWeight: 600 }}>{anime.status}</span>
                                                  )}
                                                  {anime.hot && (
                                                    <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '3px', backgroundColor: 'rgba(239,68,68,0.15)', color: '#ef4444', fontWeight: 600 }}>🔥 Hot</span>
                                                  )}
                                                </div>
                                              </div>
                                              {anime.score && (
                                                <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 }}>⭐ {anime.score}</span>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('schedule')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['schedule'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'schedule': { ...prev['schedule'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['schedule'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['schedule'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['schedule'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['schedule'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['schedule'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['schedule'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['schedule'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('schedule')[endpoints['schedule'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('schedule')[endpoints['schedule'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD 5: /api/alqanime/popular */}
                {matchesSearchPopular && (
                  <div className={`ep-card ${endpoints['popular'].open ? 'open' : ''}`} id="alqanime-popular">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('popular')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/popular</span>
                      <span className="ep-label">Anime Terpopuler</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['popular'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil daftar anime terpopuler dari alqanime.net lengkap dengan rating, tipe video, status rilis, dan paginasi halaman (page).
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>page</code>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>optional</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Nomor halaman (default: 1)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Page:</span>
                              <input
                                type="number"
                                className="input"
                                min="1"
                                placeholder="1"
                                value={endpoints['popular'].pageInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'popular': { ...prev['popular'], pageInput: e.target.value } }))}
                                style={{ width: '80px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-popular"
                              onClick={() => handleExecute('popular')}
                              disabled={endpoints['popular'].loading}
                            >
                              <span>{endpoints['popular'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['popular'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['popular'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['popular'].status} {endpoints['popular'].status === 200 ? 'OK' : 'Error'} {endpoints['popular'].time ? `(${endpoints['popular'].time} ms)` : ''}</span>

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['popular'].result && endpoints['popular'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['popular'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'popular': { ...prev['popular'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['popular'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'popular': { ...prev['popular'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual visual grid preview */}
                          {endpoints['popular'].result && (
                            endpoints['popular'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['popular'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['popular'].result.data ? (
                              <div className="exec-media">
                                {/* Pagination Meta Info Preview */}
                                <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'var(--card)', border: '1px solid var(--border)', color: 'var(--muted)' }}>Page: <strong style={{ color: 'var(--text)' }}>{endpoints['popular'].result.page}</strong></span>
                                  <span style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'var(--card)', border: '1px solid var(--border)', color: 'var(--muted)' }}>Total Items: <strong style={{ color: 'var(--text)' }}>{endpoints['popular'].result.total_items}</strong></span>
                                  {endpoints['popular'].result.has_next_page && (
                                    <span style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}>Next Page Available</span>
                                  )}
                                </div>
                                <div className="sb-visual-grid">
                                  {endpoints['popular'].result.data.map((anime, idx) => (
                                    <a href={anime.link} target="_blank" rel="noreferrer" className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={anime.image} alt={anime.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{anime.episode}</span>
                                        <span className={`sb-badge-type ${anime.type.toLowerCase()}`}>{anime.type}</span>
                                        {anime.rating && (
                                          <span className="sb-badge-rating">⭐ {anime.rating}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={anime.headline}>{anime.title}</h4>
                                        <div style={{ marginTop: '4px', fontSize: '0.65rem', color: anime.status === 'Ongoing' ? '#10b981' : 'var(--muted)' }}>{anime.status}</div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('popular')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['popular'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'popular': { ...prev['popular'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['popular'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['popular'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['popular'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['popular'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['popular'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['popular'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['popular'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('popular')[endpoints['popular'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('popular')[endpoints['popular'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD 6: /api/alqanime/search */}
                {matchesSearchAnimeSearch && (
                  <div className={`ep-card ${endpoints['anime-search'].open ? 'open' : ''}`} id="alqanime-search">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('anime-search')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/alqanime/search</span>
                      <span className="ep-label">Pencarian Anime</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['anime-search'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Melakukan pencarian anime secara real-time berdasarkan kata kunci nama anime langsung dari alqanime.net.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>q</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Kata kunci pencarian anime (bisa juga menggunakan parameter "query" atau "s")</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Query:</span>
                              <input
                                type="text"
                                className="input"
                                placeholder="Tensei"
                                value={endpoints['anime-search'].queryInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'anime-search': { ...prev['anime-search'], queryInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-anime-search"
                              onClick={() => handleExecute('anime-search')}
                              disabled={endpoints['anime-search'].loading}
                            >
                              <span>{endpoints['anime-search'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['anime-search'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['anime-search'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['anime-search'].status} {endpoints['anime-search'].status === 200 ? 'OK' : 'Error'} {endpoints['anime-search'].time ? `(${endpoints['anime-search'].time} ms)` : ''}</span>

                              {endpoints['anime-search'].result?.source && (
                                <span className={`src-badge ${endpoints['anime-search'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['anime-search'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['anime-search'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['anime-search'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['anime-search'].result.source === 'live' ? '🟢 LIVE' : endpoints['anime-search'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['anime-search'].result && endpoints['anime-search'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['anime-search'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'anime-search': { ...prev['anime-search'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['anime-search'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'anime-search': { ...prev['anime-search'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['anime-search'].result && (
                            endpoints['anime-search'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['anime-search'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['anime-search'].result.data ? (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['anime-search'].result.data.map((anime, idx) => (
                                    <a href={anime.link} target="_blank" rel="noreferrer" className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={anime.image} alt={anime.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{anime.episode}</span>
                                        <span className={`sb-badge-type ${anime.type.toLowerCase()}`}>{anime.type}</span>
                                        {anime.rating && (
                                          <span className="sb-badge-rating">⭐ {anime.rating}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={anime.headline}>{anime.title}</h4>
                                        <div style={{ marginTop: '4px', fontSize: '0.65rem', color: anime.status === 'Ongoing' ? '#10b981' : 'var(--muted)' }}>{anime.status}</div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('anime-search')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['anime-search'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'anime-search': { ...prev['anime-search'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['anime-search'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['anime-search'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['anime-search'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['anime-search'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['anime-search'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['anime-search'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['anime-search'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('anime-search')[endpoints['anime-search'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('anime-search')[endpoints['anime-search'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {totalKomikuVisible > 0 && (
              <div className="cat-section" id="cat-komiku" style={{ marginTop: '32px' }}>
                <div className="cat-hd">
                  <span className="cat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--blue2)', borderColor: 'rgba(99, 102, 241, 0.2)' }}>KM</span>
                  <span className="cat-name">Komiku / コミック</span>
                  <span className="cat-count">{totalKomikuVisible} endpoint{totalKomikuVisible > 1 ? 's' : ''}</span>
                </div>

                {/* CARD: /api/komiku/manga */}
                {matchesSearchManga && (
                  <div className={`ep-card ${endpoints['manga'].open ? 'open' : ''}`} id="komiku-manga">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('manga')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/manga</span>
                      <span className="ep-label">Manga Terbaru & Paginasi</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['manga'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil data komik/manga terbaru secara real-time dengan mengikis (scraping) website komiku.org secara otomatis.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>page</code>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>optional</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Nomor halaman untuk pagination (default: 1)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Page:</span>
                              <input
                                type="number"
                                className="input"
                                min="1"
                                placeholder="1"
                                value={endpoints['manga'].pageInput || ''}
                                onChange={(e) => setEndpoints(prev => ({
                                  ...prev,
                                  'manga': { ...prev['manga'], pageInput: e.target.value }
                                }))}
                                style={{ width: '80px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-manga"
                              onClick={() => handleExecute('manga')}
                              disabled={endpoints['manga'].loading}
                            >
                              <span>{endpoints['manga'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['manga'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['manga'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['manga'].status} {endpoints['manga'].status === 200 ? 'OK' : 'Error'} {endpoints['manga'].time ? `(${endpoints['manga'].time} ms)` : ''}</span>

                              {endpoints['manga'].result?.source && (
                                <span className={`src-badge ${endpoints['manga'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['manga'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['manga'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['manga'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['manga'].result.source === 'live' ? '🟢 LIVE' : endpoints['manga'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['manga'].result && endpoints['manga'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['manga'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manga': { ...prev['manga'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['manga'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manga': { ...prev['manga'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['manga'].result && (
                            endpoints['manga'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['manga'].result, null, 2)}</code>
                              </pre>
                            ) : (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['manga'].result.data.map((manga, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={manga.image} alt={manga.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{manga.type_info}</span>
                                        {manga.updated_label && (
                                          <span className="sb-badge-type ona" style={{ backgroundColor: 'var(--indigo)' }}>{manga.updated_label}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={manga.title}>{manga.title}</h4>
                                        <div style={{ marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>{manga.stats}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('manga')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['manga'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'manga': { ...prev['manga'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['manga'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['manga'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['manga'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['manga'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['manga'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['manga'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['manga'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('manga')[endpoints['manga'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('manga')[endpoints['manga'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/komiku/manhwa */}
                {matchesSearchManhwa && (
                  <div className={`ep-card ${endpoints['manhwa'].open ? 'open' : ''}`} id="komiku-manhwa">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('manhwa')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/manhwa</span>
                      <span className="ep-label">Manhwa Terbaru & Paginasi</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['manhwa'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil data komik/manhwa terbaru secara real-time dengan mengikis (scraping) website komiku.org secara otomatis.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>page</code>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>optional</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Nomor halaman untuk pagination (default: 1)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Page:</span>
                              <input
                                type="number"
                                className="input"
                                min="1"
                                placeholder="1"
                                value={endpoints['manhwa'].pageInput || ''}
                                onChange={(e) => setEndpoints(prev => ({
                                  ...prev,
                                  'manhwa': { ...prev['manhwa'], pageInput: e.target.value }
                                }))}
                                style={{ width: '80px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-manhwa"
                              onClick={() => handleExecute('manhwa')}
                              disabled={endpoints['manhwa'].loading}
                            >
                              <span>{endpoints['manhwa'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['manhwa'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['manhwa'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['manhwa'].status} {endpoints['manhwa'].status === 200 ? 'OK' : 'Error'} {endpoints['manhwa'].time ? `(${endpoints['manhwa'].time} ms)` : ''}</span>

                              {endpoints['manhwa'].result?.source && (
                                <span className={`src-badge ${endpoints['manhwa'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['manhwa'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['manhwa'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['manhwa'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['manhwa'].result.source === 'live' ? '🟢 LIVE' : endpoints['manhwa'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['manhwa'].result && endpoints['manhwa'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['manhwa'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manhwa': { ...prev['manhwa'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['manhwa'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manhwa': { ...prev['manhwa'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['manhwa'].result && (
                            endpoints['manhwa'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['manhwa'].result, null, 2)}</code>
                              </pre>
                            ) : (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['manhwa'].result.data.map((manhwa, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={manhwa.image} alt={manhwa.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{manhwa.type_info}</span>
                                        {manhwa.updated_label && (
                                          <span className="sb-badge-type ona" style={{ backgroundColor: 'var(--indigo)' }}>{manhwa.updated_label}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={manhwa.title}>{manhwa.title}</h4>
                                        <div style={{ marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>{manhwa.stats}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('manhwa')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['manhwa'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'manhwa': { ...prev['manhwa'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['manhwa'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['manhwa'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['manhwa'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['manhwa'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['manhwa'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['manhwa'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['manhwa'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('manhwa')[endpoints['manhwa'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('manhwa')[endpoints['manhwa'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/komiku/manhua */}
                {matchesSearchManhua && (
                  <div className={`ep-card ${endpoints['manhua'].open ? 'open' : ''}`} id="komiku-manhua">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('manhua')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/manhua</span>
                      <span className="ep-label">Manhua Terbaru & Paginasi</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['manhua'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil data komik/manhua terbaru secara real-time dengan mengikis (scraping) website komiku.org secara otomatis.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>page</code>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>optional</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Nomor halaman untuk pagination (default: 1)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Page:</span>
                              <input
                                type="number"
                                className="input"
                                min="1"
                                placeholder="1"
                                value={endpoints['manhua'].pageInput || ''}
                                onChange={(e) => setEndpoints(prev => ({
                                  ...prev,
                                  'manhua': { ...prev['manhua'], pageInput: e.target.value }
                                }))}
                                style={{ width: '80px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-manhua"
                              onClick={() => handleExecute('manhua')}
                              disabled={endpoints['manhua'].loading}
                            >
                              <span>{endpoints['manhua'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['manhua'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['manhua'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['manhua'].status} {endpoints['manhua'].status === 200 ? 'OK' : 'Error'} {endpoints['manhua'].time ? `(${endpoints['manhua'].time} ms)` : ''}</span>

                              {endpoints['manhua'].result?.source && (
                                <span className={`src-badge ${endpoints['manhua'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['manhua'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['manhua'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['manhua'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['manhua'].result.source === 'live' ? '🟢 LIVE' : endpoints['manhua'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['manhua'].result && endpoints['manhua'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['manhua'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manhua': { ...prev['manhua'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['manhua'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'manhua': { ...prev['manhua'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual poster grid */}
                          {endpoints['manhua'].result && (
                            endpoints['manhua'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['manhua'].result, null, 2)}</code>
                              </pre>
                            ) : (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['manhua'].result.data.map((manhua, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={manhua.image} alt={manhua.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{manhua.type_info}</span>
                                        {manhua.updated_label && (
                                          <span className="sb-badge-type ona" style={{ backgroundColor: 'var(--indigo)' }}>{manhua.updated_label}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={manhua.title}>{manhua.title}</h4>
                                        <div style={{ marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>{manhua.stats}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('manhua')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['manhua'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'manhua': { ...prev['manhua'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['manhua'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['manhua'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['manhua'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['manhua'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['manhua'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['manhua'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['manhua'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('manhua')[endpoints['manhua'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('manhua')[endpoints['manhua'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/komiku/detail */}
                {matchesSearchDetailKomiku && (
                  <div className={`ep-card ${endpoints['detail'].open ? 'open' : ''}`} id="komiku-detail">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('detail')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/detail</span>
                      <span className="ep-label">Detail Lengkap Komik</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['detail'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil detail lengkap komik (judul, alternative title, gambar cover, tipe, konsep/tema, author, status, rating, jumlah pembaca, cara baca, sinopsis, daftar genre, dan daftar chapter) secara real-time berdasarkan URL halaman manga di komiku.org.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>link</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— URL halaman komik di komiku.org (harus diawali dengan https://komiku.org/manga/)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="https://komiku.org/manga/nama-komik/"
                                value={endpoints['detail'].linkInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'detail': { ...prev['detail'], linkInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-detail-komiku"
                              onClick={() => handleExecute('detail')}
                              disabled={endpoints['detail'].loading}
                            >
                              <span>{endpoints['detail'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['detail'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['detail'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['detail'].status} {endpoints['detail'].status === 200 ? 'OK' : 'Error'} {endpoints['detail'].time ? `(${endpoints['detail'].time} ms)` : ''}</span>

                              {endpoints['detail'].result?.source && (
                                <span className={`src-badge ${endpoints['detail'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['detail'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['detail'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['detail'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['detail'].result.source === 'live' ? '🟢 LIVE' : endpoints['detail'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['detail'].result && endpoints['detail'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['detail'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'detail': { ...prev['detail'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['detail'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'detail': { ...prev['detail'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual detail preview */}
                          {endpoints['detail'].result && (
                            endpoints['detail'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['detail'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['detail'].result.data ? (
                              <div className="exec-media">
                                <div className="detail-preview">
                                  <div className="detail-top" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                    {endpoints['detail'].result.data.image && (
                                      <div className="detail-poster" style={{ flexShrink: 0 }}>
                                        <img
                                          src={endpoints['detail'].result.data.image}
                                          alt={endpoints['detail'].result.data.title}
                                          style={{ width: '160px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                          onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }}
                                        />
                                      </div>
                                    )}
                                    <div className="detail-info" style={{ flex: 1, minWidth: '200px' }}>
                                      <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', color: 'var(--text)' }}>{endpoints['detail'].result.data.title}</h3>
                                      {endpoints['detail'].result.data.alternative_title && (
                                        <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--muted)', fontStyle: 'italic' }}>{endpoints['detail'].result.data.alternative_title}</p>
                                      )}

                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px', marginTop: '12px', fontSize: '0.78rem' }}>
                                        {endpoints['detail'].result.data.type && (
                                          <div><span style={{ color: 'var(--muted)' }}>Tipe:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.type}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.concept && (
                                          <div><span style={{ color: 'var(--muted)' }}>Tema:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.concept}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.author && (
                                          <div><span style={{ color: 'var(--muted)' }}>Author:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.author}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.status && (
                                          <div><span style={{ color: 'var(--muted)' }}>Status:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.status}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.rating && (
                                          <div><span style={{ color: 'var(--muted)' }}>Rating:</span> <strong style={{ color: '#f59e0b' }}>⭐ {endpoints['detail'].result.data.rating}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.views && (
                                          <div><span style={{ color: 'var(--muted)' }}>Pembaca:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.views}</strong></div>
                                        )}
                                        {endpoints['detail'].result.data.reading_direction && (
                                          <div><span style={{ color: 'var(--muted)' }}>Cara Baca:</span> <strong style={{ color: 'var(--text)' }}>{endpoints['detail'].result.data.reading_direction}</strong></div>
                                        )}
                                      </div>

                                      {endpoints['detail'].result.data.genres && endpoints['detail'].result.data.genres.length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '12px' }}>
                                          {endpoints['detail'].result.data.genres.map((g, i) => (
                                            <span key={i} style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border)', color: 'var(--muted)', backgroundColor: 'var(--card)' }}>{g}</span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {endpoints['detail'].result.data.synopsis && (
                                    <div style={{ marginTop: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px', textTransform: 'uppercase' }}>Sinopsis</div>
                                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.6 }}>{endpoints['detail'].result.data.synopsis}</p>
                                    </div>
                                  )}

                                  {endpoints['detail'].result.data.chapters && endpoints['detail'].result.data.chapters.length > 0 && (
                                    <div style={{ marginTop: '16px' }}>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase' }}>Daftar Chapter ({endpoints['detail'].result.data.chapters.length})</div>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                                        {endpoints['detail'].result.data.chapters.map((ch, idx) => (
                                          <a
                                            key={idx}
                                            href={ch.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)', textDecoration: 'none', color: 'inherit' }}
                                            className="chapter-list-item"
                                          >
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--blue2)' }}>{ch.name}</span>
                                            {ch.release_date && (
                                              <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{ch.release_date}</span>
                                            )}
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('detail')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['detail'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'detail': { ...prev['detail'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['detail'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['detail'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['detail'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['detail'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['detail'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['detail'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['detail'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('detail')[endpoints['detail'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('detail')[endpoints['detail'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/komiku/chapter */}
                {matchesSearchChapter && (
                  <div className={`ep-card ${endpoints['chapter'].open ? 'open' : ''}`} id="komiku-chapter">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('chapter')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/chapter</span>
                      <span className="ep-label">Baca Chapter Komik</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['chapter'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil daftar gambar halaman komik (isi chapter), judul chapter, judul seri komik, link komik, dan link navigasi chapter sebelumnya/berikutnya secara real-time dari komiku.org.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>link</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— URL halaman baca chapter di komiku.org (harus diawali dengan https://komiku.org/ dan berupa halaman chapter)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="https://komiku.org/nama-komik-chapter-xx/"
                                value={endpoints['chapter'].linkInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'chapter': { ...prev['chapter'], linkInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-chapter-komiku"
                              onClick={() => handleExecute('chapter')}
                              disabled={endpoints['chapter'].loading}
                            >
                              <span>{endpoints['chapter'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['chapter'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['chapter'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['chapter'].status} {endpoints['chapter'].status === 200 ? 'OK' : 'Error'} {endpoints['chapter'].time ? `(${endpoints['chapter'].time} ms)` : ''}</span>

                              {endpoints['chapter'].result?.source && (
                                <span className={`src-badge ${endpoints['chapter'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['chapter'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['chapter'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['chapter'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['chapter'].result.source === 'live' ? '🟢 LIVE' : endpoints['chapter'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['chapter'].result && endpoints['chapter'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['chapter'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'chapter': { ...prev['chapter'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['chapter'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'chapter': { ...prev['chapter'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual chapter preview */}
                          {endpoints['chapter'].result && (
                            endpoints['chapter'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['chapter'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['chapter'].result.data ? (
                              <div className="exec-media">
                                <div className="detail-preview">
                                  <div style={{ marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                                    <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', color: 'var(--text)' }}>
                                      {endpoints['chapter'].result.data.title || endpoints['chapter'].result.data.chapter_name}
                                    </h3>
                                    {endpoints['chapter'].result.data.series_title && (
                                      <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--muted)' }}>
                                        Seri: <strong style={{ color: 'var(--text)' }}>{endpoints['chapter'].result.data.series_title}</strong>
                                      </p>
                                    )}

                                    {/* Chapter Navigation Buttons */}
                                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                                      {endpoints['chapter'].result.data.prev_chapter_link && (
                                        <button
                                          className="btn small"
                                          onClick={() => setEndpoints(prev => ({
                                            ...prev,
                                            'chapter': { ...prev['chapter'], linkInput: endpoints['chapter'].result.data.prev_chapter_link }
                                          }))}
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                                        >
                                          ◀ Prev Chapter
                                        </button>
                                      )}
                                      {endpoints['chapter'].result.data.series_link && (
                                        <a
                                          href={endpoints['chapter'].result.data.series_link}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="btn small"
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                                        >
                                          🗂️ Daftar Chapter
                                        </a>
                                      )}
                                      {endpoints['chapter'].result.data.next_chapter_link && (
                                        <button
                                          className="btn small"
                                          onClick={() => setEndpoints(prev => ({
                                            ...prev,
                                            'chapter': { ...prev['chapter'], linkInput: endpoints['chapter'].result.data.next_chapter_link }
                                          }))}
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}
                                        >
                                          Next Chapter ▶
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Chapter Images Viewer */}
                                  {endpoints['chapter'].result.data.images && endpoints['chapter'].result.data.images.length > 0 ? (
                                    <div>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase' }}>Halaman Gambar ({endpoints['chapter'].result.data.images.length})</div>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '500px', overflowY: 'auto', paddingRight: '4px', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px', backgroundColor: 'var(--bg)' }}>
                                        {endpoints['chapter'].result.data.images.map((imgUrl, idx) => (
                                          <div key={idx} style={{ textAlign: 'center', position: 'relative' }}>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginBottom: '4px' }}>Halaman {idx + 1}</div>
                                            <img
                                              src={imgUrl}
                                              alt={`Halaman ${idx + 1}`}
                                              style={{ maxWidth: '100%', height: 'auto', borderRadius: '4px', border: '1px solid var(--border)' }}
                                              onError={(e) => { e.target.src = 'https://via.placeholder.com/600x800?text=Gagal+Memuat+Gambar'; }}
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ) : (
                                    <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Tidak ada gambar yang ditemukan untuk chapter ini.</p>
                                  )}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('chapter')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['chapter'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'chapter': { ...prev['chapter'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['chapter'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['chapter'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['chapter'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['chapter'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['chapter'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['chapter'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['chapter'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('chapter')[endpoints['chapter'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('chapter')[endpoints['chapter'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/komiku/search */}
                {matchesSearchSearchKomiku && (
                  <div className={`ep-card ${endpoints['search'].open ? 'open' : ''}`} id="komiku-search">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('search')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/komiku/search</span>
                      <span className="ep-label">Pencarian Komik</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['search'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Melakukan pencarian manga/manhwa/manhua secara real-time berdasarkan kata kunci nama komik dari komiku.org.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>q</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Kata kunci pencarian (bisa juga menggunakan parameter "query" atau "s")</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>post_type</code>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>optional</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Tipe konten pencarian (default: manga)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Query:</span>
                              <input
                                type="text"
                                className="input"
                                placeholder="Tensei Shitara Slime Datta Ken"
                                value={endpoints['search'].queryInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'search': { ...prev['search'], queryInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-search-komiku"
                              onClick={() => handleExecute('search')}
                              disabled={endpoints['search'].loading}
                            >
                              <span>{endpoints['search'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['search'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['search'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['search'].status} {endpoints['search'].status === 200 ? 'OK' : 'Error'} {endpoints['search'].time ? `(${endpoints['search'].time} ms)` : ''}</span>

                              {endpoints['search'].result?.source && (
                                <span className={`src-badge ${endpoints['search'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['search'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['search'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['search'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['search'].result.source === 'live' ? '🟢 LIVE' : endpoints['search'].result.source.toUpperCase()}
                                </span>
                              )}

                              {/* Inner tabs inside sandbox response */}
                              {endpoints['search'].result && endpoints['search'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['search'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'search': { ...prev['search'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['search'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'search': { ...prev['search'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual search preview */}
                          {endpoints['search'].result && (
                            endpoints['search'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['search'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['search'].result.data ? (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['search'].result.data.map((manga, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={manga.image} alt={manga.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">{manga.type_info}</span>
                                        {manga.updated_label && (
                                          <span className="sb-badge-type ona" style={{ backgroundColor: 'var(--indigo)' }}>{manga.updated_label}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={manga.title}>{manga.title}</h4>
                                        <div style={{ marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>{manga.stats}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('search')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['search'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'search': { ...prev['search'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['search'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['search'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['search'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['search'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['search'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['search'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['search'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('search')[endpoints['search'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('search')[endpoints['search'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Webtoons Section */}
            {totalWebtoonsVisible > 0 && (
              <div className="cat-section" id="cat-webtoons" style={{ marginTop: '32px' }}>
                <div className="cat-hd">
                  <span className="cat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--blue2)', borderColor: 'rgba(99, 102, 241, 0.2)' }}>WT</span>
                  <span className="cat-name">Webtoons / ウェブトゥーン</span>
                  <span className="cat-count">{totalWebtoonsVisible} endpoint{totalWebtoonsVisible > 1 ? 's' : ''}</span>
                </div>

                {/* CARD: /api/webtoons/trending */}
                {matchesSearchWebtoonsTrending && (
                  <div className={`ep-card ${endpoints['webtoons-trending'].open ? 'open' : ''}`} id="webtoons-trending">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-trending')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/trending</span>
                      <span className="ep-label">Webtoon Terpopuler/Trending</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['webtoons-trending'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil ranking judul webtoon terpopuler/trending secara real-time dari website resmi Webtoons Indonesia (ranking trending).
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: 0 }}>Endpoint ini tidak memerlukan parameter query tambahan.</p>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-trending-webtoons"
                              onClick={() => handleExecute('webtoons-trending')}
                              disabled={endpoints['webtoons-trending'].loading}
                            >
                              <span>{endpoints['webtoons-trending'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['webtoons-trending'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-trending'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-trending'].status} {endpoints['webtoons-trending'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-trending'].time ? `(${endpoints['webtoons-trending'].time} ms)` : ''}</span>

                              {endpoints['webtoons-trending'].result?.source && (
                                <span className={`src-badge ${endpoints['webtoons-trending'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['webtoons-trending'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['webtoons-trending'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['webtoons-trending'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['webtoons-trending'].result.source === 'live' ? '🟢 LIVE' : endpoints['webtoons-trending'].result.source.toUpperCase()}
                                </span>
                              )}

                              {endpoints['webtoons-trending'].result && endpoints['webtoons-trending'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-trending'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-trending': { ...prev['webtoons-trending'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-trending'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-trending': { ...prev['webtoons-trending'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual preview */}
                          {endpoints['webtoons-trending'].result && (
                            endpoints['webtoons-trending'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-trending'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-trending'].result.data ? (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['webtoons-trending'].result.data.map((item, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={item.image} alt={item.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">Rank {item.rank}</span>
                                        {item.trend_change && item.trend_change !== '0' && (
                                          <span className="sb-badge-type ona" style={{
                                            backgroundColor: item.trend_change.startsWith('+') ? '#10b981' : '#ef4444',
                                            color: '#fff',
                                            fontWeight: 'bold'
                                          }}>
                                            {item.trend_change}
                                          </span>
                                        )}
                                        {item.badge && (
                                          <span className="sb-badge-type tv" style={{ backgroundColor: 'var(--cyan)' }}>{item.badge}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={item.title}>{item.title}</h4>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>
                                          <span>{item.genre}</span>
                                          <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>❤️ {item.likes}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-trending')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-trending'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-trending': { ...prev['webtoons-trending'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-trending'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-trending'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-trending')[endpoints['webtoons-trending'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-trending')[endpoints['webtoons-trending'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/popular */}
                {matchesSearchWebtoonsPopular && (
                  <div className={`ep-card ${endpoints['webtoons-popular'].open ? 'open' : ''}`} id="webtoons-popular">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-popular')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/popular</span>
                      <span className="ep-label">Webtoon Terpopuler Lengkap</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['webtoons-popular'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil ranking popularitas komik/webtoon secara real-time dari LINE Webtoons Indonesia.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: 0 }}>Endpoint ini tidak memerlukan parameter query tambahan.</p>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-popular-webtoons"
                              onClick={() => handleExecute('webtoons-popular')}
                              disabled={endpoints['webtoons-popular'].loading}
                            >
                              <span>{endpoints['webtoons-popular'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['webtoons-popular'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-popular'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-popular'].status} {endpoints['webtoons-popular'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-popular'].time ? `(${endpoints['webtoons-popular'].time} ms)` : ''}</span>

                              {endpoints['webtoons-popular'].result?.source && (
                                <span className={`src-badge ${endpoints['webtoons-popular'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['webtoons-popular'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['webtoons-popular'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['webtoons-popular'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['webtoons-popular'].result.source === 'live' ? '🟢 LIVE' : endpoints['webtoons-popular'].result.source.toUpperCase()}
                                </span>
                              )}

                              {endpoints['webtoons-popular'].result && endpoints['webtoons-popular'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-popular'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-popular': { ...prev['webtoons-popular'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-popular'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-popular': { ...prev['webtoons-popular'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual preview */}
                          {endpoints['webtoons-popular'].result && (
                            endpoints['webtoons-popular'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-popular'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-popular'].result.data ? (
                              <div className="exec-media">
                                <div className="sb-visual-grid">
                                  {endpoints['webtoons-popular'].result.data.map((item, idx) => (
                                    <div className="sb-visual-card" key={idx}>
                                      <div className="sb-card-img-wrap">
                                        <img src={item.image} alt={item.title} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x300?text=No+Image'; }} />
                                        <span className="sb-badge-ep">Rank {item.rank}</span>
                                        {item.trend_change && item.trend_change !== '0' && (
                                          <span className="sb-badge-type ona" style={{
                                            backgroundColor: item.trend_change.startsWith('+') ? '#10b981' : '#ef4444',
                                            color: '#fff',
                                            fontWeight: 'bold'
                                          }}>
                                            {item.trend_change}
                                          </span>
                                        )}
                                        {item.badge && (
                                          <span className="sb-badge-type tv" style={{ backgroundColor: 'var(--cyan)' }}>{item.badge}</span>
                                        )}
                                      </div>
                                      <div className="sb-card-body">
                                        <h4 className="sb-card-title" title={item.title}>{item.title}</h4>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', fontSize: '0.65rem', color: 'var(--muted)' }}>
                                          <span>{item.genre}</span>
                                          <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>❤️ {item.likes}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-popular')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-popular'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-popular': { ...prev['webtoons-popular'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-popular'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-popular'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-popular')[endpoints['webtoons-popular'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-popular')[endpoints['webtoons-popular'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/detail */}
                {matchesSearchWebtoonsDetail && (
                  <div className={`ep-card ${endpoints['webtoons-detail'].open ? 'open' : ''}`} id="webtoons-detail">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-detail')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/detail</span>
                      <span className="ep-label">Daftar Episode Webtoon</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['webtoons-detail'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil informasi lengkap webtoon (judul, genre, author, thumbnail) beserta daftar episode secara real-time dari halaman daftar episode LINE Webtoons Indonesia.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>link</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— URL halaman daftar episode webtoon di webtoons.com (contoh: https://www.webtoons.com/id/romance/nama/list?title_no=XXXXX)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="https://www.webtoons.com/id/romance/nama-komik/list?title_no=XXXXX"
                                value={endpoints['webtoons-detail'].linkInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'webtoons-detail': { ...prev['webtoons-detail'], linkInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-detail-webtoons"
                              onClick={() => handleExecute('webtoons-detail')}
                              disabled={endpoints['webtoons-detail'].loading}
                            >
                              <span>{endpoints['webtoons-detail'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['webtoons-detail'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-detail'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-detail'].status} {endpoints['webtoons-detail'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-detail'].time ? `(${endpoints['webtoons-detail'].time} ms)` : ''}</span>

                              {endpoints['webtoons-detail'].result?.source && (
                                <span className={`src-badge ${endpoints['webtoons-detail'].result.source}`} style={{
                                  fontSize: '0.65rem',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontWeight: 600,
                                  backgroundColor: endpoints['webtoons-detail'].result.source === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                  color: endpoints['webtoons-detail'].result.source === 'live' ? '#10b981' : '#f59e0b',
                                  border: `1px solid ${endpoints['webtoons-detail'].result.source === 'live' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                                }}>
                                  {endpoints['webtoons-detail'].result.source === 'live' ? '🟢 LIVE' : endpoints['webtoons-detail'].result.source.toUpperCase()}
                                </span>
                              )}

                              {endpoints['webtoons-detail'].result && endpoints['webtoons-detail'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-detail'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-detail': { ...prev['webtoons-detail'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-detail'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-detail': { ...prev['webtoons-detail'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual preview */}
                          {endpoints['webtoons-detail'].result && (
                            endpoints['webtoons-detail'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-detail'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-detail'].result.data ? (
                              <div className="exec-media">
                                <div className="detail-preview">
                                  {/* Series header */}
                                  <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', alignItems: 'flex-start' }}>
                                    {endpoints['webtoons-detail'].result.data.thumbnail && (
                                      <img
                                        src={endpoints['webtoons-detail'].result.data.thumbnail}
                                        alt={endpoints['webtoons-detail'].result.data.title}
                                        style={{ width: '80px', flexShrink: 0, borderRadius: '8px', border: '1px solid var(--border)' }}
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/80x120?text=No+Image'; }}
                                      />
                                    )}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <h3 style={{ margin: '0 0 6px', fontSize: '1rem', color: 'var(--text)', lineHeight: 1.3 }}>
                                        {endpoints['webtoons-detail'].result.data.title}
                                      </h3>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--cyan2)', marginBottom: '6px', fontWeight: 600 }}>
                                        {endpoints['webtoons-detail'].result.data.genre}
                                      </div>
                                      {endpoints['webtoons-detail'].result.data.authors?.length > 0 && (
                                        <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                                          {endpoints['webtoons-detail'].result.data.authors.map((a, i) => (
                                            <span key={i}>
                                              {a.role && <span style={{ opacity: 0.7 }}>{a.role}: </span>}
                                              <strong style={{ color: 'var(--text)' }}>{a.name}</strong>
                                              {i < endpoints['webtoons-detail'].result.data.authors.length - 1 && <span style={{ margin: '0 6px', opacity: 0.4 }}>·</span>}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                      <div style={{ marginTop: '8px', fontSize: '0.7rem', color: 'var(--muted)' }}>
                                        {endpoints['webtoons-detail'].result.data.total_episodes} episode terpampang · Halaman {endpoints['webtoons-detail'].result.data.current_page}/{endpoints['webtoons-detail'].result.data.total_pages}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Episode list */}
                                  {endpoints['webtoons-detail'].result.data.episodes?.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto', paddingRight: '4px' }}>
                                      {endpoints['webtoons-detail'].result.data.episodes.map((ep, idx) => (
                                        <a
                                          key={idx}
                                          href={ep.link}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', textDecoration: 'none', transition: 'border-color 0.2s' }}
                                        >
                                          <img
                                            src={ep.thumbnail}
                                            alt={ep.title}
                                            style={{ width: '60px', height: '57px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/60x57?text=Ep'; }}
                                          />
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                              {ep.title}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '3px' }}>
                                              {ep.date}
                                            </div>
                                          </div>
                                          <div style={{ fontSize: '0.7rem', color: '#ef4444', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '3px' }}>
                                            ❤️ {ep.likes}
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  ) : (
                                    <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Tidak ada episode yang ditemukan.</p>
                                  )}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-detail')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-detail'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-detail': { ...prev['webtoons-detail'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-detail'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-detail'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-detail')[endpoints['webtoons-detail'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-detail')[endpoints['webtoons-detail'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/reading */}
                {matchesSearchWebtoonsReading && (
                  <div className={`ep-card ${endpoints['webtoons-reading'].open ? 'open' : ''}`} id="webtoons-reading">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-reading')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/reading</span>
                      <span className="ep-label">Baca Episode Webtoon</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    {/* Accordion Body */}
                    <div className="ep-body" style={{ display: endpoints['webtoons-reading'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil semua gambar panel komik dari halaman viewer episode webtoon secara real-time, beserta informasi seri, judul episode, dan navigasi episode sebelumnya/berikutnya.
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>link</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— URL halaman viewer episode di webtoons.com (contoh: https://www.webtoons.com/id/romance/nama/episode-1/viewer?title_no=XXXXX&episode_no=1)</span>
                          </div>
                        </div>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="https://www.webtoons.com/id/romance/nama/episode-1/viewer?title_no=XXXXX&episode_no=1"
                                value={endpoints['webtoons-reading'].linkInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'webtoons-reading': { ...prev['webtoons-reading'], linkInput: e.target.value } }))}
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-reading-webtoons"
                              onClick={() => handleExecute('webtoons-reading')}
                              disabled={endpoints['webtoons-reading'].loading}
                            >
                              <span>{endpoints['webtoons-reading'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status metadata */}
                          {endpoints['webtoons-reading'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-reading'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-reading'].status} {endpoints['webtoons-reading'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-reading'].time ? `(${endpoints['webtoons-reading'].time} ms)` : ''}</span>

                              {endpoints['webtoons-reading'].result && endpoints['webtoons-reading'].result.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-reading'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-reading': { ...prev['webtoons-reading'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-reading'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-reading': { ...prev['webtoons-reading'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Outputs: JSON or visual reader preview */}
                          {endpoints['webtoons-reading'].result && (
                            endpoints['webtoons-reading'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-reading'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-reading'].result.data ? (
                              <div className="exec-media">
                                <div className="detail-preview">
                                  {/* Episode header & navigation */}
                                  <div style={{ marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
                                    <h3 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--text)' }}>
                                      {endpoints['webtoons-reading'].result.data.episode_title}
                                    </h3>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--cyan2)', marginBottom: '10px' }}>
                                      {endpoints['webtoons-reading'].result.data.series_title}
                                      {endpoints['webtoons-reading'].result.data.authors?.length > 0 && (
                                        <span style={{ color: 'var(--muted)', marginLeft: '8px' }}>· {endpoints['webtoons-reading'].result.data.authors.join(', ')}</span>
                                      )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                      {endpoints['webtoons-reading'].result.data.prev_episode_link && (
                                        <button
                                          className="btn small"
                                          onClick={() => setEndpoints(prev => ({
                                            ...prev,
                                            'webtoons-reading': { ...prev['webtoons-reading'], linkInput: endpoints['webtoons-reading'].result.data.prev_episode_link }
                                          }))}
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                                        >
                                          ◀ Episode Sebelumnya
                                        </button>
                                      )}
                                      {endpoints['webtoons-reading'].result.data.series_link && (
                                        <a
                                          href={endpoints['webtoons-reading'].result.data.series_link}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                                        >
                                          📋 Daftar Episode
                                        </a>
                                      )}
                                      {endpoints['webtoons-reading'].result.data.next_episode_link && (
                                        <button
                                          className="btn small"
                                          onClick={() => setEndpoints(prev => ({
                                            ...prev,
                                            'webtoons-reading': { ...prev['webtoons-reading'], linkInput: endpoints['webtoons-reading'].result.data.next_episode_link }
                                          }))}
                                          style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}
                                        >
                                          Episode Selanjutnya ►
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Image reader */}
                                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '8px', fontWeight: 600 }}>
                                    {endpoints['webtoons-reading'].result.data.total_images} PANEL GAMBAR
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0', maxHeight: '600px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: '#111' }}>
                                    {endpoints['webtoons-reading'].result.data.images.map((imgUrl, idx) => (
                                      <img
                                        key={idx}
                                        src={imgUrl}
                                        alt={`Panel ${idx + 1}`}
                                        style={{ width: '100%', display: 'block' }}
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-reading')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-reading'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-reading': { ...prev['webtoons-reading'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-reading'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-reading'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-reading')[endpoints['webtoons-reading'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-reading')[endpoints['webtoons-reading'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/schedule */}
                {matchesSearchWebtoonsSchedule2 && (
                  <div className={`ep-card ${endpoints['webtoons-schedule'].open ? 'open' : ''}`} id="webtoons-schedule">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-schedule')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/schedule</span>
                      <span className="ep-label">Jadwal Update Webtoon (7 Hari)</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    <div className="ep-body" style={{ display: endpoints['webtoons-schedule'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil jadwal update harian LINE Webtoons Indonesia untuk semua 7 hari sekaligus (Senin–Minggu). Setiap hari berisi daftar webtoon lengkap dengan thumbnail, genre, jumlah like, dan status badge.
                        </p>

                        {/* Execute request Sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-schedule-webtoons"
                              onClick={() => handleExecute('webtoons-schedule')}
                              disabled={endpoints['webtoons-schedule'].loading}
                            >
                              <span>{endpoints['webtoons-schedule'].loading ? 'Loading (fetching 7 days)...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status */}
                          {endpoints['webtoons-schedule'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-schedule'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-schedule'].status} {endpoints['webtoons-schedule'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-schedule'].time ? `(${endpoints['webtoons-schedule'].time} ms)` : ''}</span>

                              {endpoints['webtoons-schedule'].result?.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-schedule'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-schedule': { ...prev['webtoons-schedule'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-schedule'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-schedule': { ...prev['webtoons-schedule'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Output */}
                          {endpoints['webtoons-schedule'].result && (
                            endpoints['webtoons-schedule'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-schedule'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-schedule'].result.data ? (
                              <div className="exec-media">
                                {/* Day selector tabs */}
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', flexWrap: 'wrap' }}>
                                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => {
                                    const dayData = endpoints['webtoons-schedule'].result.data[day];
                                    const isSelected = endpoints['webtoons-schedule'].previewDay === day;
                                    return (
                                      <button
                                        key={day}
                                        onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-schedule': { ...prev['webtoons-schedule'], previewDay: day } }))}
                                        style={{
                                          padding: '5px 10px',
                                          fontSize: '0.7rem',
                                          fontWeight: 700,
                                          borderRadius: '6px',
                                          border: '1px solid var(--border)',
                                          cursor: 'pointer',
                                          backgroundColor: isSelected ? 'var(--cyan2)' : 'var(--bg)',
                                          color: isSelected ? '#0f172a' : 'var(--muted)',
                                          transition: 'all 0.15s'
                                        }}
                                      >
                                        {dayData?.day_abbr || day.slice(0, 3).toUpperCase()}
                                        <span style={{ marginLeft: '4px', opacity: 0.7 }}>({dayData?.total || 0})</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Day label */}
                                {(() => {
                                  const selectedDay = endpoints['webtoons-schedule'].previewDay || 'monday';
                                  const dayData = endpoints['webtoons-schedule'].result.data[selectedDay];
                                  if (!dayData) return null;
                                  return (
                                    <div>
                                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '10px', fontWeight: 600 }}>
                                        {dayData.day_name.toUpperCase()} — {dayData.total} serial
                                      </div>
                                      <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                                        gap: '10px',
                                        maxHeight: '500px',
                                        overflowY: 'auto',
                                        paddingRight: '4px'
                                      }}>
                                        {dayData.webtoons.map((wt, idx) => (
                                          <a
                                            key={idx}
                                            href={wt.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ textDecoration: 'none', display: 'block', position: 'relative' }}
                                          >
                                            <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                              <img
                                                src={wt.thumbnail}
                                                alt={wt.title}
                                                style={{ width: '100%', aspectRatio: '192/249', objectFit: 'cover', display: 'block' }}
                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/96x124?text=N/A'; }}
                                              />
                                              {wt.badge && (
                                                <span style={{
                                                  position: 'absolute',
                                                  top: '4px',
                                                  left: '4px',
                                                  fontSize: '0.55rem',
                                                  fontWeight: 700,
                                                  padding: '2px 5px',
                                                  borderRadius: '3px',
                                                  backgroundColor: wt.badge === 'new' ? '#22c55e' : '#3b82f6',
                                                  color: '#fff'
                                                }}>
                                                  {wt.badge === 'new' ? 'BARU' : 'UP'}
                                                </span>
                                              )}
                                            </div>
                                            <div style={{ marginTop: '4px' }}>
                                              <div style={{ fontSize: '0.65rem', color: 'var(--cyan2)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wt.genre}</div>
                                              <div style={{ fontSize: '0.68rem', color: 'var(--text)', fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{wt.title}</div>
                                              <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: '2px' }}>❤️ {wt.likes}</div>
                                            </div>
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-schedule')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-schedule'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-schedule': { ...prev['webtoons-schedule'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-schedule'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-schedule')[endpoints['webtoons-schedule'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-schedule')[endpoints['webtoons-schedule'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/search */}
                {matchesSearchWebtoonsSearch && (
                  <div className={`ep-card ${endpoints['webtoons-search'].open ? 'open' : ''}`} id="webtoons-search">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-search')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/search</span>
                      <span className="ep-label">Pencarian Webtoon</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    <div className="ep-body" style={{ display: endpoints['webtoons-search'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mencari webtoon berdasarkan kata kunci di LINE Webtoons Indonesia (hanya komik resmi/Original).
                        </p>

                        {/* Parameter info */}
                        <div className="param-box" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--card)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Query Parameters</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <code style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'var(--bg)', color: 'var(--cyan2)', border: '1px solid var(--border)' }}>q</code>
                            <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>required</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>— Kata kunci pencarian judul atau kreator webtoon</span>
                          </div>
                        </div>

                        {/* Execute sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                className="input"
                                placeholder="Cari judul atau kreator..."
                                value={endpoints['webtoons-search'].queryInput}
                                onChange={(e) => setEndpoints(prev => ({ ...prev, 'webtoons-search': { ...prev['webtoons-search'], queryInput: e.target.value } }))}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleExecute('webtoons-search'); }}
                                style={{ flex: 1, minWidth: '160px', fontSize: '0.8rem', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
                              />
                            </div>
                            <button
                              className="exec-btn"
                              id="btn-execute-search-webtoons"
                              onClick={() => handleExecute('webtoons-search')}
                              disabled={endpoints['webtoons-search'].loading}
                            >
                              <span>{endpoints['webtoons-search'].loading ? 'Mencari...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status */}
                          {endpoints['webtoons-search'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-search'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-search'].status} {endpoints['webtoons-search'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-search'].time ? `(${endpoints['webtoons-search'].time} ms)` : ''}</span>

                              {endpoints['webtoons-search'].result?.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-search'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-search': { ...prev['webtoons-search'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-search'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-search': { ...prev['webtoons-search'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Result output */}
                          {endpoints['webtoons-search'].result && (
                            endpoints['webtoons-search'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-search'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-search'].result.data ? (
                              <div className="exec-media">
                                {/* Summary */}
                                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '12px' }}>
                                  Hasil pencarian: <strong style={{ color: 'var(--cyan2)' }}>"{endpoints['webtoons-search'].result.keyword}"</strong>
                                  {' — '}{endpoints['webtoons-search'].result.total_items || (endpoints['webtoons-search'].result.data?.length || 0)} total
                                </div>

                                {/* ORIGINAL list directly without sections/badges */}
                                {Array.isArray(endpoints['webtoons-search'].result.data) && endpoints['webtoons-search'].result.data.length > 0 && (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '10px' }}>
                                    {endpoints['webtoons-search'].result.data.map((wt, idx) => (
                                      <a key={idx} href={wt.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
                                        <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                          <img
                                            src={wt.thumbnail}
                                            alt={wt.title}
                                            style={{ width: '100%', aspectRatio: '192/249', objectFit: 'cover', display: 'block' }}
                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/96x124?text=N/A'; }}
                                          />
                                          {wt.badge && (
                                            <span style={{ position: 'absolute', top: '4px', left: '4px', fontSize: '0.55rem', fontWeight: 700, padding: '2px 5px', borderRadius: '3px', backgroundColor: wt.badge === 'new' ? '#22c55e' : '#3b82f6', color: '#fff' }}>
                                              {wt.badge === 'new' ? 'BARU' : 'UP'}
                                            </span>
                                          )}
                                        </div>
                                        <div style={{ marginTop: '4px' }}>
                                          <div style={{ fontSize: '0.68rem', color: 'var(--text)', fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{wt.title}</div>
                                          <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wt.author}</div>
                                          <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: '1px' }}>{wt.view_count}</div>
                                        </div>
                                      </a>
                                    ))}
                                  </div>
                                )}

                                {(!endpoints['webtoons-search'].result.data || endpoints['webtoons-search'].result.data.length === 0) && (
                                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center', padding: '20px 0' }}>Tidak ada hasil yang ditemukan untuk kata kunci ini.</p>
                                )}
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-search')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-search'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-search': { ...prev['webtoons-search'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-search'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-search'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-search')[endpoints['webtoons-search'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-search')[endpoints['webtoons-search'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                {/* CARD: /api/webtoons/completed */}
                {matchesSearchWebtoonsCompleted && (
                  <div className={`ep-card ${endpoints['webtoons-completed'].open ? 'open' : ''}`} id="webtoons-completed">
                    <div className="ep-header" onClick={() => toggleEndpointOpen('webtoons-completed')}>
                      <span className="ep-method">GET</span>
                      <span className="ep-path">/api/webtoons/completed</span>
                      <span className="ep-label">Webtoon Tamat (Completed)</span>
                      <span className="ep-chev">▼</span>
                    </div>

                    <div className="ep-body" style={{ display: endpoints['webtoons-completed'].open ? 'block' : 'none' }}>
                      <div className="ep-body-inner">
                        <p className="ep-desc">
                          Mengambil daftar lengkap webtoon yang sudah tamat (Completed) dari LINE Webtoons Indonesia secara real-time.
                        </p>

                        {/* Execute sandbox */}
                        <div className="exec-box">
                          <div className="exec-hd">
                            <div className="exec-hd-dot"></div>
                            <span className="exec-hd-txt">Execute Request</span>
                          </div>
                          <div className="exec-inner">
                            <button
                              className="exec-btn"
                              id="btn-execute-completed-webtoons"
                              onClick={() => handleExecute('webtoons-completed')}
                              disabled={endpoints['webtoons-completed'].loading}
                            >
                              <span>{endpoints['webtoons-completed'].loading ? 'Loading...' : 'Execute'}</span>
                            </button>
                          </div>

                          {/* Response status */}
                          {endpoints['webtoons-completed'].status && (
                            <div className="exec-status" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div className={`exec-status-dot ${endpoints['webtoons-completed'].status === 200 ? 'dot-green' : 'dot-red'}`}></div>
                              <span>Status: {endpoints['webtoons-completed'].status} {endpoints['webtoons-completed'].status === 200 ? 'OK' : 'Error'} {endpoints['webtoons-completed'].time ? `(${endpoints['webtoons-completed'].time} ms)` : ''}</span>

                              {endpoints['webtoons-completed'].result?.data && (
                                <div className="res-tabs-wrapper" style={{ marginLeft: 'auto' }}>
                                  <button className={`res-tab-btn ${endpoints['webtoons-completed'].activeResTab === 'json' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-completed': { ...prev['webtoons-completed'], activeResTab: 'json' } }))}>JSON</button>
                                  <button className={`res-tab-btn ${endpoints['webtoons-completed'].activeResTab === 'preview' ? 'active' : ''}`} onClick={() => setEndpoints(prev => ({ ...prev, 'webtoons-completed': { ...prev['webtoons-completed'], activeResTab: 'preview' } }))}>Preview</button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Result output */}
                          {endpoints['webtoons-completed'].result && (
                            endpoints['webtoons-completed'].activeResTab === 'json' ? (
                              <pre className="exec-result">
                                <code>{JSON.stringify(endpoints['webtoons-completed'].result, null, 2)}</code>
                              </pre>
                            ) : endpoints['webtoons-completed'].result.data ? (
                              <div className="exec-media">
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '12px' }}>
                                  {endpoints['webtoons-completed'].result.data.map((wt, idx) => (
                                    <a key={idx} href={wt.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
                                      <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                        <img
                                          src={wt.thumbnail}
                                          alt={wt.title}
                                          style={{ width: '100%', aspectRatio: '192/249', objectFit: 'cover', display: 'block' }}
                                          onError={(e) => { e.target.src = 'https://via.placeholder.com/96x124?text=N/A'; }}
                                        />
                                        {wt.badge && (
                                          <span style={{ position: 'absolute', top: '4px', left: '4px', fontSize: '0.55rem', fontWeight: 700, padding: '2px 5px', borderRadius: '3px', backgroundColor: wt.badge === 'new' ? '#22c55e' : '#3b82f6', color: '#fff' }}>
                                            {wt.badge === 'new' ? 'BARU' : 'UP'}
                                          </span>
                                        )}
                                      </div>
                                      <div style={{ marginTop: '4px' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--cyan2)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wt.genre}</div>
                                        <div style={{ fontSize: '0.68rem', color: 'var(--text)', fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{wt.title}</div>
                                        <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginTop: '2px' }}>❤️ {wt.likes}</div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ) : null
                          )}
                        </div>

                        {/* Code examples section */}
                        <div className="code-section">
                          <div className="code-hd">Code Examples</div>
                          <div className="code-tabs-wrap">
                            <div className="code-tabs">
                              {Object.keys(getCodeSnippets('webtoons-completed')).map((lang) => (
                                <button
                                  key={lang}
                                  className={`lang-btn ${endpoints['webtoons-completed'].activeCodeTab === lang ? 'active' : ''}`}
                                  onClick={() => setEndpoints(prev => ({
                                    ...prev,
                                    'webtoons-completed': { ...prev['webtoons-completed'], activeCodeTab: lang }
                                  }))}
                                >
                                  {lang === 'js' ? 'JavaScript' : lang === 'node' ? 'Node.js' : lang.toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="code-wrap">
                              <div className="code-wrap-header">
                                <span className="code-lang-label">
                                  {endpoints['webtoons-completed'].activeCodeTab === 'js' && 'JavaScript (Fetch)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'node' && 'Node.js (Axios)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'python' && 'Python (Requests)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'php' && 'PHP (cURL)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'java' && 'Java (OkHttp)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'go' && 'Go (net/http)'}
                                  {endpoints['webtoons-completed'].activeCodeTab === 'curl' && 'cURL Command'}
                                </span>
                                <button className="copy-btn" onClick={() => copyToClipboard(getCodeSnippets('webtoons-completed')[endpoints['webtoons-completed'].activeCodeTab])}>
                                  Copy
                                </button>
                              </div>
                              <pre className="code-block">
                                <code>{getCodeSnippets('webtoons-completed')[endpoints['webtoons-completed'].activeCodeTab]}</code>
                              </pre>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {totalEndpointsVisible === 0 && (
              <div className="empty-card" style={{ textAlign: 'center', padding: '40px', backgroundColor: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <p className="text-muted">Tidak ada endpoint yang cocok dengan pencarian Anda.</p>
              </div>
            )}

          </section>
        </div>
      </div>
    </div>
  );
}

export default DocsView;
