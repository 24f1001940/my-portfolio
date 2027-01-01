'use strict';

const { ObjectId } = require('mongodb');
const {
  hashPassword,
  verifyPassword,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  parseCookies,
  getAuthSession,
  verifyGoogleIdToken,
  getRouteSegments,
  parseJsonBody,
  sanitizeUser,
  isAdminEmail,
  setNoStore
} = require('./_courses-auth');
const { ensureLmsReady, isMongoConfigured } = require('./_courses-db');
const { isRazorpayConfigured } = require('./_courses-razorpay');

async function getUserBySessionId(db, sub) {
  if (!sub) return null;
  try {
    return await db.collection('lms_users').findOne({ _id: new ObjectId(sub) });
  } catch {
    return null;
  }
}

async function mergeUserCollections(db, userId, guestCart, guestWishlist) {
  const updates = {};
  const validIds = (arr) =>
    Array.isArray(arr)
      ? Array.from(new Set(arr.map((x) => String(x || '').trim()).filter((s) => s && s.length <= 120))).slice(0, 50)
      : [];

  const cartItems = validIds(guestCart);
  const wishItems = validIds(guestWishlist);
  if (cartItems.length > 0) {
    updates.cart = { $each: cartItems };
  }
  if (wishItems.length > 0) {
    updates.wishlist = { $each: wishItems };
  }
  if (Object.keys(updates).length > 0) {
    await db.collection('lms_users').updateOne(
      { _id: new ObjectId(userId) },
      { $addToSet: updates, $set: { updatedAt: new Date() } }
    );
  }
}

async function getEnrolledIds(db, userId) {
  const rows = await db
    .collection('lms_enrollments')
    .find({ userId: String(userId) }, { projection: { courseId: 1 } })
    .toArray();
  return rows.map((r) => String(r.courseId));
}

function getAuthPayloadResponse(user, enrolledCourseIds) {
  return {
    ok: true,
    user: sanitizeUser(user),
    enrolledCourseIds: enrolledCourseIds || []
  };
}

