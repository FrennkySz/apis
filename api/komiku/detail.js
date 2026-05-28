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

// In-memory cache — 30 minutes TTL, keyed by URL
const cache = createCache(30 * 60 * 1000);

function detectBlockPage(html) {
  const lower = html.toLowerCase();
  if (html.includes('ddos-guard') || html.includes('DDOS-GUARD') || lower.includes('ddos')) return 'Blocked (DDOS-GUARD)';
  if (html.includes('cloudflare') || html.includes('Cloudflare') || html.includes('cf-challenge')) return 'Blocked (Cloudflare)';
  if (lower.includes('just a moment')) return 'Blocked (challenge screen)';
  return null;
}

export default async function handler(req, res) {
  const startTime = Date.now();
  const endpointPath = '/api/komiku/detail';

  if (handleCors(req, res)) return;

  const { link } = req.query;

  if (!link) {
    return res.status(400).json({ status: 'error', message: 'Parameter "link" wajib diisi.' });
  }

  if (!link.startsWith('https://komiku.org/manga/')) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter "link" harus diawali dengan https://komiku.org/manga/'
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

    const title = $('.inftable tr:contains("Judul:")').find('td:nth-child(2)').text().trim();
    const altTitle = $('.inftable tr:contains("Judul Alternatif:")').find('td:nth-child(2)').text().trim();
    const type = $('.inftable tr:contains("Tipe:")').find('td:nth-child(2)').text().trim();
    const concept = $('.inftable tr:contains("Tema:")').find('td:nth-child(2)').text().trim();
    const author = $('.inftable tr:contains("Author:")').find('td:nth-child(2)').text().trim();
    const status = $('.inftable tr:contains("Status:")').find('td:nth-child(2)').text().trim();
    const rating = $('.inftable tr:contains("Rating:")').find('td:nth-child(2)').text().trim();
    const views = $('.inftable tr:contains("Pembaca:")').find('td:nth-child(2)').text().trim();
    const readingDirection = $('.inftable tr:contains("Cara Baca:")').find('td:nth-child(2)').text().trim();

    const genres = [];
    $('.inftable tr:contains("Genre:")').find('ul.genre li.genre a').each((i, el) => {
      genres.push($(el).text().trim());
    });

    const image = $('.ims img').attr('src');
    const synopsis = $('.desc').text().trim();

    if (!title && !synopsis) {
      const blockReason = detectBlockPage(html);
      throw new Error(blockReason || 'Cheerio parsing yielded 0 results');
    }

    const chapters = [];
    $('#daftarChapter tr[itemprop="itemListElement"]').each((i, el) => {
      const row = $(el);
      const name = row.find('.judulseries span').text().trim();
      const chLink = row.find('.judulseries a').attr('href');
      const releaseDate = row.find('.tanggalseries').text().trim();

      if (name && chLink) {
        const absoluteLink = chLink.startsWith('http') ? chLink : `https://komiku.org${chLink}`;
        chapters.push({ name, link: absoluteLink, release_date: releaseDate });
      }
    });

    const result = {
      status: 'success',
      credit: 'NovertzAPI',
      source: 'live',
      data: { title: title || '', alternative_title: altTitle || '', image: image || '', type: type || '', concept: concept || '', author: author || '', status: status || '', rating: rating || '', views: views || '', reading_direction: readingDirection || '', synopsis: synopsis || '', genres, chapters }
    };

    cache.set(cacheKey, result);
    setCacheHeaders(res, 1800);

    const latency = Date.now() - startTime;
    logApiRequest(endpointPath, 200, latency);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Komiku Detail Scraper Error:', error.message);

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
