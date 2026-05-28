import axios from 'axios';
import * as cheerio from 'cheerio';
import { logApiRequest } from '../utils/supabase.js';
import { handleCors } from '../utils/cors.js';
import { createCache, shouldBypassCache, setCacheHeaders } from '../utils/cache.js';

// In-memory cache — 30 minutes TTL, keyed by URL (anime detail pages rarely change)
const cache = createCache(30 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/alqanime/detail';

  if (handleCors(req, res)) return;

  const link = req.query?.link;
  if (!link) {
    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 400, latency);
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Parameter "link" wajib diisi. Contoh: /api/alqanime/detail?link=https://alqanime.net/ookii-onnanoko-wa-suki-desu-ka/'
    });
  }

  try {
    const parsedUrl = new URL(link);
    if (!parsedUrl.hostname.includes('alqanime.net')) {
      const latency = Date.now() - startTime;
      logApiRequest(endpointPath, 400, latency);
      return res.status(400).json({
        status: 'error',
        credit: 'NovertzAPI',
        message: 'URL harus berasal dari domain alqanime.net'
      });
    }
  } catch (e) {
    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 400, latency);
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Format URL tidak valid. Contoh: https://alqanime.net/ookii-onnanoko-wa-suki-desu-ka/'
    });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `detail:${link}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 1800); // 30 min CDN cache
    return res.status(200).json({ ...cached, source: 'cache' });
  }

  try {
    const response = await axios.get(link, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      timeout: 12000
    });

    const $ = cheerio.load(response.data);

    const title = $('h1.entry-title').text().trim();
    if (!title) throw new Error('Could not parse anime title from page');

    const alternative_title = $('span.alter').text().trim() || '';
    const cover = $('.bigcover .ime img').attr('src') || '';
    const image = $('.thumbook .thumb img').attr('src') || '';
    const scoreText = $('.rating strong').text().trim();
    const scoreMatch = scoreText.match(/[\d.]+/);
    const score = scoreMatch ? scoreMatch[0] : '';
    const trailer = $('a.trailerbutton').attr('href') || '';
    const synopsis = $('.entry-content[itemprop="description"] p').text().trim() || '';

    let status = '', studio = '', released = '', season = '', type = '';

    $('.info-content .spe span').each((i, el) => {
      const text = $(el).text().trim();
      const boldText = $(el).find('b').text().trim();

      if (boldText.includes('Status:')) status = text.replace(boldText, '').trim();
      else if (boldText.includes('Studio:')) {
        const studioLink = $(el).find('a');
        studio = studioLink.length ? studioLink.text().trim() : text.replace(boldText, '').trim();
      } else if (boldText.includes('Dirilis:')) released = text.replace(boldText, '').trim();
      else if (boldText.includes('Musim:')) {
        const seasonLink = $(el).find('a');
        season = seasonLink.length ? seasonLink.text().trim() : text.replace(boldText, '').trim();
      } else if (boldText.includes('Tipe:')) {
        const typeLink = $(el).find('a');
        type = typeLink.length ? typeLink.text().trim() : text.replace(boldText, '').trim();
      }
    });

    const genres = [];
    $('.genxed a').each((i, el) => {
      const genre = $(el).text().trim();
      if (genre) genres.push(genre);
    });

    const episodes = [];
    $('.soraddl').each((i, el) => {
      const episodeTitle = $(el).find('.sorattl h3').text().trim();
      if (!episodeTitle) return;

      const download_links = [];
      $(el).find('table tbody tr').each((j, tr) => {
        const resolution = $(tr).find('.res').text().trim();
        if (!resolution) return;

        const links = [];
        $(tr).find('.slink a').each((k, a) => {
          const provider = $(a).text().trim();
          const url = $(a).attr('href') || '';
          if (provider && url) links.push({ provider, url });
        });

        if (links.length > 0) download_links.push({ resolution, links });
      });

      if (download_links.length > 0) episodes.push({ episode: episodeTitle, download_links });
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: { title, alternative_title, cover, image, score, trailer, synopsis, status, studio, released, season, type, genres, episodes }
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800); // 30 min CDN cache

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Alqanime Detail Scraper Error:', error.message);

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