module.exports = async function handler(req, res) {
  setNoStore(res);
  const segments = getRouteSegments(req, '/api/auth');
  const route = segments[0] || '';

  try {
    // --------------------------------------------------------
    // GET /api/auth/config
    // --------------------------------------------------------
    if (req.method === 'GET' && route === 'config') {
      const googleClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
      const razorpayKeyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
      return res.status(200).json({
        ok: true,
        mongoConfigured: isMongoConfigured(),
        authConfigured: isMongoConfigured() && Boolean(process.env.AUTH_SESSION_SECRET || !process.env.VERCEL),
        googleClientId: googleClientId || null,
        googleEnabled: Boolean(googleClientId),
        razorpayKeyId: isRazorpayConfigured() ? razorpayKeyId : null,
        paymentsConfigured: isRazorpayConfigured() && isMongoConfigured(),
        adminConfigured: Boolean(process.env.ADMIN_EMAILS),
        currency: 'INR'
      });
    }

    // --------------------------------------------------------
    // POST /api/auth/logout
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'logout') {
      clearSessionCookie(req, res);
      return res.status(200).json({ ok: true });
    }

    // --------------------------------------------------------
    // GET /api/auth/me
    // --------------------------------------------------------
    if (req.method === 'GET' && route === 'me') {
      const session = getAuthSession(req);
      if (!session || !isMongoConfigured()) {
        return res.status(200).json({ ok: true, user: null, enrolledCourseIds: [] });
      }
      const db = await ensureLmsReady();
      const user = await getUserBySessionId(db, session.sub);
      if (!user) {
        clearSessionCookie(req, res);
        return res.status(200).json({ ok: true, user: null, enrolledCourseIds: [] });
      }
      const enrolledCourseIds = await getEnrolledIds(db, user._id);
      return res.status(200).json(getAuthPayloadResponse(user, enrolledCourseIds));
    }

    if (!isMongoConfigured()) {
      return res.status(503).json({
        error: 'Database is not configured yet. Add MONGODB_URI to enable accounts, sign-in, and enrollments.'
      });
    }

    const db = await ensureLmsReady();
    const body = await parseJsonBody(req);

    // --------------------------------------------------------
    // POST /api/auth/google-redirect (GIS redirect mode — works in ALL browsers & WebViews!)
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'google-redirect') {
      const credential = String(body.credential || '').trim();
      const cookies = parseCookies(req);
      const rawReturn = String(cookies.ms_lms_return_to || (req.query && req.query.returnTo) || body.returnTo || body.state || '/courses/courses.html').trim();
      const safeReturn =
        rawReturn.startsWith('/courses/') && !rawReturn.startsWith('//')
          ? rawReturn
          : '/courses/courses.html';
      const redirectWithError = (msg) => {
        const sep = safeReturn.includes('?') ? '&' : '?';
        res.status(302).setHeader('Location', `${safeReturn}${sep}auth_error=${encodeURIComponent(msg)}`);
        return res.end();
      };

      if (!credential) {
        return redirectWithError('Google did not return a sign-in credential. Please try again.');
      }

      let googleUser;
      try {
        googleUser = await verifyGoogleIdToken(credential);
      } catch (verifyErr) {
        console.error('Google redirect token verification failed:', verifyErr.message);
        return redirectWithError(verifyErr.message || 'Invalid Google sign-in token');
      }

      const now = new Date();
      const role = isAdminEmail(googleUser.email) ? 'admin' : 'student';
      let user = await db.collection('lms_users').findOne({ email: googleUser.email });

      if (!user) {
        const doc = {
          name: googleUser.name,
          email: googleUser.email,
          avatar: googleUser.avatar,
          provider: 'google',
          googleSub: googleUser.sub,
          passwordHash: null,
          role,
          wishlist: [],
          cart: [],
          createdAt: now,
          updatedAt: now
        };
        const result = await db.collection('lms_users').insertOne(doc);
        user = { ...doc, _id: result.insertedId };
      } else {
        await db.collection('lms_users').updateOne(
          { _id: user._id },
          {
            $set: {
              name: user.name || googleUser.name,
              avatar: googleUser.avatar || user.avatar || '',
              googleSub: googleUser.sub,
              role: role === 'admin' ? 'admin' : user.role || 'student',
              updatedAt: now
            }
          }
        );
        user = await db.collection('lms_users').findOne({ _id: user._id });
      }

      const token = signSessionToken({
        sub: String(user._id),
        email: user.email,
        role: isAdminEmail(user.email) ? 'admin' : user.role || 'student'
      });
      setSessionCookie(req, res, token);
      const sep = safeReturn.includes('?') ? '&' : '?';
      res.status(302).setHeader('Location', `${safeReturn}${sep}signed_in=google`);
      return res.end();
    }

    // --------------------------------------------------------
    // POST /api/auth/google
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'google') {
      const credential = String(body.credential || '').trim();
      if (!credential) {
        return res.status(400).json({ error: 'Missing Google sign-in credential' });
      }

      let googleUser;
      try {
        googleUser = await verifyGoogleIdToken(credential);
      } catch (verifyErr) {
        console.error('Google token verification failed:', verifyErr.message);
        return res.status(401).json({ error: verifyErr.message || 'Invalid Google sign-in token' });
      }

      const now = new Date();
      const role = isAdminEmail(googleUser.email) ? 'admin' : 'student';
      let user = await db.collection('lms_users').findOne({ email: googleUser.email });

      if (!user) {
        const doc = {
          name: googleUser.name,
          email: googleUser.email,
          avatar: googleUser.avatar,
          provider: 'google',
          googleSub: googleUser.sub,
          passwordHash: null,
          role,
          wishlist: [],
          cart: [],
          createdAt: now,
          updatedAt: now
        };
        const result = await db.collection('lms_users').insertOne(doc);
        user = { ...doc, _id: result.insertedId };
      } else {
        await db.collection('lms_users').updateOne(
          { _id: user._id },
          {
            $set: {
              name: user.name || googleUser.name,
              avatar: googleUser.avatar || user.avatar || '',
              googleSub: googleUser.sub,
              role: role === 'admin' ? 'admin' : user.role || 'student',
              updatedAt: now
            }
          }
        );
        user = await db.collection('lms_users').findOne({ _id: user._id });
      }

      await mergeUserCollections(db, user._id, body.guestCart, body.guestWishlist);
      user = await db.collection('lms_users').findOne({ _id: user._id });
      const enrolledCourseIds = await getEnrolledIds(db, user._id);

      const token = signSessionToken({
        sub: String(user._id),
        email: user.email,
        role: isAdminEmail(user.email) ? 'admin' : user.role || 'student'
      });
      setSessionCookie(req, res, token);
      return res.status(200).json(getAuthPayloadResponse(user, enrolledCourseIds));
    }

    // --------------------------------------------------------
    // POST /api/auth/register
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!name || name.length < 2 || name.length > 80) {
        return res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (password.length < 8 || password.length > 128) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      }

      const existing = await db.collection('lms_users').findOne({ email });
      if (existing) {
        return res.status(409).json({
          error: existing.provider === 'google'
            ? 'This email is already registered via Google. Please click "Sign in with Google".'
            : 'An account with this email already exists. Please sign in instead.'
        });
      }

      const now = new Date();
      const role = isAdminEmail(email) ? 'admin' : 'student';
      const doc = {
        name,
        email,
        avatar: '',
        provider: 'email',
        googleSub: null,
        passwordHash: hashPassword(password),
        role,
        wishlist: [],
        cart: [],
        createdAt: now,
        updatedAt: now
      };
      const result = await db.collection('lms_users').insertOne(doc);
      let user = { ...doc, _id: result.insertedId };

      await mergeUserCollections(db, user._id, body.guestCart, body.guestWishlist);
      user = await db.collection('lms_users').findOne({ _id: user._id });

      const token = signSessionToken({ sub: String(user._id), email: user.email, role });
      setSessionCookie(req, res, token);
      return res.status(201).json(getAuthPayloadResponse(user, []));
    }

    // --------------------------------------------------------
    // POST /api/auth/login
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      let user = await db.collection('lms_users').findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      if (!user.passwordHash) {
        return res.status(401).json({
          error: 'This account uses Google Sign-In. Please click "Continue with Google".'
        });
      }
      if (!verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      await mergeUserCollections(db, user._id, body.guestCart, body.guestWishlist);
      user = await db.collection('lms_users').findOne({ _id: user._id });
      const enrolledCourseIds = await getEnrolledIds(db, user._id);

      const role = isAdminEmail(user.email) ? 'admin' : user.role || 'student';
      const token = signSessionToken({ sub: String(user._id), email: user.email, role });
      setSessionCookie(req, res, token);
      return res.status(200).json(getAuthPayloadResponse(user, enrolledCourseIds));
    }

    return res.status(404).json({ error: 'Auth endpoint not found' });
  } catch (error) {
    console.error('Auth API error:', error);
    return res.status(500).json({ error: 'Authentication service error' });
  }
};
