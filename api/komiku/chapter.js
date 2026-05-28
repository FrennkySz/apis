import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';
import { logApiRequest } from '../utils/supabase.js';
import { handleCors } from '../utils/cors.js';
import { createCache, shouldBypassCache, setCacheHeaders } from '../utils/cache.js';

const httpsAgent = new https.Agent({
  ciphers: 'TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256:TLS_AES_128_GCM_SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256',
  honorCipherOrder: true,
  minVersion: 'TLSv1.2'
});

// In-memory cache — 30 minutes TTL (chapter content rarely changes once published)
const cache = createCache(30 * 60 * 1000);

function detectBlockPage(html) {
  const lower = html.toLowerCase();
  if (html.includes('ddos-guard') || html.includes('DDOS-GUARD') || lower.includes('ddos')) return 'Blocked (DDOS-GUARD)';
  if (html.includes('cloudflare') || html.includes('Cloudflare') || html.includes('cf-challenge')) return 'Blocked (Cloudflare)';
  if (lower.includes('just a moment')) return 'Blocked (challenge screen)';
  return null;
}

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/komiku/chapter';

  if (handleCors(req, res)) return;

  const { link } = req.query;

  if (!link) {
    return res.status(400).json({ status: 'error', message: 'Parameter "link" wajib diisi.' });
  }

  if (!link.startsWith('https://komiku.org/')) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter "link" harus diawali dengan https://komiku.org/'
    });
  }

  if (
    link === 'https://komiku.org/' ||
    link.startsWith('https://komiku.org/manga/') ||
    link.startsWith('https://komiku.org/pustaka/') ||
    link.startsWith('https://komiku.org/genre/')
  ) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter "link" harus berupa link baca chapter Komiku yang valid.'
    });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `chapter:${link}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 1800); // 30 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  try {
    const response = await axios.get(link, {
      httpsAgent,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Referer': 'https://komiku.org/',
        'Origin': 'https://komiku.org'
      },
      timeout: 10000
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const previewDiv = $('div[data-series-title]');
    const seriesTitle = previewDiv.attr('data-series-title') || '';
    const chapterName = previewDiv.attr('data-chapter-title') || '';
    const title = $('#Judul b').first().text().trim() || $('title').text().trim().replace(' - Komiku', '');
    const seriesLink = $('.toolbar a[aria-label="List"]').attr('href') || $('#Judul a[href*="/manga/"]').attr('href') || '';
    const prevChapterLink = $('.toolbar a[aria-label="Prev"]').attr('href') || $('.botmenu a.rl').first().attr('href') || '';
    const nextChapterLink = $('.toolbar a[aria-label="Next"]').attr('href') || '';

    const images = [];
    $('#Baca_Komik img').each((i, el) => {
      const src = $(el).attr('src') || $(el).attr('data-src');
      if (src) images.push(src);
    });

    if (images.length === 0 && !title) {
      const blockReason = detectBlockPage(html);
      throw new Error(blockReason || 'Cheerio parsing yielded 0 results');
    }

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: {
        title: title || '',
        series_title: seriesTitle || '',
        chapter_name: chapterName || '',
        series_link: seriesLink || '',
        prev_chapter_link: prevChapterLink || null,
        next_chapter_link: nextChapterLink || null,
        images
      }
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Komiku Chapter Scraper Error:', error.message);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 500, latency);

    const stale = cache.getStale(cacheKey);
    if (stale) {
      setCacheHeaders(res, 60);
      return res.status(200).json({ ...stale, source: 'stale-cache' });
    }

    return res.status(500).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Internal Server Error: Failed to scrape target website.',
      error: error.message
    });
  }
}
