const BASE_URL = 'https://www.googleapis.com/drive/v3';

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      files: [],
      _missing_key: true,
      message: 'GOOGLE_DRIVE_API_KEY is not configured'
    });
  }

  try {
    const pathParts = Array.isArray(req.query.path)
      ? req.query.path
      : [req.query.path].filter(Boolean);
    let resourcePath = pathParts.join('/').trim();

    if (!resourcePath && req.url) {
      const cleanPath = String(req.url).split('?')[0];
      resourcePath = cleanPath.replace(/^\/api\/drive\/?/, '').replace(/^\/+/, '').trim();
    }

    if (!resourcePath) {
      return res.status(400).json({ error: 'Drive resource path is required' });
    }

    if (resourcePath.includes('..') || resourcePath.includes('\\')) {
      return res.status(400).json({ error: 'Invalid Drive resource path' });
    }

    const targetUrl = new URL(`${BASE_URL}/${resourcePath}`);
    for (const [key, value] of Object.entries(req.query || {})) {
      if (key === 'path') continue;
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item !== undefined) targetUrl.searchParams.append(key, String(item));
        });
      } else if (value !== undefined) {
        targetUrl.searchParams.set(key, String(value));
      }
    }

    targetUrl.searchParams.set('supportsAllDrives', 'true');
    targetUrl.searchParams.set('includeItemsFromAllDrives', 'true');
    targetUrl.searchParams.set('key', apiKey);

    const headers = {};
    if (process.env.GOOGLE_DRIVE_BEARER_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GOOGLE_DRIVE_BEARER_TOKEN}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(targetUrl.toString(), {
        method: 'GET',
        headers,
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      return res.status(response.status).json(data);
    }

    const buffer = await response.arrayBuffer();
    res.status(response.status);
    res.setHeader('Content-Type', contentType || 'application/octet-stream');
    return res.send(Buffer.from(buffer));
  } catch (error) {
    console.error('Drive proxy error:', error);
    return res.status(error.name === 'AbortError' ? 504 : 502).json({
      error: 'Failed to proxy Google Drive request'
    });
  }
};
