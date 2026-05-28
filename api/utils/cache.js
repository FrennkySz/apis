/**
 * In-Memory Cache Utility for Vercel Serverless Functions
 *
 * WHY IN-MEMORY (not file):
 * Vercel Serverless Functions run in ephemeral containers with a read-only
 * filesystem (except /tmp which is limited). Writing cache to files would
 * either fail or be lost between invocations anyway. In-memory module-level
 * variables persist across requests within the SAME warm container instance,
 * giving us free caching for the duration of the container's lifetime.
 *
 * This is the same pattern already used in status-stats.js — just generalized.
 */

/**
 * Creates a keyed in-memory cache store with a configurable TTL.
 *
 * @param {number} ttlMs - Time-to-live in milliseconds
 * @returns {{ get: Function, set: Function, has: Function, clear: Function }}
 *
 * @example
 * // At module level (persists across warm invocations):
 * const cache = createCache(5 * 60 * 1000); // 5 minutes
 *
 * // In handler:
 * const cacheKey = `page:${page}`;
 * if (cache.has(cacheKey)) return res.status(200).json(cache.get(cacheKey));
 * // ... fetch data ...
 * cache.set(cacheKey, data);
 */
export function createCache(ttlMs) {
  // Map of cacheKey -> { data, timestamp }
  const store = new Map();

  return {
    /**
     * Returns cached data if valid, otherwise null.
     * @param {string} key
     * @param {boolean} [bypassCache=false] - If true, always returns null
     * @returns {object|null}
     */
    get(key, bypassCache = false) {
      if (bypassCache) return null;
      const entry = store.get(key);
      if (!entry) return null;
      if (Date.now() - entry.timestamp > ttlMs) {
        store.delete(key);
        return null;
      }
      return entry.data;
    },

    /**
     * Store data in cache under the given key.
     * @param {string} key
     * @param {object} data
     */
    set(key, data) {
      store.set(key, { data, timestamp: Date.now() });
    },

    /**
     * Returns true if a valid (non-expired) entry exists for the key.
     * @param {string} key
     * @param {boolean} [bypassCache=false]
     * @returns {boolean}
     */
    has(key, bypassCache = false) {
      return this.get(key, bypassCache) !== null;
    },

    /**
     * Get stale data (even if expired) — useful for fallback on scrape failure.
     * @param {string} key
     * @returns {object|null}
     */
    getStale(key) {
      const entry = store.get(key);
      return entry ? entry.data : null;
    },

    /** Clear all entries (mostly for testing). */
    clear() {
      store.clear();
    },

    /** Current number of entries in the store. */
    get size() {
      return store.size;
    },
  };
}

/**
 * Parse bypass-cache flags from request query.
 * Supports: ?nocache=true or ?bypassCache=true
 * @param {object} query - req.query
 * @returns {boolean}
 */
export function shouldBypassCache(query) {
  return query?.nocache === 'true' || query?.bypassCache === 'true';
}

/**
 * Set HTTP Cache-Control headers on the response.
 * Uses s-maxage so Vercel Edge Network / CDN also caches the response.
 *
 * @param {object} res - Response object
 * @param {number} ttlSeconds - How long (in seconds) CDN & browser should cache
 * @param {number} [swrSeconds=60] - stale-while-revalidate window in seconds
 */
export function setCacheHeaders(res, ttlSeconds, swrSeconds = 60) {
  res.setHeader(
    'Cache-Control',
    `public, s-maxage=${ttlSeconds}, stale-while-revalidate=${swrSeconds}`
  );
}
