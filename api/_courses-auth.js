'use strict';

const crypto = require('crypto');
const { URLSearchParams } = require('url');

const SESSION_COOKIE_NAME = 'ms_lms_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

let googleCertsCache = {
  expiresAt: 0,
  keys: new Map()
};

let fallbackDevSecret = null;

function getSessionSecret() {
  if (process.env.AUTH_SESSION_SECRET && process.env.AUTH_SESSION_SECRET.length >= 16) {
    return process.env.AUTH_SESSION_SECRET;
  }
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('AUTH_SESSION_SECRET (min 16 chars) is required in production');
  }
  if (!fallbackDevSecret) {
    fallbackDevSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[LMS Auth] AUTH_SESSION_SECRET not set; using ephemeral local dev secret.');
  }
  return fallbackDevSecret;
}

function getAdminEmails() {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

function isAdminEmail(email) {
  if (!email) return false;
  return getAdminEmails().has(String(email).trim().toLowerCase());
}

function isSecureRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  if (proto === 'https') return true;
  if (req.socket && req.socket.encrypted) return true;
  return process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL);
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(str) {
  const normalized = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLen), 'base64');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), salt, 64);
    const storedBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

function signSessionToken(payload) {
  const secret = getSessionSecret();
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      sub: String(payload.sub),
      email: String(payload.email || '').toLowerCase(),
      role: payload.role || 'student',
      iat: now,
      exp: now + SESSION_TTL_SECONDS
    })
  );
  const data = `${header}.${body}`;
  const sig = base64UrlEncode(crypto.createHmac('sha256', secret).update(data).digest());
  return `${data}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const secret = getSessionSecret();
    const [headerB64, bodyB64, sigB64] = parts;
    const data = `${headerB64}.${bodyB64}`;
    const expected = crypto.createHmac('sha256', secret).update(data).digest();
    const actual = base64UrlDecode(sigB64);
    if (expected.length !== actual.length) return null;
    if (!crypto.timingSafeEqual(expected, actual)) return null;

    const payload = JSON.parse(base64UrlDecode(bodyB64).toString('utf8'));
    if (!payload.sub || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  if (!raw) return out;
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) return;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  });
  return out;
}

function setSessionCookie(req, res, token) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req, res) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function getAuthSession(req) {
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifySessionToken(token);
    if (verified) return verified;
  }
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE_NAME]) {
    return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  }
  return null;
}

async function fetchGooglePublicKeys() {
  const now = Date.now();
  if (googleCertsCache.expiresAt > now && googleCertsCache.keys.size > 0) {
    return googleCertsCache.keys;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(GOOGLE_CERTS_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Failed to fetch Google JWKS (${response.status})`);
    }
    const data = await response.json();
    const cacheControl = response.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const maxAgeMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;

    const map = new Map();
    if (Array.isArray(data.keys)) {
      data.keys.forEach((jwk) => {
        if (jwk && jwk.kid && jwk.kty === 'RSA') {
          const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
          map.set(jwk.kid, publicKey);
        }
      });
    }
    googleCertsCache = { expiresAt: now + maxAgeMs, keys: map };
    return map;
  } finally {
    clearTimeout(timeout);
  }
}

async function verifyGoogleIdToken(idToken) {
  const expectedAud = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!expectedAud) {
    throw new Error('GOOGLE_CLIENT_ID is not configured on the server');
  }
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Google credential token');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Google ID token');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
  const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Google token algorithm');
  }

  let keys = await fetchGooglePublicKeys();
  let key = keys.get(header.kid);
  if (!key) {
    // Force refresh once in case Google rotated signing keys
    googleCertsCache = { expiresAt: 0, keys: new Map() };
    keys = await fetchGooglePublicKeys();
    key = keys.get(header.kid);
  }
  if (!key) {
    throw new Error('Google signing key not found');
  }

  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
  const signature = base64UrlDecode(sigB64);
  const verified = crypto.verify('RSA-SHA256', signingInput, key, signature);
  if (!verified) {
    throw new Error('Invalid Google ID token signature');
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw new Error('Invalid Google token issuer');
  }
  if (payload.aud !== expectedAud) {
    throw new Error('Google token audience mismatch');
  }
  if (!payload.exp || Number(payload.exp) < now - 30) {
    throw new Error('Google ID token has expired');
  }
  if (!payload.email || (payload.email_verified !== true && payload.email_verified !== 'true')) {
    throw new Error('Google account email is not verified');
  }

  return {
    sub: String(payload.sub),
    email: String(payload.email).trim().toLowerCase(),
    name: String(payload.name || payload.email.split('@')[0]).trim(),
    avatar: typeof payload.picture === 'string' ? payload.picture : ''
  };
}

function getRouteSegments(req, prefix) {
  // Works identically in Express 5 (app.use('/api/courses', ...)) and Vercel catch-all ([...route].js)
  if (req.query && req.query.route) {
    if (Array.isArray(req.query.route)) {
      return req.query.route.map((s) => String(s).trim()).filter(Boolean);
    }
    return String(req.query.route)
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const rawPath = String(req.path || req.url || '').split('?')[0];
  let trimmed = rawPath;
  if (prefix && trimmed.startsWith(prefix)) {
    trimmed = trimmed.slice(prefix.length);
  }
  return trimmed
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .map((s) => {
      try {
        return decodeURIComponent(s.trim());
      } catch {
        return s.trim();
      }
    })
    .filter(Boolean);
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      return JSON.parse(req.body.toString('utf8'));
    } catch {
      return {};
    }
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    const trimmed = req.body.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return {};
      }
    }
    const params = new URLSearchParams(trimmed);
    const out = {};
    params.forEach((v, k) => { out[k] = v; });
    return out;
  }
  if (req.rawBody && typeof req.rawBody === 'string') {
    const trimmed = req.rawBody.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return {};
      }
    }
    const params = new URLSearchParams(trimmed);
    const out = {};
    params.forEach((v, k) => { out[k] = v; });
    return out;
  }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        data = '';
        resolve({});
      }
    });
    req.on('end', () => {
      req.rawBody = data;
      const trimmed = data.trim();
      if (!trimmed) return resolve({});
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          return resolve(JSON.parse(trimmed));
        } catch {
          return resolve({});
        }
      }
      const params = new URLSearchParams(trimmed);
      const out = {};
      params.forEach((v, k) => { out[k] = v; });
      return resolve(out);
    });
    req.on('error', () => resolve({}));
  });
}

async function getRawBody(req) {
  if (typeof req.rawBody === 'string') return req.rawBody;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  if (req.body && typeof req.body === 'object' && req.readableEnded) {
    return JSON.stringify(req.body);
  }
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => {
      const str = Buffer.concat(chunks).toString('utf8');
      req.rawBody = str;
      resolve(str);
    });
    req.on('error', () => resolve(''));
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  const email = String(user.email || '').toLowerCase();
  const role = isAdminEmail(email) || user.role === 'admin' ? 'admin' : 'student';
  return {
    id: String(user._id || user.id),
    name: String(user.name || ''),
    email,
    avatar: String(user.avatar || ''),
    provider: String(user.provider || 'email'),
    role,
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
    cart: Array.isArray(user.cart) ? user.cart : [],
    createdAt: user.createdAt || null
  };
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

function safeId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function setNoStore(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
}

module.exports = {
  SESSION_COOKIE_NAME,
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  setSessionCookie,
  clearSessionCookie,
  parseCookies,
  getAuthSession,
  verifyGoogleIdToken,
  getRouteSegments,
  parseJsonBody,
  getRawBody,
  sanitizeUser,
  isAdminEmail,
  slugify,
  safeId,
  setNoStore
};
