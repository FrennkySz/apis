// Central API Router / Dispatcher for Vercel Serverless Functions
// This merges all endpoints into a single function to comply with Hobby plan limits.

import statusStats from '../api-handlers/status-stats.js';

// alqanime
import alqanimeAnimeDetail from '../api-handlers/alqanime/anime-detail.js';
import alqanimeDetail from '../api-handlers/alqanime/detail.js';
import alqanimeHot from '../api-handlers/alqanime/hot.js';
import alqanimeLatest from '../api-handlers/alqanime/latest.js';
import alqanimePopular from '../api-handlers/alqanime/popular.js';
import alqanimeSchedule from '../api-handlers/alqanime/schedule.js';
import alqanimeSearch from '../api-handlers/alqanime/search.js';

// komiku
import komikuChapter from '../api-handlers/komiku/chapter.js';
import komikuDetail from '../api-handlers/komiku/detail.js';
import komikuManga from '../api-handlers/komiku/manga.js';
import komikuManhua from '../api-handlers/komiku/manhua.js';
import komikuManhwa from '../api-handlers/komiku/manhwa.js';
import komikuSearch from '../api-handlers/komiku/search.js';

// webtoons
import webtoonsCompleted from '../api-handlers/webtoons/completed.js';
import webtoonsDetail from '../api-handlers/webtoons/detail.js';
import webtoonsImageProxy from '../api-handlers/webtoons/image-proxy.js';
import webtoonsPopular from '../api-handlers/webtoons/popular.js';
import webtoonsReading from '../api-handlers/webtoons/reading.js';
import webtoonsSchedule from '../api-handlers/webtoons/schedule.js';
import webtoonsSearch from '../api-handlers/webtoons/search.js';
import webtoonsTrending from '../api-handlers/webtoons/trending.js';

const routes = {
  '/api/status-stats': statusStats,
  
  '/api/alqanime/anime-detail': alqanimeAnimeDetail,
  '/api/alqanime/detail': alqanimeDetail,
  '/api/alqanime/hot': alqanimeHot,
  '/api/alqanime/latest': alqanimeLatest,
  '/api/alqanime/popular': alqanimePopular,
  '/api/alqanime/schedule': alqanimeSchedule,
  '/api/alqanime/search': alqanimeSearch,
  
  '/api/komiku/chapter': komikuChapter,
  '/api/komiku/detail': komikuDetail,
  '/api/komiku/manga': komikuManga,
  '/api/komiku/manhua': komikuManhua,
  '/api/komiku/manhwa': komikuManhwa,
  '/api/komiku/search': komikuSearch,
  
  '/api/webtoons/completed': webtoonsCompleted,
  '/api/webtoons/detail': webtoonsDetail,
  '/api/webtoons/image-proxy': webtoonsImageProxy,
  '/api/webtoons/popular': webtoonsPopular,
  '/api/webtoons/reading': webtoonsReading,
  '/api/webtoons/schedule': webtoonsSchedule,
  '/api/webtoons/search': webtoonsSearch,
  '/api/webtoons/trending': webtoonsTrending
};

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = url.pathname;

  // Remove trailing slash if present (except for root /)
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  // Handle root /api response
  if (pathname === '/api' || pathname === '/api/v1') {
    return res.status(200).json({
      status: 'success',
      message: 'NovertzAPI v1 is active. Refer to documentation at /docs.',
      version: '1.0.0',
      endpoints_count: Object.keys(routes).length
    });
  }

  // Normalize /api/v1/... request paths to standard /api/... for routing lookups
  let routePath = pathname;
  if (pathname.startsWith('/api/v1/')) {
    routePath = pathname.replace('/api/v1/', '/api/');
  }

  const routeHandler = routes[routePath];

  if (routeHandler) {
    try {
      return await routeHandler(req, res);
    } catch (err) {
      console.error(`Error executing handler for path ${pathname}:`, err);
      return res.status(500).json({
        status: 'error',
        message: 'Internal Server Error while executing API route.',
        error: err.message
      });
    }
  }

  // Route not found
  return res.status(404).json({
    status: 'error',
    message: `API Endpoint ${pathname} not found. Ensure version prefix 'v1' is specified correctly if required (e.g., /api/v1/...)`
  });
}
