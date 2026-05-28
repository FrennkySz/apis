import axios from 'axios';
import https from 'https';
import { handleCors } from '../utils/cors.js';

const httpsAgent = new https.Agent({
  ciphers: 'TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256:TLS_AES_128_GCM_SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256',
  honorCipherOrder: true,
  minVersion: 'TLSv1.2'
});

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'Missing image URL' });
  }

  try {
    const parsedUrl = new URL(url);
    if (!parsedUrl.hostname.endsWith('pstatic.net') && !parsedUrl.hostname.endsWith('webtoons.com')) {
      return res.status(400).json({ error: 'Invalid image host. Only *.pstatic.net or webtoons.com is allowed.' });
    }
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  try {
    const response = await axios.get(url, {
      httpsAgent,
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://www.webtoons.com/',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7'
      },
      timeout: 10000
    });

    const contentType = response.headers['content-type'] || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    // Cache for 1 day
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.statusCode = 200;

    // Use res.end() for binary buffer — compatible with both Vite dev server and Vercel
    const buffer = Buffer.from(response.data);
    res.end(buffer);
  } catch (error) {
    console.error('Image proxy error:', error.message);
    return res.status(500).json({ error: 'Failed to proxy image', details: error.message });
  }
}
