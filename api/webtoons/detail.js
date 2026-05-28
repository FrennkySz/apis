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

// In-memory cache — 30 minutes TTL, keyed by link URL
const cache = createCache(30 * 60 * 1000);

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/webtoons/detail';

  if (handleCors(req, res)) return;

  const { link } = req.query;
  if (!link) {
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Parameter "link" wajib diisi. Contoh: ?link=https://www.webtoons.com/id/romance/nama-komik/list?title_no=XXXXX'
    });
  }

  try {
    const parsedUrl = new URL(link);
    if (!parsedUrl.hostname.endsWith('webtoons.com')) {
      return res.status(400).json({ status: 'error', credit: 'NovertzAPI', message: 'URL harus berasal dari domain webtoons.com.' });
    }
  } catch (e) {
    return res.status(400).json({ status: 'error', credit: 'NovertzAPI', message: 'Format URL tidak valid.' });
  }

  const bypass = shouldBypassCache(req.query);
  const cacheKey = `detail:${link}`;
  const cached = cache.get(cacheKey, bypass);

  if (cached) {
    setCacheHeaders(res, 1800); // 30 min CDN cache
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
    const response = await axios.get(link, {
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

    const title = $('h1.subj').text().trim();
    if (!title) {
      const lower = html.toLowerCase();
      if (html.includes('cloudflare') || html.includes('cf-challenge') || lower.includes('just a moment') || lower.includes('ddos') || lower.includes('forbidden') || lower.includes('blocked')) {
        throw new Error('Blocked by target website protection');
      }
      throw new Error('Tidak dapat menemukan data webtoon. Pastikan URL adalah halaman daftar episode webtoon yang valid.');
    }

    const genreEl = $('h2.genre');
    const genre = genreEl.text().trim();
    const genreClass = genreEl.attr('class') || '';
    const genreSlugMatch = genreClass.match(/g_(\w+)/);
    const genreSlug = genreSlugMatch ? genreSlugMatch[1] : '';

    const rawThumb = $('.detail_header .thmb img').first().attr('src') || '';
    const thumbnail = proxyImage(rawThumb);

    const bgStyle = $('.detail_bg').attr('style') || '';
    const bgMatch = bgStyle.match(/url\(['"']?(.+?)['"']?\)/);
    const rawBg = bgMatch ? bgMatch[1] : '';
    const background = proxyImage(rawBg);

    const authors = [];
    $('._authorInfoLayer .ly_creator_in').find('p.by').each((i, el) => {
      const role = $(el).text().trim();
      const name = $(el).next('h3.title').text().trim();
      if (name) authors.push({ role, name });
    });
    if (authors.length === 0) {
      const authorText = $('.author_area').clone().find('button').remove().end().text();
      authorText.split(',').forEach(part => {
        const name = part.replace(/\s+/g, ' ').trim();
        if (name) authors.push({ role: '', name });
      });
    }

    const episodes = [];
    $('#_listUl > li._episodeItem').each((i, el) => {
      const item = $(el);
      const episodeNo = parseInt(item.attr('data-episode-no') || '0', 10);
      const aTag = item.find('a').first();
      const epLink = aTag.attr('href') || '';
      const rawEpThumb = aTag.find('.thmb img').attr('src') || '';
      const epThumb = proxyImage(rawEpThumb);
      const epTitle = aTag.find('.subj span').text().trim();
      const date = aTag.find('.date').text().trim();
      const likesClone = aTag.find('.like_area').clone();
      likesClone.find('em').remove();
      const likes = likesClone.text().trim();
      if (epLink) episodes.push({ episode_no: episodeNo, title: epTitle, link: epLink, thumbnail: epThumb, date, likes });
    });

    const currentPageText = $('.paginate .on').text().trim();
    const currentPage = currentPageText ? parseInt(currentPageText, 10) : 1;
    const totalPageLinks = $('.paginate a').length;
    const totalPages = totalPageLinks > 0 ? totalPageLinks : 1;

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: { title, genre, genre_slug: genreSlug, thumbnail, background, authors, link, episodes, total_episodes: episodes.length, current_page: currentPage, total_pages: totalPages }
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Webtoons Detail Scraper Error:', error.message);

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
