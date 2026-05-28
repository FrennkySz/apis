import axios from 'axios';
import * as cheerio from 'cheerio';
import { logApiRequest } from '../utils/supabase.js';
import { handleCors } from '../utils/cors.js';
import { createCache, shouldBypassCache, setCacheHeaders } from '../utils/cache.js';

// In-memory cache — 30 minutes TTL (schedule changes weekly/seasonally)
const cache = createCache(30 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/alqanime/schedule';

  if (handleCors(req, res)) return;

  const bypass = shouldBypassCache(req.query);
  const cacheKey = 'schedule';
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 1800); // 30 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  try {
    const response = await axios.get('https://alqanime.net/jadwal-rilis/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      timeout: 12000
    });

    const $ = cheerio.load(response.data);
    const schedule = [];

    const bixboxes = $('.bixbox');
    for (let i = 0; i < bixboxes.length; i++) {
      const box = bixboxes.eq(i);
      const releasesTxt = box.find('.releases h3').text().trim();
      if (!releasesTxt) continue;

      const day = releasesTxt;
      const anime_list = [];
      const listupd = box.find('.listupd');
      if (listupd.length === 0) continue;

      listupd.find('article.bs').each((j, article) => {
        const $article = $(article);
        const link = $article.find('.bsx a').attr('href') || '';
        const title = $article.find('.bsx .tt .ntitle').text().trim() || '';
        const full_title = $article.find('.bsx .tt h2').text().trim() || '';
        const image = $article.find('.bsx .limit img').attr('src') || '';
        const type = $article.find('.bsx .limit .typez').text().trim() || '';
        const status = $article.find('.bsx .limit .epx').text().trim() || '';
        const score = $article.find('.bsx .tt .numscore').text().trim() || null;
        const hot = $article.find('.bsx .limit .hotbadge').length > 0;

        if (link && title) {
          anime_list.push({ title, full_title, link, image, type, status, score, hot });
        }
      });

      if (anime_list.length > 0) {
        schedule.push({ day, anime_list });
      }
    }

    if (schedule.length === 0) {
      throw new Error('Cheerio parsing yielded 0 results');
    }

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: schedule
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800); // 30 min CDN cache

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Alqanime Schedule Scraper Error:', error.message);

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
