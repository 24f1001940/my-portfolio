'use strict';

const crypto = require('crypto');

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';

function isRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function getRazorpayAuthHeader() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured');
  }
  const encoded = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  return `Basic ${encoded}`;
}

async function createRazorpayOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${RAZORPAY_API_BASE}/orders`, {
      method: 'POST',
      headers: {
        Authorization: getRazorpayAuthHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Math.round(Number(amountPaise)),
        currency,
        receipt: String(receipt || `ms_${Date.now()}`).slice(0, 40),
        notes
      }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = (data && data.error && data.error.description) || `Razorpay order creation failed (${response.status})`;
      throw new Error(msg);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRazorpayPayment(paymentId) {
  const id = String(paymentId || '').trim();
  if (!id) throw new Error('Payment ID is required');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${RAZORPAY_API_BASE}/payments/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        Authorization: getRazorpayAuthHeader()
      },
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = (data && data.error && data.error.description) || `Razorpay payment fetch failed (${response.status})`;
      throw new Error(msg);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function timingSafeHexEqual(expectedHex, actualHex) {
  if (!expectedHex || !actualHex || typeof actualHex !== 'string') return false;
  try {
    const a = Buffer.from(expectedHex, 'hex');
    const b = Buffer.from(actualHex.trim(), 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function verifyCheckoutSignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;
  const payload = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeHexEqual(expected, signature);
}

function verifyWebhookSignature(rawBody, signatureHeader) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !rawBody || !signatureHeader) return false;
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  return timingSafeHexEqual(expected, signatureHeader);
}

module.exports = {
  isRazorpayConfigured,
  createRazorpayOrder,
  fetchRazorpayPayment,
  verifyCheckoutSignature,
  verifyWebhookSignature
};
