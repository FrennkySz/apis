import axios from 'axios';
import * as cheerio from 'cheerio';
import { logApiRequest } from '../utils/supabase.js';
import { handleCors } from '../utils/cors.js';
import { createCache, shouldBypassCache, setCacheHeaders } from '../utils/cache.js';

// In-memory cache — 15 minutes TTL, keyed by page number
const cache = createCache(15 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/alqanime/popular';

  if (handleCors(req, res)) return;

  const page = req.query.page || 1;
  const bypass = shouldBypassCache(req.query);
  const cacheKey = `popular:page:${page}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 900); // 15 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  const targetUrl = parseInt(page) > 1
    ? `https://alqanime.net/popular/page/${page}/`
    : `https://alqanime.net/popular/`;

  try {
    const response = await axios.get(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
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

    if (parsedData.length === 0) {
      throw new Error('Cheerio parsing yielded 0 results');
    }

    const hasNextPage = $('.pagination .next').length > 0;
    const maxPageStr = $('.pagination .page-numbers').not('.next, .prev, .dots').last().text();
    const maxPage = maxPageStr ? parseInt(maxPageStr, 10) : 1;

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      page: parseInt(page, 10),
      max_page: maxPage,
      has_next_page: hasNextPage,
      total_items: parsedData.length,
      data: parsedData
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 900); // 15 min CDN cache

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Alqanime Popular Scraper Error:', error.message);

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
