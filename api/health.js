module.exports = function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    ok: true,
    status: 'ready',
    timestamp: new Date().toISOString(),
    services: {
      youtube: Boolean(process.env.YOUTUBE_API_KEY),
      drive: Boolean(process.env.GOOGLE_DRIVE_API_KEY),
      chat: Boolean(process.env.GEMINI_API_KEY),
      contact: Boolean(process.env.MONGODB_URI),
      judge0: Boolean(process.env.RAPIDAPI_KEY),
      coursesAuth: Boolean(process.env.MONGODB_URI && process.env.AUTH_SESSION_SECRET),
      googleSignIn: Boolean(process.env.GOOGLE_CLIENT_ID),
      razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
    }
  });
};
