'use strict';

const { ObjectId } = require('mongodb');
const {
  getAuthSession,
  getRouteSegments,
  parseJsonBody,
  isAdminEmail,
  slugify,
  safeId,
  setNoStore
} = require('../_courses-auth');
const {
  isMongoConfigured,
  ensureLmsReady,
  listCoursesFromDbOrSeed,
  findCourseByIdOrSlug,
  sanitizeCourseForPublic,
  grantEnrollments,
  generateCertificateId,
  recalculateCourseRating
} = require('../_courses-db');

async function getEnrolledMap(db, userId) {
  if (!db || !userId) return new Map();
  const list = await db
    .collection('lms_enrollments')
    .find({ userId: String(userId) })
    .toArray();
  const map = new Map();
  list.forEach((doc) => {
    map.set(String(doc.courseId), doc);
  });
  return map;
}

function isSessionAdmin(session) {
  return Boolean(session && (session.role === 'admin' || isAdminEmail(session.email)));
}

function collectLectureIds(course) {
  const ids = [];
  const curriculum = Array.isArray(course && course.curriculum) ? course.curriculum : [];
  curriculum.forEach((sec) => {
    const list = Array.isArray(sec && sec.lectures) ? sec.lectures : [];
    list.forEach((l) => {
      if (l && l.id) ids.push(String(l.id));
    });
  });
  return ids;
}

