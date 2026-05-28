import { supabase } from './utils/supabase.js';
import { handleCors } from './utils/cors.js';
import { setCacheHeaders, shouldBypassCache } from './utils/cache.js';

// In-memory cache variables for stats aggregation (persisted across warm serverless container instances)
let cachedStats = null;
let cachedStatsTime = 0;
const STATS_CACHE_DURATION = 60 * 1000; // 60 seconds

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  // Serve from cache if valid
  const bypassCache = shouldBypassCache(req.query);
  const now = Date.now();
  if (!bypassCache && cachedStats && (now - cachedStatsTime < STATS_CACHE_DURATION)) {
    setCacheHeaders(res, 60); // 60 sec CDN cache
    return res.status(200).json({
      ...cachedStats,
      source: 'cache'
    });
  }

  if (!supabase) {
    return res.status(500).json({
      status: 'error',
      message: 'Supabase configuration is missing or invalid.'
    });
  }

  try {
    const today = new Date();
    // Set to start of today (UTC)
    today.setUTCHours(0, 0, 0, 0);
    const todayIso = today.toISOString();

    // 1. Fetch today's logs for metrics
    const { data: todayLogs, error: logsError } = await supabase
      .from('api_requests')
      .select('status, latency')
      .gte('created_at', todayIso);

    if (logsError) throw logsError;

    // 2. Fetch history for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);

    const { data: historyLogs, error: historyError } = await supabase
      .from('api_requests')
      .select('created_at, status')
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (historyError) throw historyError;

    // Calculate metrics
    let totalRequests = todayLogs ? todayLogs.length : 0;
    let okCount = 0;
    let latencySum = 0;

    if (todayLogs && totalRequests > 0) {
      todayLogs.forEach(log => {
        if (log.status === 200) okCount++;
        latencySum += log.latency;
      });
    }

    const successRate = totalRequests > 0 
      ? ((okCount / totalRequests) * 100).toFixed(1) + '%' 
      : '100%';

    const avgResponseTime = totalRequests > 0 
      ? Math.round(latencySum / totalRequests) + 'ms' 
      : '0ms';

    // Group history logs by day
    const chartDataMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().substring(0, 10);
      chartDataMap[dateKey] = { d: dateKey, total: 0, ok: 0, fail: 0 };
    }

    if (historyLogs) {
      historyLogs.forEach(row => {
        const dateKey = new Date(row.created_at).toISOString().substring(0, 10);
        if (chartDataMap[dateKey]) {
          chartDataMap[dateKey].total++;
          if (row.status === 200) {
            chartDataMap[dateKey].ok++;
          } else {
            chartDataMap[dateKey].fail++;
          }
        }
      });
    }
    const chartData = Object.values(chartDataMap);

    const statsResult = {
      status: 'success',
      source: 'database',
      metrics: {
        totalRequests,
        successRate,
        activeEndpoints: 14,
        avgResponseTime,
        okCount,
        failCount: totalRequests - okCount
      },
      chartData
    };

    // Cache the aggregated database metrics
    cachedStats = statsResult;
    cachedStatsTime = Date.now();

    setCacheHeaders(res, 60); // 60 sec CDN cache
    return res.status(200).json(statsResult);

  } catch (error) {
    console.error('Vercel DB Status Aggregator Error:', error.message);
    
    // Serve stale cache if available on DB failure
    if (cachedStats) {
      return res.status(200).json({
        ...cachedStats,
        source: 'stale-cache',
        message: 'Serving stale cached statistics due to database connection constraints.'
      });
    }
    
    return res.status(500).json({
      status: 'error',
      message: 'Internal Server Error: Failed to fetch API metrics from database.',
      error: error.message
    });
  }
}
