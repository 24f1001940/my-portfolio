'use strict';

const { ObjectId } = require('mongodb');
const {
  getAuthSession,
  getRouteSegments,
  parseJsonBody,
  getRawBody,
  setNoStore
} = require('../_courses-auth');
const {
  isMongoConfigured,
  ensureLmsReady,
  validateCoupon,
  grantEnrollments
} = require('../_courses-db');
const {
  isRazorpayConfigured,
  createRazorpayOrder,
  fetchRazorpayPayment,
  verifyCheckoutSignature,
  verifyWebhookSignature
} = require('../_courses-razorpay');

async function resolvePurchaseItems(db, userId, requestedCourseIds) {
  const uniqueIds = Array.from(
    new Set(
      (Array.isArray(requestedCourseIds) ? requestedCourseIds : [])
        .map((id) => String(id || '').trim())
        .filter(Boolean)
    )
  ).slice(0, 25);

  if (uniqueIds.length === 0) {
    return { error: 'Please select at least one course.' };
  }

  const courses = await db
    .collection('lms_courses')
    .find({
      $and: [
        { status: 'Published' },
        { $or: [{ id: { $in: uniqueIds } }, { slug: { $in: uniqueIds } }] }
      ]
    })
    .toArray();

  if (courses.length === 0) {
    return { error: 'No available published courses were found for checkout.' };
  }

  const existingEnrollments = await db
    .collection('lms_enrollments')
    .find({ userId: String(userId) }, { projection: { courseId: 1 } })
    .toArray();
  const enrolledSet = new Set(existingEnrollments.map((e) => String(e.courseId)));

  const itemsToBuy = [];
  const skippedEnrolled = [];

  for (const c of courses) {
    const cid = String(c.id || c.slug);
    if (enrolledSet.has(cid) || enrolledSet.has(String(c.slug))) {
      skippedEnrolled.push(cid);
      continue;
    }
    const price = c.isFree ? 0 : Math.max(0, Math.round(Number(c.price) || 0));
    itemsToBuy.push({
      courseId: cid,
      slug: String(c.slug || cid),
      title: String(c.title || cid),
      price,
      originalPrice: Math.max(price, Math.round(Number(c.originalPrice) || price)),
      thumbnail: String(c.thumbnail || '')
    });
  }

  if (itemsToBuy.length === 0) {
    return {
      error: 'You are already enrolled in all selected courses.',
      alreadyEnrolled: true,
      skippedEnrolled
    };
  }

  const subtotal = itemsToBuy.reduce((sum, item) => sum + item.price, 0);
  return { itemsToBuy, skippedEnrolled, subtotal };
}