module.exports = async function handler(req, res) {
  setNoStore(res);
  const segments = getRouteSegments(req, '/api/courses');
  const first = segments[0] || '';
  const second = segments[1] || '';
  const third = segments[2] || '';

  const session = getAuthSession(req);
  const mongoOk = isMongoConfigured();

  try {
    // --------------------------------------------------------
    // GET /api/courses (public catalog, strips paid video URLs)
    // --------------------------------------------------------
    if (req.method === 'GET' && !first) {
      const { courses, source } = await listCoursesFromDbOrSeed({ includeDrafts: false });
      let enrolledMap = new Map();
      let db = null;
      if (mongoOk && session) {
        try {
          db = await ensureLmsReady();
          enrolledMap = await getEnrolledMap(db, session.sub);
        } catch (err) {
          console.warn('Could not load user enrollments for catalog:', err.message);
        }
      }

      const category = String((req.query && req.query.category) || '').trim();
      const priceFilter = String((req.query && req.query.price) || '').trim().toLowerCase();
      const levelFilter = String((req.query && req.query.level) || '').trim().toLowerCase();
      const query = String((req.query && req.query.q) || '').trim().toLowerCase();
      const sort = String((req.query && req.query.sort) || 'featured').trim().toLowerCase();

      let sanitized = courses.map((c) => {
        const cid = String(c.id || c.slug);
        const enrolled = enrolledMap.has(cid) || enrolledMap.has(String(c.slug));
        return sanitizeCourseForPublic(c, { enrolled, includeFullContent: false });
      });

      if (category && category.toLowerCase() !== 'all') {
        sanitized = sanitized.filter((c) => c.category.toLowerCase() === category.toLowerCase());
      }
      if (priceFilter === 'free') {
        sanitized = sanitized.filter((c) => c.isFree || c.price === 0);
      } else if (priceFilter === 'paid') {
        sanitized = sanitized.filter((c) => !c.isFree && c.price > 0);
      }
      if (levelFilter && levelFilter !== 'all') {
        sanitized = sanitized.filter((c) => c.level.toLowerCase().includes(levelFilter));
      }
      if (query) {
        sanitized = sanitized.filter((c) => {
          const hay = [c.title, c.subtitle, c.description, c.category, c.level, ...(c.tags || [])]
            .join(' ')
            .toLowerCase();
          return hay.includes(query);
        });
      }

      if (sort === 'price-asc') {
        sanitized.sort((a, b) => a.price - b.price);
      } else if (sort === 'price-desc') {
        sanitized.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating') {
        sanitized.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      } else if (sort === 'students') {
        sanitized.sort((a, b) => b.enrollmentCount - a.enrollmentCount);
      } else {
        sanitized.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller) || b.enrollmentCount - a.enrollmentCount);
      }

      const categories = Array.from(new Set(courses.map((c) => String(c.category || 'General')))).sort();

      return res.status(200).json({
        ok: true,
        source,
        total: sanitized.length,
        categories,
        courses: sanitized
      });
    }

    // --------------------------------------------------------
    // AUTHENTICATED USER ROUTES
    // --------------------------------------------------------
    if (first === 'my-learning' && req.method === 'GET') {
      if (!session) return res.status(401).json({ error: 'Please sign in to view your courses.' });
      if (!mongoOk) return res.status(503).json({ error: 'MONGODB_URI is not configured.' });

      const db = await ensureLmsReady();
      const user = ObjectId.isValid(session.sub)
        ? await db.collection('lms_users').findOne({ _id: new ObjectId(session.sub) })
        : null;
      const enrollments = await db
        .collection('lms_enrollments')
        .find({ userId: String(session.sub) })
        .sort({ updatedAt: -1, enrolledAt: -1 })
        .toArray();

      const enrolledIds = enrollments.map((e) => e.courseId);
      const wishlistIds = (user && Array.isArray(user.wishlist)) ? user.wishlist : [];
      const allIds = Array.from(new Set([...enrolledIds, ...wishlistIds]));

      const courseDocs = allIds.length
        ? await db
            .collection('lms_courses')
            .find({ $or: [{ id: { $in: allIds } }, { slug: { $in: allIds } }] })
            .toArray()
        : [];
      const byId = new Map();
      courseDocs.forEach((doc) => {
        byId.set(String(doc.id), doc);
        byId.set(String(doc.slug), doc);
      });

      const myCourses = enrollments
        .map((e) => {
          const doc = byId.get(String(e.courseId));
          if (!doc) return null;
          return {
            course: sanitizeCourseForPublic(doc, { enrolled: true, includeFullContent: false }),
            enrollment: {
              source: e.source,
              enrolledAt: e.enrolledAt,
              progress: Number(e.progress) || 0,
              completedLessons: Array.isArray(e.completedLessons) ? e.completedLessons : [],
              lastLessonId: e.lastLessonId || null,
              completedAt: e.completedAt || null,
              certificateId: e.certificateId || null
            }
          };
        })
        .filter(Boolean);

      const wishlist = wishlistIds
        .map((id) => {
          const doc = byId.get(String(id));
          if (!doc) return null;
          const isEnrolled = enrolledIds.includes(String(doc.id)) || enrolledIds.includes(String(doc.slug));
          return sanitizeCourseForPublic(doc, { enrolled: isEnrolled, includeFullContent: false });
        })
        .filter(Boolean);

      return res.status(200).json({ ok: true, courses: myCourses, wishlist });
    }

    if (first === 'cart' && second === 'sync' && req.method === 'POST') {
      if (!session) return res.status(401).json({ error: 'Please sign in.' });
      if (!mongoOk) return res.status(503).json({ error: 'MONGODB_URI is not configured.' });
      const db = await ensureLmsReady();
      const body = await parseJsonBody(req);
      const cart = Array.isArray(body.cart)
        ? Array.from(new Set(body.cart.map((x) => String(x || '').trim()).filter(Boolean))).slice(0, 50)
        : [];
      if (ObjectId.isValid(session.sub)) {
        await db.collection('lms_users').updateOne(
          { _id: new ObjectId(session.sub) },
          { $set: { cart, updatedAt: new Date() } }
        );
      }
      return res.status(200).json({ ok: true, cart });
    }

    if (first === 'wishlist' && second === 'toggle' && req.method === 'POST') {
      if (!session) return res.status(401).json({ error: 'Please sign in to save courses.' });
      if (!mongoOk) return res.status(503).json({ error: 'MONGODB_URI is not configured.' });
      const db = await ensureLmsReady();
      const body = await parseJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      if (!courseId) return res.status(400).json({ error: 'courseId is required' });

      const user = await db.collection('lms_users').findOne({ _id: new ObjectId(session.sub) });
      const current = Array.isArray(user && user.wishlist) ? user.wishlist : [];
      const exists = current.includes(courseId);
      const updated = exists ? current.filter((id) => id !== courseId) : [...current, courseId];

      await db.collection('lms_users').updateOne(
        { _id: new ObjectId(session.sub) },
        { $set: { wishlist: updated, updatedAt: new Date() } }
      );
      return res.status(200).json({ ok: true, wished: !exists, wishlist: updated });
    }

    // --------------------------------------------------------
    // ADMIN STUDIO ROUTES
    // --------------------------------------------------------
    if (first === 'admin') {
      if (!session) return res.status(401).json({ error: 'Authentication required.' });
      if (!isSessionAdmin(session)) {
        return res.status(403).json({ error: 'Admin access denied. Add your email to ADMIN_EMAILS in environment variables.' });
      }
      if (!mongoOk) return res.status(503).json({ error: 'MONGODB_URI is not configured.' });
      const db = await ensureLmsReady();

      if (second === 'overview' && req.method === 'GET') {
        const [courses, orders, coupons, enrollmentCount, paidEnrollmentCount, freeEnrollmentCount, userCount] =
          await Promise.all([
            db.collection('lms_courses').find({}).sort({ updatedAt: -1, createdAt: -1 }).toArray(),
            db.collection('lms_orders').find({}).sort({ createdAt: -1 }).limit(50).toArray(),
            db.collection('lms_coupons').find({}).sort({ createdAt: -1 }).toArray(),
            db.collection('lms_enrollments').countDocuments({}),
            db.collection('lms_enrollments').countDocuments({ source: 'razorpay' }),
            db.collection('lms_enrollments').countDocuments({ source: 'free' }),
            db.collection('lms_users').countDocuments({})
          ]);

        const revenueAgg = await db
          .collection('lms_orders')
          .aggregate([
            { $match: { status: 'paid' } },
            { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }
          ])
          .toArray();

        return res.status(200).json({
          ok: true,
          stats: {
            totalRevenue: revenueAgg[0] ? revenueAgg[0].total : 0,
            paidOrders: revenueAgg[0] ? revenueAgg[0].count : 0,
            totalCourses: courses.length,
            publishedCourses: courses.filter((c) => c.status === 'Published').length,
            totalStudents: userCount,
            totalEnrollments: enrollmentCount,
            paidEnrollments: paidEnrollmentCount,
            freeEnrollments: freeEnrollmentCount
          },
          courses,
          orders,
          coupons
        });
      }

      if (second === 'courses' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const title = String(body.title || '').trim();
        if (!title) return res.status(400).json({ error: 'Course title is required.' });

        const slug = slugify(body.slug || body.id || title);
        if (!slug) return res.status(400).json({ error: 'Valid slug or title is required.' });

        const price = body.isFree ? 0 : Math.max(0, Math.round(Number(body.price) || 0));
        const originalPrice = Math.max(price, Math.round(Number(body.originalPrice) || 0));

        const cleanCurriculum = Array.isArray(body.curriculum)
          ? body.curriculum.map((sec, sIdx) => ({
              id: String((sec && sec.id) || safeId(`sec${sIdx + 1}`)),
              title: String((sec && sec.title) || `Section ${sIdx + 1}`).trim(),
              lectures: Array.isArray(sec && sec.lectures)
                ? sec.lectures.map((lec, lIdx) => ({
                    id: String((lec && lec.id) || safeId(`lec${lIdx + 1}`)),
                    title: String((lec && lec.title) || `Lecture ${lIdx + 1}`).trim(),
                    duration: String((lec && lec.duration) || '').trim(),
                    type: String((lec && lec.type) || 'video'),
                    isPreview: Boolean(lec && lec.isPreview),
                    videoUrl: String((lec && lec.videoUrl) || '').trim(),
                    summary: String((lec && lec.summary) || '').trim(),
                    resources: Array.isArray(lec && lec.resources)
                      ? lec.resources
                          .filter((r) => r && (r.title || r.url))
                          .map((r) => ({ title: String(r.title || 'Resource').trim(), url: String(r.url || '').trim() }))
                      : []
                  }))
                : []
            }))
          : [];

        const totalLecCount = cleanCurriculum.reduce((sum, s) => sum + s.lectures.length, 0);
        const now = new Date();
        const docFields = {
          id: slug,
          slug,
          title,
          shortTitle: String(body.shortTitle || title).trim().slice(0, 80),
          subtitle: String(body.subtitle || body.description || '').trim(),
          description: String(body.description || body.subtitle || '').trim(),
          fullDescription: String(body.fullDescription || body.description || '').trim(),
          category: String(body.category || 'Generative AI').trim(),
          level: String(body.level || 'Beginner').trim(),
          language: String(body.language || 'English').trim(),
          lectures: Number(body.lectures) > 0 ? Number(body.lectures) : totalLecCount,
          duration: String(body.duration || '').trim(),
          price,
          originalPrice,
          currency: 'INR',
          isFree: price === 0 || Boolean(body.isFree),
          featured: Boolean(body.featured),
          bestseller: Boolean(body.bestseller),
          status: ['Published', 'Coming Soon', 'Draft'].includes(body.status) ? body.status : 'Published',
          thumbnail: String(body.thumbnail || '../images/course-genai.jpg').trim(),
          trailerUrl: String(body.trailerUrl || '').trim(),
          tags: Array.isArray(body.tags)
            ? body.tags.map((t) => String(t).trim()).filter(Boolean)
            : String(body.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
          learningOutcomes: Array.isArray(body.learningOutcomes)
            ? body.learningOutcomes.map((t) => String(t).trim()).filter(Boolean)
            : String(body.learningOutcomes || '').split('\n').map((t) => t.trim()).filter(Boolean),
          requirements: Array.isArray(body.requirements)
            ? body.requirements.map((t) => String(t).trim()).filter(Boolean)
            : String(body.requirements || '').split('\n').map((t) => t.trim()).filter(Boolean),
          updatedAtLabel: now.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
          curriculum: cleanCurriculum,
          updatedAt: now
        };

        const existingSlug = body.originalSlug ? String(body.originalSlug).trim() : slug;
        const existing = await db.collection('lms_courses').findOne({ $or: [{ slug: existingSlug }, { id: existingSlug }] });

        if (existing) {
          await db.collection('lms_courses').updateOne(
            { _id: existing._id },
            { $set: { ...docFields, id: existing.id || slug, slug: existing.slug || slug } }
          );
          const updated = await db.collection('lms_courses').findOne({ _id: existing._id });
          return res.status(200).json({ ok: true, course: updated, updated: true });
        }

        const inserted = {
          ...docFields,
          rating: 0,
          reviewCount: 0,
          enrollmentCount: 0,
          createdAt: now
        };
        await db.collection('lms_courses').insertOne(inserted);
        return res.status(201).json({ ok: true, course: inserted, created: true });
      }

      if (second === 'courses' && third && req.method === 'DELETE') {
        const result = await db.collection('lms_courses').deleteOne({ $or: [{ slug: third }, { id: third }] });
        if (!result.deletedCount) {
          return res.status(404).json({ error: 'Course not found.' });
        }
        return res.status(200).json({ ok: true, deleted: third });
      }

      if (second === 'coupons' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const code = String(body.code || '').trim().toUpperCase();
        if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
          return res.status(400).json({ error: 'Coupon code must be 3–24 letters, numbers, - or _.' });
        }
        const discountType = body.discountType === 'flat' ? 'flat' : 'percent';
        const discountValue = Math.max(1, Number(body.discountValue) || 10);
        const doc = {
          code,
          discountType,
          discountValue: discountType === 'percent' ? Math.min(95, discountValue) : discountValue,
          minAmount: Math.max(0, Number(body.minAmount) || 0),
          maxUses: Math.max(1, Number(body.maxUses) || 500),
          active: body.active !== false,
          description: String(body.description || '').trim(),
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
          updatedAt: new Date()
        };
        await db.collection('lms_coupons').updateOne(
          { code },
          { $set: doc, $setOnInsert: { usedCount: 0, createdAt: new Date() } },
          { upsert: true }
        );
        return res.status(200).json({ ok: true, coupon: doc });
      }

      if (second === 'enroll' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const courseId = String(body.courseId || '').trim();
        if (!email || !courseId) return res.status(400).json({ error: 'Student email and courseId are required.' });
        const student = await db.collection('lms_users').findOne({ email });
        if (!student) {
          return res.status(404).json({ error: 'No student account found for that email. Ask them to sign in once first.' });
        }
        const granted = await grantEnrollments(db, {
          userId: String(student._id),
          courseIds: [courseId],
          source: 'admin'
        });
        return res.status(200).json({ ok: true, granted });
      }

      return res.status(404).json({ error: 'Admin endpoint not found' });
    }

    // --------------------------------------------------------
    // COURSE-SPECIFIC ROUTES (/api/courses/:slug[/...])
    // --------------------------------------------------------
    const slug = first;
    const course = await findCourseByIdOrSlug(slug, { includeDrafts: isSessionAdmin(session) });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const canonicalCourseId = String(course.id || course.slug);

    // GET /api/courses/:slug
    if (req.method === 'GET' && !second) {
      let enrolled = false;
      let reviews = [];
      let myReview = null;
      if (mongoOk) {
        try {
          const db = await ensureLmsReady();
          if (session) {
            const enr = await db.collection('lms_enrollments').findOne({
              userId: String(session.sub),
              courseId: { $in: [canonicalCourseId, String(course.slug)] }
            });
            enrolled = Boolean(enr);
            myReview = await db.collection('lms_reviews').findOne({
              userId: String(session.sub),
              courseId: canonicalCourseId
            });
          }
          reviews = await db
            .collection('lms_reviews')
            .find({ courseId: canonicalCourseId })
            .sort({ createdAt: -1 })
            .limit(30)
            .toArray();
        } catch (err) {
          console.warn('Could not load reviews/enrollment for course detail:', err.message);
        }
      }
      return res.status(200).json({
        ok: true,
        course: sanitizeCourseForPublic(course, { enrolled, includeFullContent: false }),
        reviews: reviews.map((r) => ({
          id: String(r._id),
          rating: r.rating,
          comment: r.comment,
          userName: r.userName,
          userAvatar: r.userAvatar || '',
          createdAt: r.createdAt
        })),
        myReview: myReview
          ? { rating: myReview.rating, comment: myReview.comment }
          : null
      });
    }

    // POST /api/courses/:slug/enroll-free
    if (req.method === 'POST' && second === 'enroll-free') {
      if (!session) return res.status(401).json({ error: 'Please sign in to enroll.' });
      if (!mongoOk) return res.status(503).json({ error: 'Database is not configured yet.' });
      const isFree = Boolean(course.isFree) || Number(course.price) === 0;
      if (!isFree) {
        return res.status(403).json({ error: 'This is a paid course. Please complete checkout to unlock access.' });
      }
      const db = await ensureLmsReady();
      await grantEnrollments(db, {
        userId: session.sub,
        courseIds: [canonicalCourseId],
        source: 'free'
      });
      return res.status(200).json({ ok: true, enrolled: true, courseId: canonicalCourseId });
    }

    // GET /api/courses/:slug/learn (STRICT ENTITLEMENT GATE)
    if (req.method === 'GET' && second === 'learn') {
      if (!session) {
        return res.status(401).json({ error: 'Please sign in to access course lectures.' });
      }
      if (!mongoOk) {
        return res.status(503).json({ error: 'Database is not configured yet.' });
      }
      const db = await ensureLmsReady();
      let enrollment = await db.collection('lms_enrollments').findOne({
        userId: String(session.sub),
        courseId: { $in: [canonicalCourseId, String(course.slug)] }
      });

      const isAdmin = isSessionAdmin(session);
      if (!enrollment && !isAdmin) {
        return res.status(403).json({
          error: 'You do not have access to this course yet. Please enroll or complete payment first.',
          code: 'NOT_ENROLLED',
          isFree: Boolean(course.isFree) || Number(course.price) === 0
        });
      }

      const user = ObjectId.isValid(session.sub)
        ? await db.collection('lms_users').findOne({ _id: new ObjectId(session.sub) })
        : null;

      return res.status(200).json({
        ok: true,
        course: sanitizeCourseForPublic(course, { enrolled: true, includeFullContent: true }),
        studentName: (user && user.name) || session.email || 'Student',
        enrollment: enrollment
          ? {
              source: enrollment.source,
              enrolledAt: enrollment.enrolledAt,
              progress: Number(enrollment.progress) || 0,
              completedLessons: Array.isArray(enrollment.completedLessons) ? enrollment.completedLessons : [],
              lastLessonId: enrollment.lastLessonId || null,
              notes: Array.isArray(enrollment.notes) ? enrollment.notes : [],
              completedAt: enrollment.completedAt || null,
              certificateId: enrollment.certificateId || null
            }
          : {
              source: 'admin-preview',
              enrolledAt: new Date(),
              progress: 0,
              completedLessons: [],
              lastLessonId: null,
              notes: [],
              completedAt: null,
              certificateId: null
            }
      });
    }

    // POST /api/courses/:slug/progress
    if (req.method === 'POST' && second === 'progress') {
      if (!session) return res.status(401).json({ error: 'Please sign in.' });
      if (!mongoOk) return res.status(503).json({ error: 'Database is not configured.' });
      const db = await ensureLmsReady();
      const enrollment = await db.collection('lms_enrollments').findOne({
        userId: String(session.sub),
        courseId: { $in: [canonicalCourseId, String(course.slug)] }
      });
      if (!enrollment) return res.status(403).json({ error: 'Enroll in this course to save progress.' });

      const body = await parseJsonBody(req);
      const lessonId = String(body.lessonId || '').trim();
      const allIds = collectLectureIds(course);
      const completedSet = new Set(Array.isArray(enrollment.completedLessons) ? enrollment.completedLessons : []);

      if (lessonId && typeof body.completed === 'boolean') {
        if (body.completed) completedSet.add(lessonId);
        else completedSet.delete(lessonId);
      }

      const validCompleted = Array.from(completedSet).filter((id) => !allIds.length || allIds.includes(id));
      const progress = allIds.length > 0 ? Math.min(100, Math.round((validCompleted.length / allIds.length) * 100)) : 0;
      const now = new Date();
      let completedAt = enrollment.completedAt || null;
      let certificateId = enrollment.certificateId || null;
      if (progress === 100 && !certificateId) {
        completedAt = now;
        certificateId = generateCertificateId(canonicalCourseId, session.sub);
      }

      await db.collection('lms_enrollments').updateOne(
        { _id: enrollment._id },
        {
          $set: {
            completedLessons: validCompleted,
            lastLessonId: lessonId || enrollment.lastLessonId || null,
            progress,
            completedAt,
            certificateId,
            updatedAt: now
          }
        }
      );

      return res.status(200).json({
        ok: true,
        progress,
        completedLessons: validCompleted,
        lastLessonId: lessonId || enrollment.lastLessonId || null,
        completedAt,
        certificateId
      });
    }

    // POST /api/courses/:slug/notes
    if (req.method === 'POST' && second === 'notes') {
      if (!session) return res.status(401).json({ error: 'Please sign in.' });
      if (!mongoOk) return res.status(503).json({ error: 'Database is not configured.' });
      const db = await ensureLmsReady();
      const enrollment = await db.collection('lms_enrollments').findOne({
        userId: String(session.sub),
        courseId: { $in: [canonicalCourseId, String(course.slug)] }
      });
      if (!enrollment) return res.status(403).json({ error: 'Enroll in this course to save notes.' });

      const body = await parseJsonBody(req);
      let notes = Array.isArray(enrollment.notes) ? [...enrollment.notes] : [];

      if (body.action === 'delete' && body.noteId) {
        notes = notes.filter((n) => n.id !== String(body.noteId));
      } else {
        const text = String(body.text || '').trim();
        if (!text || text.length > 2000) {
          return res.status(400).json({ error: 'Note text must be 1–2000 characters.' });
        }
        notes.unshift({
          id: safeId('note'),
          lessonId: String(body.lessonId || ''),
          lessonTitle: String(body.lessonTitle || '').slice(0, 120),
          text,
          createdAt: new Date().toISOString()
        });
        notes = notes.slice(0, 100);
      }

      await db.collection('lms_enrollments').updateOne(
        { _id: enrollment._id },
        { $set: { notes, updatedAt: new Date() } }
      );
      return res.status(200).json({ ok: true, notes });
    }

    // POST /api/courses/:slug/reviews
    if (req.method === 'POST' && second === 'reviews') {
      if (!session) return res.status(401).json({ error: 'Please sign in to submit a review.' });
      if (!mongoOk) return res.status(503).json({ error: 'Database is not configured.' });
      const db = await ensureLmsReady();
      const enrollment = await db.collection('lms_enrollments').findOne({
        userId: String(session.sub),
        courseId: { $in: [canonicalCourseId, String(course.slug)] }
      });
      if (!enrollment) {
        return res.status(403).json({ error: 'Only enrolled students can rate and review this course.' });
      }

      const body = await parseJsonBody(req);
      const rating = Math.round(Number(body.rating));
      const comment = String(body.comment || '').trim();
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
      }
      if (comment.length > 1500) {
        return res.status(400).json({ error: 'Review comment is too long (max 1500 chars).' });
      }

      const user = ObjectId.isValid(session.sub)
        ? await db.collection('lms_users').findOne({ _id: new ObjectId(session.sub) })
        : null;

      await db.collection('lms_reviews').updateOne(
        { userId: String(session.sub), courseId: canonicalCourseId },
        {
          $set: {
            rating,
            comment,
            userName: (user && user.name) || 'Student',
            userAvatar: (user && user.avatar) || '',
            updatedAt: new Date()
          },
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      );

      const agg = await recalculateCourseRating(db, canonicalCourseId);
      return res.status(200).json({ ok: true, ...agg });
    }

    return res.status(404).json({ error: 'Courses endpoint not found' });
  } catch (error) {
    console.error('Courses API error:', error);
    return res.status(500).json({ error: 'Course platform server error' });
  }
};
