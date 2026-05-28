/**
 * CORS Utility for Vercel Serverless Functions
 * Centralized CORS configuration — no more copy-paste boilerplate.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers':
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version',
};

/**
 * Set CORS headers on the response object.
 * @param {object} res - Vercel/Node response object
 */
export function setCorsHeaders(res) {
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    res.setHeader(key, value);
  }
}

/**
 * Handle CORS preflight (OPTIONS) and set headers.
 * Returns true if the request was a preflight and has been handled (caller should return).
 * @param {object} req
 * @param {object} res
 * @returns {boolean} true if OPTIONS preflight was handled
 */
export function handleCors(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }
  return false;
}