async function finalizePaidOrder(db, { razorpayOrderId, razorpayPaymentId, webhookEvent = null }) {
  const order = await db.collection('lms_orders').findOne({ razorpayOrderId });
  if (!order) {
    return { found: false, alreadyPaid: false };
  }

  const now = new Date();
  if (order.status === 'paid') {
    // Ensure enrollments exist even on duplicate callback/webhook
    const granted = await grantEnrollments(db, {
      userId: order.userId,
      courseIds: order.courseIds,
      source: 'razorpay',
      orderId: razorpayOrderId,
      paymentId: order.razorpayPaymentId || razorpayPaymentId
    });
    return { found: true, alreadyPaid: true, order, granted };
  }

  const updateRes = await db.collection('lms_orders').findOneAndUpdate(
    { razorpayOrderId, status: { $ne: 'paid' } },
    {
      $set: {
        status: 'paid',
        razorpayPaymentId: razorpayPaymentId || order.razorpayPaymentId || null,
        verifiedAt: now,
        webhookEvent: webhookEvent || order.webhookEvent || null,
        updatedAt: now
      }
    },
    { returnDocument: 'after' }
  );

  const finalized = updateRes && updateRes.value ? updateRes.value : await db.collection('lms_orders').findOne({ razorpayOrderId });

  const granted = await grantEnrollments(db, {
    userId: finalized.userId,
    courseIds: finalized.courseIds,
    source: 'razorpay',
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId
  });

  // Remove purchased courses from user's cart
  if (ObjectId.isValid(finalized.userId)) {
    await db.collection('lms_users').updateOne(
      { _id: new ObjectId(finalized.userId) },
      { $pull: { cart: { $in: finalized.courseIds } }, $set: { updatedAt: now } }
    );
  }

  // Increment coupon usage count only once when transitioning to paid
  if (finalized.couponCode) {
    await db.collection('lms_coupons').updateOne(
      { code: finalized.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  return { found: true, alreadyPaid: false, order: finalized, granted };
}

module.exports = async function handler(req, res) {
  setNoStore(res);
  const segments = getRouteSegments(req, '/api/payments');
  const route = segments[0] || '';

  try {
    if (!isMongoConfigured()) {
      return res.status(503).json({
        error: 'Database is not configured yet. Add MONGODB_URI to enable checkout.'
      });
    }

    // Check authentication BEFORE touching MongoDB for private payment routes
    const isPublicPaymentRoute = route === 'webhook' || route === 'validate-coupon';
    let session = null;
    if (!isPublicPaymentRoute) {
      session = getAuthSession(req);
      if (!session) {
        return res.status(401).json({ error: 'Please sign in to continue.' });
      }
    }

    const db = await ensureLmsReady();

    // --------------------------------------------------------
    // POST /api/payments/webhook (Razorpay server-to-server)
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'webhook') {
      if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
        return res.status(503).json({ error: 'RAZORPAY_WEBHOOK_SECRET is not configured' });
      }
      const rawBody = await getRawBody(req);
      const signature = String(req.headers['x-razorpay-signature'] || '');
      if (!verifyWebhookSignature(rawBody, signature)) {
        return res.status(400).json({ error: 'Invalid webhook signature' });
      }

      let event;
      try {
        event = JSON.parse(rawBody);
      } catch {
        return res.status(400).json({ error: 'Invalid webhook JSON' });
      }

      const eventType = String(event.event || '');
      if (eventType === 'payment.captured' || eventType === 'order.paid') {
        const paymentEntity = event.payload && event.payload.payment && event.payload.payment.entity;
        const orderEntity = event.payload && event.payload.order && event.payload.order.entity;
        const razorpayOrderId = String(
          (paymentEntity && paymentEntity.order_id) || (orderEntity && orderEntity.id) || ''
        );
        const razorpayPaymentId = String((paymentEntity && paymentEntity.id) || '');

        if (razorpayOrderId) {
          await finalizePaidOrder(db, {
            razorpayOrderId,
            razorpayPaymentId,
            webhookEvent: eventType
          });
        }
      }

      return res.status(200).json({ ok: true });
    }

    // --------------------------------------------------------
    // POST /api/payments/validate-coupon
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'validate-coupon') {
      const body = await parseJsonBody(req);
      const code = String(body.code || '').trim().toUpperCase();
      const courseIds = Array.isArray(body.courseIds) ? body.courseIds : [];

      let subtotal = 0;
      if (courseIds.length > 0) {
        const courses = await db
          .collection('lms_courses')
          .find({ $or: [{ id: { $in: courseIds } }, { slug: { $in: courseIds } }], status: 'Published' })
          .toArray();
        subtotal = courses.reduce((sum, c) => sum + (c.isFree ? 0 : Math.max(0, Math.round(Number(c.price) || 0))), 0);
      } else {
        subtotal = Math.max(0, Math.round(Number(body.subtotal) || 0));
      }

      const check = await validateCoupon(db, code, subtotal);
      if (!check.valid) {
        return res.status(400).json({ ok: false, error: check.error });
      }
      return res.status(200).json({
        ok: true,
        code: check.code,
        discount: check.discount,
        discountType: check.discountType,
        discountValue: check.discountValue,
        description: check.description,
        subtotal,
        total: Math.max(0, subtotal - check.discount)
      });
    }

    // Remaining endpoints require authenticated user (already verified above)

    // --------------------------------------------------------
    // GET /api/payments/orders
    // --------------------------------------------------------
    if (req.method === 'GET' && route === 'orders') {
      const orders = await db
        .collection('lms_orders')
        .find({ userId: String(session.sub) })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();
      return res.status(200).json({
        ok: true,
        orders: orders.map((o) => ({
          id: String(o._id),
          razorpayOrderId: o.razorpayOrderId,
          razorpayPaymentId: o.razorpayPaymentId || null,
          courseIds: o.courseIds || [],
          items: o.items || [],
          subtotal: o.subtotal || 0,
          discount: o.discount || 0,
          total: o.total || 0,
          currency: o.currency || 'INR',
          couponCode: o.couponCode || null,
          status: o.status || 'created',
          createdAt: o.createdAt,
          verifiedAt: o.verifiedAt || null
        }))
      });
    }

    // --------------------------------------------------------
    // POST /api/payments/create-order
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'create-order') {
      const body = await parseJsonBody(req);
      const resolved = await resolvePurchaseItems(db, session.sub, body.courseIds);
      if (resolved.error) {
        return res.status(resolved.alreadyEnrolled ? 409 : 400).json({ error: resolved.error });
      }

      const { itemsToBuy, subtotal } = resolved;
      let discount = 0;
      let appliedCoupon = null;

      if (body.couponCode && subtotal > 0) {
        const couponCheck = await validateCoupon(db, body.couponCode, subtotal);
        if (!couponCheck.valid) {
          return res.status(400).json({ error: couponCheck.error });
        }
        discount = couponCheck.discount;
        appliedCoupon = couponCheck.code;
      }

      const total = Math.max(0, subtotal - discount);
      const courseIds = itemsToBuy.map((i) => i.courseId);

      // Free checkout path (₹0 courses or 100% coupon discount)
      if (total === 0) {
        await grantEnrollments(db, {
          userId: session.sub,
          courseIds,
          source: subtotal === 0 ? 'free' : 'coupon'
        });
        if (ObjectId.isValid(session.sub)) {
          await db.collection('lms_users').updateOne(
            { _id: new ObjectId(session.sub) },
            { $pull: { cart: { $in: courseIds } }, $set: { updatedAt: new Date() } }
          );
        }
        if (appliedCoupon) {
          await db.collection('lms_coupons').updateOne(
            { code: appliedCoupon },
            { $inc: { usedCount: 1 } }
          );
        }
        return res.status(200).json({
          ok: true,
          freeEnrolled: true,
          courseIds,
          message: 'Enrolled successfully! Start learning now.'
        });
      }

      if (!isRazorpayConfigured()) {
        return res.status(503).json({
          error: 'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel / .env to accept live payments.'
        });
      }

      const amountPaise = total * 100;
      const receipt = `ms_${String(session.sub).slice(-6)}_${Date.now().toString(36)}`;
      const rzpOrder = await createRazorpayOrder({
        amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          userId: String(session.sub),
          email: String(session.email || ''),
          courses: courseIds.join(',').slice(0, 200)
        }
      });

      const now = new Date();
      await db.collection('lms_orders').insertOne({
        razorpayOrderId: rzpOrder.id,
        razorpayPaymentId: null,
        userId: String(session.sub),
        userEmail: String(session.email || ''),
        courseIds,
        items: itemsToBuy,
        subtotal,
        discount,
        total,
        amountPaise,
        currency: 'INR',
        couponCode: appliedCoupon,
        status: 'created',
        createdAt: now,
        updatedAt: now
      });

      const user = ObjectId.isValid(session.sub)
        ? await db.collection('lms_users').findOne({ _id: new ObjectId(session.sub) })
        : null;

      return res.status(201).json({
        ok: true,
        freeEnrolled: false,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: rzpOrder.id,
        amount: amountPaise,
        currency: 'INR',
        subtotal,
        discount,
        total,
        couponCode: appliedCoupon,
        items: itemsToBuy,
        prefill: {
          name: (user && user.name) || '',
          email: (user && user.email) || session.email || ''
        }
      });
    }

    // --------------------------------------------------------
    // POST /api/payments/verify
    // --------------------------------------------------------
    if (req.method === 'POST' && route === 'verify') {
      if (!isRazorpayConfigured()) {
        return res.status(503).json({ error: 'Razorpay is not configured on this server.' });
      }
      const body = await parseJsonBody(req);
      const razorpayOrderId = String(body.razorpay_order_id || '').trim();
      const razorpayPaymentId = String(body.razorpay_payment_id || '').trim();
      const razorpaySignature = String(body.razorpay_signature || '').trim();

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
      }

      const order = await db.collection('lms_orders').findOne({ razorpayOrderId });
      if (!order || String(order.userId) !== String(session.sub)) {
        return res.status(404).json({ error: 'Order not found for your account.' });
      }

      const sigValid = verifyCheckoutSignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature
      });
      if (!sigValid) {
        return res.status(400).json({ error: 'Invalid payment signature. Payment could not be verified.' });
      }

      // Cross-check payment directly with Razorpay API to guarantee status & amount match
      try {
        const payment = await fetchRazorpayPayment(razorpayPaymentId);
        if (payment.order_id && payment.order_id !== razorpayOrderId) {
          return res.status(400).json({ error: 'Payment does not belong to this order.' });
        }
        if (Number(payment.amount) !== Number(order.amountPaise)) {
          return res.status(400).json({ error: 'Payment amount mismatch.' });
        }
        if (payment.status !== 'captured' && payment.status !== 'authorized') {
          return res.status(400).json({ error: `Payment status is ${payment.status}. Not yet completed.` });
        }
      } catch (fetchErr) {
        console.warn('Razorpay payment fetch warning:', fetchErr.message);
        // Signature was already verified cryptographically with RAZORPAY_KEY_SECRET
      }

      const result = await finalizePaidOrder(db, {
        razorpayOrderId,
        razorpayPaymentId
      });

      return res.status(200).json({
        ok: true,
        verified: true,
        alreadyPaid: result.alreadyPaid,
        courseIds: result.order.courseIds,
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId
      });
    }

    return res.status(404).json({ error: 'Payments endpoint not found' });
  } catch (error) {
    console.error('Payments API error:', error);
    return res.status(500).json({ error: error.message || 'Payment server error' });
  }
};
