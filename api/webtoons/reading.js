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
  const endpointPath = '/api/webtoons/reading';

  if (handleCors(req, res)) return;

  const { link } = req.query;
  if (!link) {
    return res.status(400).json({
      status: 'error',
      credit: 'NovertzAPI',
      message: 'Parameter "link" wajib diisi. Contoh: ?link=https://www.webtoons.com/id/romance/nama-komik/episode-1/viewer?title_no=XXXXX&episode_no=1'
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
  const cacheKey = `reading:${link}`;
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
      timeout: 12000
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const seriesLink = $('#toolbar .subj_info a.subj').attr('href') || '';
    const seriesTitle = $('#toolbar .subj_info a.subj').text().trim();
    const episodeTitle = $('#toolbar h1.subj_episode').text().trim();

    if (!episodeTitle && !seriesTitle) {
      const lower = html.toLowerCase();
      if (html.includes('cloudflare') || html.includes('cf-challenge') || lower.includes('just a moment') || lower.includes('ddos') || lower.includes('forbidden') || lower.includes('blocked')) {
        throw new Error('Blocked by target website protection');
      }
      throw new Error('Tidak dapat menemukan data episode. Pastikan URL adalah halaman viewer webtoon yang valid.');
    }

    const prevLinkEl = $('#toolbar .paginate a.pg_prev');
    const prevEpisodeLink = prevLinkEl.length ? (prevLinkEl.attr('href') || null) : null;
    const nextLinkEl = $('#toolbar .paginate a.pg_next');
    const nextEpisodeLink = nextLinkEl.length ? (nextLinkEl.attr('href') || null) : null;

    const images = [];
    $('#_imageList img._images').each((i, el) => {
      const dataUrl = $(el).attr('data-url') || '';
      if (dataUrl && dataUrl.startsWith('http') && !dataUrl.includes('bg_transparency')) {
        images.push(proxyImage(dataUrl));
      }
    });

    if (images.length === 0) {
      const lower = html.toLowerCase();
      if (html.includes('cloudflare') || html.includes('cf-challenge') || lower.includes('just a moment')) {
        throw new Error('Blocked by target website protection');
      }
      throw new Error('Tidak ada gambar komik yang ditemukan. Pastikan URL adalah halaman viewer episode yang valid.');
    }

    const authors = [];
    $('.creator_note .author_name span').each((i, el) => {
      const name = $(el).text().trim();
      if (name) authors.push(name);
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: { series_title: seriesTitle, series_link: seriesLink, episode_title: episodeTitle, authors, prev_episode_link: prevEpisodeLink, next_episode_link: nextEpisodeLink, images, total_images: images.length }
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Webtoons Reading Scraper Error:', error.message);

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
