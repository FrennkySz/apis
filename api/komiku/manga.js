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

// In-memory cache — 10 minutes TTL, keyed by page + query params
const cache = createCache(10 * 60 * 1000);

function detectBlockPage(html) {
  const lower = html.toLowerCase();
  if (html.includes('ddos-guard') || html.includes('DDOS-GUARD') || lower.includes('ddos')) {
    return 'Blocked by target website (DDOS-GUARD protection detected)';
  }
  if (html.includes('cloudflare') || html.includes('Cloudflare') || html.includes('cf-challenge')) {
    return 'Blocked by target website (Cloudflare protection detected)';
  }
  if (lower.includes('just a moment')) {
    return 'Blocked by target website (Cloudflare/DDOS-GUARD challenge screen detected)';
  }
  return null;
}

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/komiku/manga';

  if (handleCors(req, res)) return;

  const page = req.query.page || 1;
  const queryParams = new URLSearchParams();
  Object.keys(req.query).forEach(key => {
    if (key !== 'page' && key !== 'nocache' && key !== 'bypassCache') {
      queryParams.append(key, req.query[key]);
    }
  });
  if (!queryParams.has('tipe')) queryParams.append('tipe', 'manga');

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `manga:page:${page}:${queryParams.toString()}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 600); // 10 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const queryString = queryParams.toString();
  const targetUrl = parseInt(page) > 1
    ? `https://api.komiku.org/manga/page/${page}/${queryString ? `?${queryString}` : ''}`
    : `https://api.komiku.org/manga/${queryString ? `?${queryString}` : ''}`;

  try {
    const response = await axios.get(targetUrl, {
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
    const parsedData = [];

    $('.bge').each((i, el) => {
      const element = $(el);
      const title = element.find('.kan h3').text().trim();
      const link = element.find('.bgei a').attr('href') || element.find('.kan a').attr('href');
      const image = element.find('.bgei img').attr('src');
      const typeInfo = element.find('.bgei .tpe1_inf').text().trim().replace(/\s+/g, ' ');
      const isUp = element.find('.bgei .up').text().trim();
      const stats = element.find('.kan .judul2').text().trim();
      const desc = element.find('.kan p').text().trim();

      if (title && link) {
        parsedData.push({ title, link, image: image || '', type_info: typeInfo, updated_label: isUp || '', stats, description: desc });
      }
    });

    if (parsedData.length === 0) {
      const blockReason = detectBlockPage(html);
      if (blockReason) throw new Error(blockReason);
    }

    const hasNextPage = $('span[hx-get*="page/"]').length > 0;

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      page: parseInt(page, 10),
      has_next_page: hasNextPage,
      total_items: parsedData.length,
      data: parsedData
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 600);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Komiku Manga Scraper Error:', error.message);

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
