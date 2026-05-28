import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Utility
 *
 * On Vercel: environment variables are injected by the platform automatically.
 * No need to read .env files manually — that approach uses `fs` which is
 * unavailable in Vercel Edge runtime and unreliable in serverless.
 *
 * For local development: use a `.env` file and Vite will expose variables
 * that start with VITE_ to the frontend. For the API (Node/serverless),
 * Vite's dev server already loads .env via its own mechanism, so
 * process.env will be populated correctly via `vite-node` or the
 * vercel-api-plugin in vite.config.js.
 */

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] SUPABASE_URL or SUPABASE_ANON_KEY is not set. ' +
    'Logging will be skipped. Set these in Vercel Environment Variables or your local .env file.'
  );
}

// Initialize client only when both vars are available
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Logs an API request metric to Supabase database.
 * Fire-and-forget (non-blocking) — does not add latency to the response.
 *
 * @param {string} endpoint - e.g. '/api/alqanime/latest'
 * @param {number} status   - HTTP status code (200, 500, etc.)
 * @param {number} latency  - Response time in milliseconds
 */
export async function logApiRequest(endpoint, status, latency) {
  if (!supabase) {
    // Silent in production when Supabase is not configured; log locally
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Supabase Mock] ${endpoint} | ${status} | ${latency}ms`);
    }
    return;
  }

  // Non-blocking — intentionally not awaited
  supabase
    .from('api_requests')
    .insert([{
      endpoint,
      status: parseInt(status) || 200,
      latency: parseInt(latency) || 0,
    }])
    .then(({ error }) => {
      if (error) console.error('[Supabase Log Error]:', error.message);
    })
    .catch(err => {
      console.error('[Supabase Log Exception]:', err.message);
    });
}
