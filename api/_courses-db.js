'use strict';

const crypto = require('crypto');
const { getDb } = require('./_mongo');
const { SEED_COURSES, SEED_COUPONS } = require('./_courses-seed');

let initializedPromise = null;

function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

function extractYouTubeId(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    }
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx !== -1 && parts[embedIdx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return '';
  }
  return '';
}

function countCurriculumLectures(curriculum) {
  if (!Array.isArray(curriculum)) return 0;
  return curriculum.reduce((sum, sec) => {
    return sum + (Array.isArray(sec && sec.lectures) ? sec.lectures.length : 0);
  }, 0);
}

function computeTotalPreviewLectures(curriculum) {
  if (!Array.isArray(curriculum)) return 0;
  return curriculum.reduce((sum, sec) => {
    const list = Array.isArray(sec && sec.lectures) ? sec.lectures : [];
    return sum + list.filter((l) => Boolean(l && l.isPreview)).length;
  }, 0);
}

/**
 * Strip private video URLs and downloadable resources from paid lectures.
 * Used for EVERY public catalog and course-detail response.
 */
function sanitizeCourseForPublic(course, options = {}) {
  if (!course) return null;
  const includeFullContent = Boolean(options.includeFullContent);
  const enrolled = Boolean(options.enrolled);
  const curriculum = Array.isArray(course.curriculum) ? course.curriculum : [];
  const price = Math.max(0, Number(course.price) || 0);
  const originalPrice = Math.max(0, Number(course.originalPrice) || 0);
  const isFree = Boolean(course.isFree) || price === 0;
  const discountPercent =
    !isFree && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const safeCurriculum = curriculum.map((sec, sIdx) => {
    const rawLectures = Array.isArray(sec && sec.lectures) ? sec.lectures : [];
    return {
      id: String(sec.id || `sec-${sIdx + 1}`),
      title: String(sec.title || `Section ${sIdx + 1}`),
      lectures: rawLectures.map((lec, lIdx) => {
        const isPreview = Boolean(lec && lec.isPreview);
        const canAccessVideo = includeFullContent || isPreview;
        const base = {
          id: String((lec && lec.id) || `lec-${sIdx + 1}-${lIdx + 1}`),
          title: String((lec && lec.title) || `Lecture ${lIdx + 1}`),
          duration: String((lec && lec.duration) || ''),
          type: String((lec && lec.type) || 'video'),
          isPreview,
          locked: !canAccessVideo,
          summary: String((lec && lec.summary) || ''),
          hasResources: Array.isArray(lec && lec.resources) && lec.resources.some((r) => r && r.url)
        };
        if (canAccessVideo) {
          const vUrl = String((lec && lec.videoUrl) || '');
          base.videoUrl = vUrl;
          base.youtubeId = extractYouTubeId(vUrl);
          base.resources = Array.isArray(lec && lec.resources)
            ? lec.resources
                .filter((r) => r && (r.title || r.url))
                .map((r) => ({ title: String(r.title || 'Resource'), url: String(r.url || '') }))
            : [];
        }
        return base;
      })
    };
  });

  const trailerUrl = String(course.trailerUrl || '');
  const computedCount = countCurriculumLectures(curriculum);

  return {
    id: String(course.id || course.slug),
    slug: String(course.slug || course.id),
    title: String(course.title || ''),
    shortTitle: String(course.shortTitle || course.title || ''),
    subtitle: String(course.subtitle || course.description || ''),
    description: String(course.description || ''),
    fullDescription: String(course.fullDescription || course.description || ''),
    category: String(course.category || 'General'),
    level: String(course.level || 'All Levels'),
    language: String(course.language || 'English'),
    lectures: Number(course.lectures) > 0 ? Number(course.lectures) : computedCount,
    curriculumLectures: computedCount,
    previewCount: computeTotalPreviewLectures(curriculum),
    duration: String(course.duration || ''),
    price,
    originalPrice,
    discountPercent,
    currency: String(course.currency || 'INR'),
    isFree,
    featured: Boolean(course.featured),
    bestseller: Boolean(course.bestseller),
    status: String(course.status || 'Published'),
    rating: Number(course.rating) || 0,
    reviewCount: Number(course.reviewCount) || 0,
    enrollmentCount: Number(course.enrollmentCount) || 0,
    thumbnail: String(course.thumbnail || '../images/course-genai.jpg'),
    trailerUrl,
    trailerYoutubeId: extractYouTubeId(trailerUrl),
    tags: Array.isArray(course.tags) ? course.tags : [],
    learningOutcomes: Array.isArray(course.learningOutcomes) ? course.learningOutcomes : [],
    requirements: Array.isArray(course.requirements) ? course.requirements : [],
    updatedAtLabel: String(course.updatedAtLabel || 'December 2026'),
    curriculum: safeCurriculum,
    enrolled
  };
}

