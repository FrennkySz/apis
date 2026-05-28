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

// In-memory cache — 5 minutes TTL, keyed by query
const cache = createCache(5 * 60 * 1000);

function detectBlockPage(html) {
  const lower = html.toLowerCase();
  if (html.includes('ddos-guard') || html.includes('DDOS-GUARD') || lower.includes('ddos')) return 'Blocked (DDOS-GUARD)';
  if (html.includes('cloudflare') || html.includes('Cloudflare') || html.includes('cf-challenge')) return 'Blocked (Cloudflare)';
  if (lower.includes('just a moment')) return 'Blocked (challenge screen)';
  return null;
}

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/komiku/search';

  if (handleCors(req, res)) return;

  const query = req.query.q || req.query.query || req.query.s;
  const postType = req.query.post_type || 'manga';

  if (!query) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter pencarian "q", "query", atau "s" wajib diisi.'
    });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `search:${postType}:${query.toLowerCase().trim()}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 300);
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const queryParams = new URLSearchParams();
  queryParams.append('post_type', postType);
  queryParams.append('s', query);
  const targetUrl = `https://api.komiku.org/?${queryParams.toString()}`;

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

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      search_query: query,
      total_items: parsedData.length,
      data: parsedData
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 300);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Komiku Search Scraper Error:', error.message);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 500, latency);

    return res.status(500).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Internal Server Error: Failed to scrape target website.',
      error: error.message
    });
  }
}
