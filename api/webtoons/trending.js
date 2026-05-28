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

// In-memory cache — 15 minutes TTL
const cache = createCache(15 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/webtoons/trending';

  if (handleCors(req, res)) return;

  const bypass = shouldBypassCache(req.query);
  const cacheKey = 'trending';
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 900); // 15 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const host = req.headers.host || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const baseUrl = `${protocol}://${host}`;

  try {
    const response = await axios.get('https://www.webtoons.com/id/ranking/trending', {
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
    const parsedData = [];

    $('.webtoon_list > li').each((i, el) => {
      const aTag = $(el).find('a.link');
      if (!aTag.length) return;

      const title = aTag.find('.info_text .title').text().trim() || aTag.find('img').attr('alt')?.trim();
      const link = aTag.attr('href');
      const rank = aTag.attr('data-title-index') ? parseInt(aTag.attr('data-title-index'), 10) : i + 1;
      const titleNo = aTag.attr('data-title-no') || '';
      const genre = aTag.find('.info_text_inner .genre').text().trim();
      const genreCode = aTag.attr('data-genre') || '';
      const likes = aTag.find('.view_count.type_like').text().trim();
      const rawImage = aTag.find('.image_wrap img').attr('src') || aTag.find('img').attr('src') || '';
      const image = rawImage && rawImage.startsWith('http')
        ? `${baseUrl}/api/webtoons/image-proxy?url=${encodeURIComponent(rawImage)}`
        : rawImage;
      const badge = aTag.find('.badge_area span').text().trim();

      let trendChange = '0';
      const trendEl = aTag.find('.ranking_text em.trending');
      if (trendEl.length > 0) {
        const txt = trendEl.text().replace(/ke atas|ke bawah/g, '').trim();
        trendChange = trendEl.hasClass('up') ? `+${txt}` : trendEl.hasClass('down') ? `-${txt}` : '0';
      }

      if (title && link) {
        parsedData.push({ rank, title, link, title_no: titleNo, genre, genre_code: genreCode, likes, image, badge, trend_change: trendChange });
      }
    });

    if (parsedData.length === 0) {
      const lower = html.toLowerCase();
      if (html.includes('cloudflare') || html.includes('cf-challenge') || lower.includes('just a moment') || lower.includes('ddos') || lower.includes('forbidden') || lower.includes('blocked')) {
        throw new Error('Blocked by target website protection');
      }
      throw new Error('No items matched the selector list');
    }

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      total_items: parsedData.length,
      data: parsedData
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 900);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Webtoons Trending Scraper Error:', error.message);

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