async function ensureLmsReady() {
  if (!isMongoConfigured()) {
    throw new Error('MONGODB_URI is not configured');
  }
  const db = await getDb();
  if (!initializedPromise) {
    initializedPromise = (async () => {
      await Promise.all([
        db.collection('lms_users').createIndex({ email: 1 }, { unique: true }),
        db.collection('lms_courses').createIndex({ slug: 1 }, { unique: true }),
        db.collection('lms_enrollments').createIndex({ userId: 1, courseId: 1 }, { unique: true }),
        db.collection('lms_orders').createIndex({ razorpayOrderId: 1 }, { unique: true }),
        db.collection('lms_coupons').createIndex({ code: 1 }, { unique: true }),
        db.collection('lms_reviews').createIndex({ userId: 1, courseId: 1 }, { unique: true })
      ]);

      const courseCount = await db.collection('lms_courses').estimatedDocumentCount();
      if (courseCount === 0) {
        const now = new Date();
        await db.collection('lms_courses').insertMany(
          SEED_COURSES.map((c) => ({
            ...c,
            createdAt: now,
            updatedAt: now
          })),
          { ordered: false }
        ).catch(() => {});
      }

      const couponCount = await db.collection('lms_coupons').estimatedDocumentCount();
      if (couponCount === 0) {
        const now = new Date();
        await db.collection('lms_coupons').insertMany(
          SEED_COUPONS.map((cp) => ({
            ...cp,
            expiresAt: null,
            createdAt: now
          })),
          { ordered: false }
        ).catch(() => {});
      }
    })().catch((err) => {
      initializedPromise = null;
      throw err;
    });
  }
  await initializedPromise;
  return db;
}

async function listCoursesFromDbOrSeed(filters = {}) {
  const includeDrafts = Boolean(filters.includeDrafts);
  const getSeed = (source) => {
    let list = [...SEED_COURSES];
    if (!includeDrafts) {
      list = list.filter((c) => String(c.status).toLowerCase() !== 'draft');
    }
    return { courses: list, source };
  };
  if (!isMongoConfigured()) {
    return getSeed('seed');
  }
  try {
    const db = await ensureLmsReady();
    const query = includeDrafts ? {} : { status: { $ne: 'Draft' } };
    const docs = await db
      .collection('lms_courses')
      .find(query)
      .sort({ featured: -1, enrollmentCount: -1, createdAt: -1 })
      .toArray();
    return { courses: docs, source: 'mongodb' };
  } catch (err) {
    console.warn('MongoDB unavailable for course catalog; using seed fallback:', err.message);
    return getSeed('seed-fallback');
  }
}

async function findCourseByIdOrSlug(idOrSlug, options = {}) {
  const target = String(idOrSlug || '').trim();
  if (!target) return null;
  const fromSeed = () => SEED_COURSES.find((c) => c.id === target || c.slug === target) || null;
  if (!isMongoConfigured()) {
    return fromSeed();
  }
  try {
    const db = await ensureLmsReady();
    const query = { $or: [{ slug: target }, { id: target }] };
    if (!options.includeDrafts) {
      query.status = { $ne: 'Draft' };
    }
    return await db.collection('lms_courses').findOne(query);
  } catch (err) {
    console.warn('MongoDB unavailable for course lookup; using seed fallback:', err.message);
    return fromSeed();
  }
}

