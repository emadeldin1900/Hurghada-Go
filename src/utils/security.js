import { sanitizeVibes } from '../config/vibesConfig.js';

/**
 * Security utilities for input sanitization, validation, safe storage parsing,
 * AI output verification, review validation, and client-side rate limiting.
 */

export function sanitizeText(input = '', maxLength = 500) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\0/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function safeJsonParse(raw, fallback = null) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePasswordStrength(password = '') {
  if (password.length < 8) {
    return { valid: false, code: 'too-short' };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { valid: false, code: 'weak-pattern' };
  }
  return { valid: true, code: null };
}

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateBookingInput({ date, guests, priceValue }) {
  if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { valid: false, reason: 'invalid-date' };
  }

  if (date < getTodayIsoDate()) {
    return { valid: false, reason: 'past-date' };
  }

  const parsedGuests = Number(guests);
  if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 20) {
    return { valid: false, reason: 'invalid-guests' };
  }

  const unitPrice = Number(priceValue) > 0 ? Number(priceValue) : 1500;
  return {
    valid: true,
    sanitized: {
      date,
      guests: parsedGuests,
      totalPrice: unitPrice * parsedGuests,
    },
  };
}

export function validateReviewInput({ rating, text, vibes = [], author = '' }) {
  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return { valid: false, reason: 'invalid-rating' };
  }

  const cleanText = sanitizeText(text, 1000);
  if (cleanText.length < 10) {
    return { valid: false, reason: 'too-short' };
  }

  // Anti-spam check: block repeated-character flooding or pure link spam
  if (/(.)\1{9,}/.test(cleanText) || /^(https?:\/\/\S+\s*)+$/i.test(cleanText)) {
    return { valid: false, reason: 'spam-detected' };
  }

  const cleanAuthor = sanitizeText(author || 'Hurghada Traveler', 80) || 'Hurghada Traveler';
  const cleanVibes = sanitizeVibes(vibes, 5);

  return {
    valid: true,
    sanitized: {
      rating: parsedRating,
      text: cleanText,
      vibes: cleanVibes,
      author: cleanAuthor,
    },
  };
}

export function createRateLimiter({ maxRequests = 12, windowMs = 60_000 } = {}) {
  const timestamps = [];

  return {
    check() {
      const now = Date.now();
      while (timestamps.length > 0 && now - timestamps[0] > windowMs) {
        timestamps.shift();
      }
      if (timestamps.length >= maxRequests) {
        const retryAfterMs = windowMs - (now - timestamps[0]);
        return { allowed: false, retryAfterMs };
      }
      timestamps.push(now);
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}

export const reviewRateLimiter = createRateLimiter({ maxRequests: 5, windowMs: 120_000 });
