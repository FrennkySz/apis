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

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/webtoons/search';

  if (handleCors(req, res)) return;

  const { q } = req.query;
  if (!q || !q.trim()) {
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Parameter "q" wajib diisi. Contoh: ?q=jeda'
    });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `search:${q.trim().toLowerCase()}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 300);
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
    const response = await axios.get(`https://www.webtoons.com/id/search?keyword=${encodeURIComponent(q.trim())}`, {
      httpsAgent,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'Referer': 'https://www.webtoons.com/',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      timeout: 10000
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const originals = [];
    let originalsTotal = 0;

    $('.webtoon_list_wrap .section_header').each((i, headerEl) => {
      const sectionTitle = $(headerEl).find('h2.section_title').text().trim().toUpperCase();
      if (sectionTitle !== 'ORIGINAL') return;

      const countText = $(headerEl).find('.series_count .number').text().trim();
      originalsTotal = parseInt(countText.replace(/\D/g, ''), 10) || 0;

      const ulEl = $(headerEl).next('ul.webtoon_list');
      ulEl.find('li a.link').each((j, el) => {
        const aTag = $(el);
        const link = aTag.attr('href') || '';
        const titleNo = parseInt(aTag.attr('data-title-no') || '0', 10);
        const webtoonType = aTag.attr('data-webtoon-type') || '';
        const rawThumb = aTag.find('img').first().attr('src') || '';
        const thumbnail = proxyImage(rawThumb);
        const title = aTag.find('strong.title').text().trim();
        const author = aTag.find('.author').text().trim();
        const viewCount = aTag.find('.view_count').text().trim();
        let badge = null;
        if (aTag.find('.badge_new2').length) badge = 'new';
        else if (aTag.find('.badge_up2').length) badge = 'up';
        if (title) originals.push({ title_no: titleNo, title, author, thumbnail, link, view_count: viewCount, type: webtoonType, badge });
      });
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      keyword: q.trim(),
      total_items: originalsTotal || originals.length,
      data: originals
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 300);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Webtoons Search Scraper Error:', error.message);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 500, latency);

    return res.status(500).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Internal Server Error: Failed to scrape search results from Webtoons.',
      error: error.message
    });
  }
}