function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0;
  if (coupon.discountType === 'percent') {
    const pct = Math.min(95, Math.max(0, Number(coupon.discountValue) || 0));
    return Math.round((subtotal * pct) / 100);
  }
  if (coupon.discountType === 'flat') {
    return Math.min(subtotal, Math.max(0, Math.round(Number(coupon.discountValue) || 0)));
  }
  return 0;
}

async function validateCoupon(db, rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, discount: 0, error: 'Coupon code is required' };
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
    return { valid: false, discount: 0, error: 'Invalid coupon format' };
  }
  const coupon = await db.collection('lms_coupons').findOne({ code, active: true });
  if (!coupon) {
    return { valid: false, discount: 0, error: 'Coupon code not found or inactive' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discount: 0, error: 'This coupon has expired' };
  }
  if (coupon.maxUses && Number(coupon.usedCount || 0) >= Number(coupon.maxUses)) {
    return { valid: false, discount: 0, error: 'This coupon usage limit has been reached' };
  }
  if (coupon.minAmount && subtotal < Number(coupon.minAmount)) {
    return {
      valid: false,
      discount: 0,
      error: `Minimum cart total of ₹${coupon.minAmount} required for ${code}`
    };
  }
  const discount = calculateCouponDiscount(coupon, subtotal);
  return {
    valid: true,
    code: coupon.code,
    discount,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    description: coupon.description || '',
    coupon
  };
}

/**
 * Idempotently grant enrollment for one or more courses to a user.
 */
async function grantEnrollments(db, { userId, courseIds, source, orderId = null, paymentId = null }) {
  const granted = [];
  const now = new Date();
  for (const rawCourseId of courseIds) {
    const courseId = String(rawCourseId || '').trim();
    if (!courseId) continue;

    const existing = await db.collection('lms_enrollments').findOne({
      userId: String(userId),
      courseId
    });
    if (existing) {
      granted.push({ courseId, alreadyEnrolled: true });
      continue;
    }

    const doc = {
      userId: String(userId),
      courseId,
      source: String(source || 'razorpay'),
      orderId: orderId ? String(orderId) : null,
      paymentId: paymentId ? String(paymentId) : null,
      progress: 0,
      completedLessons: [],
      lastLessonId: null,
      notes: [],
      completedAt: null,
      certificateId: null,
      enrolledAt: now,
      updatedAt: now
    };
    try {
      await db.collection('lms_enrollments').insertOne(doc);
      await db.collection('lms_courses').updateOne(
        { $or: [{ id: courseId }, { slug: courseId }] },
        { $inc: { enrollmentCount: 1 } }
      );
      granted.push({ courseId, alreadyEnrolled: false });
    } catch (err) {
      if (err && err.code === 11000) {
        granted.push({ courseId, alreadyEnrolled: true });
      } else {
        throw err;
      }
    }
  }
  return granted;
}

function generateCertificateId(courseId, userId) {
  const digest = crypto
    .createHash('sha256')
    .update(`${courseId}:${userId}:${Date.now()}`)
    .digest('hex')
    .slice(0, 10)
    .toUpperCase();
  return `MS-${digest}`;
}

async function recalculateCourseRating(db, courseId) {
  const agg = await db
    .collection('lms_reviews')
    .aggregate([
      { $match: { courseId: String(courseId) } },
      {
        $group: {
          _id: '$courseId',
          avg: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ])
    .toArray();
  const rating = agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0;
  const reviewCount = agg[0] ? agg[0].count : 0;
  await db.collection('lms_courses').updateOne(
    { $or: [{ id: courseId }, { slug: courseId }] },
    { $set: { rating, reviewCount, updatedAt: new Date() } }
  );
  return { rating, reviewCount };
}

module.exports = {
  isMongoConfigured,
  extractYouTubeId,
  sanitizeCourseForPublic,
  ensureLmsReady,
  listCoursesFromDbOrSeed,
  findCourseByIdOrSlug,
  validateCoupon,
  grantEnrollments,
  generateCertificateId,
  recalculateCourseRating
};
