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

const REQUEST_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': 'https://www.webtoons.com/',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache'
};

// In-memory cache — 60 minutes TTL (completed series list is stable)
const cache = createCache(60 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/webtoons/completed';

  if (handleCors(req, res)) return;

  const bypass = shouldBypassCache(req.query);
  const cacheKey = 'completed';
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 3600); // 60 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const host = req.headers.host || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const baseUrl = `${protocol}://${host}`;

  const proxyImage = (src) => {
    if (src && src.startsWith('http')) return `${baseUrl}/api/webtoons/image-proxy?url=${encodeURIComponent(src)}`;
    return src;
  };

  try {
    const response = await axios.get('https://www.webtoons.com/id/originals/complete?sortOrder=MANA', {
      httpsAgent,
      headers: REQUEST_HEADERS,
      timeout: 15000
    });

    const $ = cheerio.load(response.data);

    const totalText = $('.series_count .number').text().trim();
    const total = parseInt(totalText.replace(/\D/g, ''), 10) || 0;

    const webtoons = [];
    $('ul.webtoon_list > li').each((i, el) => {
      const aTag = $(el).find('a.link');
      const link = aTag.attr('href') || '';
      const titleNo = parseInt(aTag.attr('data-title-no') || '0', 10);
      const rawThumb = aTag.find('img').attr('src') || '';
      const thumbnail = proxyImage(rawThumb);
      const genre = aTag.find('.genre').text().trim();
      const title = aTag.find('strong.title').text().trim();
      const likes = aTag.find('.view_count').text().trim();
      let badge = null;
      if (aTag.find('.badge_new2').length) badge = 'new';
      else if (aTag.find('.badge_up2').length) badge = 'up';
      if (title) webtoons.push({ title_no: titleNo, title, genre, thumbnail, link, likes, badge });
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      total_items: total || webtoons.length,
      data: webtoons
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 3600);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Webtoons Completed Scraper Error:', error.message);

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
      message: 'Internal Server Error: Failed to scrape completed webtoons.',
      error: error.message
    });
  }
}
