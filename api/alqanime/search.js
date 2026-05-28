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

// In-memory cache — 5 minutes TTL, keyed by search query
const cache = createCache(5 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/alqanime/search';

  if (handleCors(req, res)) return;

  const query = req.query.q || req.query.query || req.query.s || '';
  if (!query) {
    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 400, latency);
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Parameter pencarian "q" atau "s" wajib diisi. Contoh: /api/alqanime/search?q=Tensei'
    });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `search:${query.toLowerCase().trim()}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 300); // 5 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const targetUrl = `https://alqanime.net/?s=${encodeURIComponent(query)}`;

  try {
    const response = await axios.get(targetUrl, {
      httpsAgent,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Referer': 'https://alqanime.net/',
        'Origin': 'https://alqanime.net'
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);
    const parsedData = [];

    $('.listupd article.bs').each((i, el) => {
      const element = $(el);
      const title = element.find('.tt .ntitle').text().trim();
      const headline = element.find('.tt h2').text().trim();
      const link = element.find('a').attr('href');
      const type = element.find('.limit .typez').text().trim();
      const status = element.find('.limit .status').text().trim();
      const episode = element.find('.limit .bt .epx').text().trim();
      const image = element.find('img').attr('src');
      const rating = element.find('.numscore').text().trim();
      const isHot = element.find('.limit .hotbadge').length > 0;

      if (title && link) {
        parsedData.push({
          title,
          headline: headline || title,
          link,
          type: type || 'TV',
          status: status || (isHot ? 'Ongoing' : ''),
          episode: episode || (isHot ? 'Ongoing' : 'Completed'),
          image: image || 'https://via.placeholder.com/200x300?text=No+Image',
          rating: rating || ''
        });
      }
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      query,
      total_items: parsedData.length,
      data: parsedData
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 300);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Alqanime Search Scraper Error:', error.message);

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
