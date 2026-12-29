import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import {
  PLACES_DATA,
  CATEGORIES_DATA,
  SIGNATURE_EXPERIENCES,
  TRAVELER_REVIEWS,
} from '../../data/placesData';
import { SEED_PLACE_REVIEWS, getSeedReviewsForPlace } from '../../data/seedPlaceReviews';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../../config/siteDefaults';
import { sanitizeVibes } from '../../config/vibesConfig';
import { isValidEmail, safeJsonParse, sanitizeText } from '../../utils/security';
import { analyzeReview } from '../ai/mlEngine';

const LOCAL_PLACE_REVIEWS_KEY = 'hg_place_reviews_v1';

function readLocalPlaceReviews() {
  if (typeof window === 'undefined') return [];
  const parsed = safeJsonParse(window.localStorage.getItem(LOCAL_PLACE_REVIEWS_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
}

function writeLocalPlaceReviews(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PLACE_REVIEWS_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    // ignore storage quota errors
  }
}

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return db;
}

export function slugifyId(text = '', prefix = 'item') {
  const cleaned = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
  return cleaned || `${prefix}-${Date.now().toString(36)}`;
}

function cleanImageUrl(url = '') {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return '';
}

export async function logAuditAction({ actor, action, targetCollection, targetId = '', summary = '' }) {
  if (!isFirebaseConfigured || !db || !actor?.uid) return;
  try {
    await addDoc(collection(db, 'audit_logs'), {
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorName: actor.displayName || actor.email || 'Admin',
      actorRole: actor.role || 'admin',
      action: sanitizeText(action, 60),
      targetCollection: sanitizeText(targetCollection, 60),
      targetId: sanitizeText(String(targetId || ''), 120),
      summary: sanitizeText(summary, 300),
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Audit log write notice:', err?.message);
  }
}

export const contentService = {
  // ---------------- Site Settings ----------------
  async getSiteSettings() {
    if (!isFirebaseConfigured || !db) return DEFAULT_SITE_SETTINGS;
    try {
      const snap = await getDoc(doc(db, 'site_settings', 'main'));
      if (snap.exists()) {
        return mergeSiteSettings(DEFAULT_SITE_SETTINGS, snap.data());
      }
    } catch (err) {
      console.warn('Site settings read fallback:', err?.message);
    }
    return DEFAULT_SITE_SETTINGS;
  },

  subscribeSiteSettings(callback) {
    if (!isFirebaseConfigured || !db) {
      callback(DEFAULT_SITE_SETTINGS);
      return () => {};
    }
    return onSnapshot(
      doc(db, 'site_settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          callback(mergeSiteSettings(DEFAULT_SITE_SETTINGS, snap.data()));
        } else {
          callback(DEFAULT_SITE_SETTINGS);
        }
      },
      (err) => {
        console.warn('Site settings listener notice:', err?.message);
        callback(DEFAULT_SITE_SETTINGS);
      }
    );
  },

  async saveSiteSettings(settings, actor, sectionLabel = 'Site Settings') {
    const database = ensureDb();
    const payload = {
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: actor?.email || actor?.uid || '',
    };
    await setDoc(doc(database, 'site_settings', 'main'), payload);
    await logAuditAction({
      actor,
      action: 'update_settings',
      targetCollection: 'site_settings',
      targetId: 'main',
      summary: `Updated ${sectionLabel}`,
    });
    return mergeSiteSettings(DEFAULT_SITE_SETTINGS, payload);
  },

  // ---------------- Places ----------------
  async getPlaces() {
    if (!isFirebaseConfigured || !db) return PLACES_DATA;
    try {
      const snap = await getDocs(collection(db, 'places'));
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        return list.sort((a, b) => {
          const orderA = typeof a.order === 'number' ? a.order : 9999;
          const orderB = typeof b.order === 'number' ? b.order : 9999;
          if (orderA !== orderB) return orderA - orderB;
          if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
          return (a.name || '').localeCompare(b.name || '');
        });
      }
    } catch (err) {
      console.warn('Places read fallback:', err?.message);
    }
    return PLACES_DATA;
  },

  async savePlace(placeInput, { isNew = false, actor } = {}) {
    const database = ensureDb();
    const id = placeInput.id?.trim() ? slugifyId(placeInput.id, 'place') : slugifyId(placeInput.name, 'place');
    const images = Array.isArray(placeInput.images)
      ? placeInput.images.map(cleanImageUrl).filter(Boolean)
      : [];
    const mainImage = cleanImageUrl(placeInput.image) || images[0] || '';
    const finalImages = mainImage && !images.includes(mainImage) ? [mainImage, ...images] : images;
    const priceValue = Math.max(0, Number(placeInput.priceValue) || 0);
    const rating = Math.min(5, Math.max(0, Number(placeInput.rating) || 4.5));

    const payload = {
      id,
      name: sanitizeText(placeInput.name, 140),
      nameAr: sanitizeText(placeInput.nameAr, 140),
      category: sanitizeText(placeInput.category || 'hotels', 60).toLowerCase(),
      subCategory: sanitizeText(placeInput.subCategory, 100),
      tagEn: sanitizeText(placeInput.tagEn, 80),
      tagAr: sanitizeText(placeInput.tagAr, 80),
      rating,
      reviewsCount: sanitizeText(String(placeInput.reviewsCount || '0'), 20),
      location: sanitizeText(placeInput.location, 160),
      locationAr: sanitizeText(placeInput.locationAr, 160),
      area: sanitizeText(placeInput.area, 100),
      areaAr: sanitizeText(placeInput.areaAr, 100),
      phone: sanitizeText(placeInput.phone, 40),
      openingHours: sanitizeText(placeInput.openingHours, 100),
      openingHoursAr: sanitizeText(placeInput.openingHoursAr, 100),
      address: sanitizeText(placeInput.address, 260),
      addressAr: sanitizeText(placeInput.addressAr, 260),
      priceEn: sanitizeText(placeInput.priceEn, 100),
      priceAr: sanitizeText(placeInput.priceAr, 100),
      priceValue,
      currency: sanitizeText(placeInput.currency || 'EGP', 10),
      priceUsd: sanitizeText(placeInput.priceUsd, 60),
      image: mainImage,
      images: finalImages,
      description: String(placeInput.description || '').trim().slice(0, 2000),
      descriptionAr: String(placeInput.descriptionAr || '').trim().slice(0, 2000),
      featured: Boolean(placeInput.featured),
      tags: Array.isArray(placeInput.tags)
        ? placeInput.tags.map((t) => sanitizeText(t, 40)).filter(Boolean)
        : [],
      vibes: sanitizeVibes(placeInput.vibes, 5),
      order: typeof placeInput.order === 'number' ? placeInput.order : 999,
      updatedAt: new Date().toISOString(),
      ...(isNew ? { createdAt: new Date().toISOString() } : {}),
    };

    await setDoc(doc(database, 'places', id), payload, { merge: true });
    await logAuditAction({
      actor,
      action: isNew ? 'create_place' : 'update_place',
      targetCollection: 'places',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} place: ${payload.name}`,
    });
    return payload;
  },

  async togglePlaceFeatured(placeId, featured, actor, placeName = '') {
    const database = ensureDb();
    await updateDoc(doc(database, 'places', placeId), {
      featured: Boolean(featured),
      updatedAt: new Date().toISOString(),
    });
    await logAuditAction({
      actor,
      action: 'toggle_featured',
      targetCollection: 'places',
      targetId: placeId,
      summary: `${featured ? 'Featured' : 'Unfeatured'} place: ${placeName || placeId}`,
    });
  },

  async deletePlace(placeId, actor, placeName = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'places', placeId));
    await logAuditAction({
      actor,
      action: 'delete_place',
      targetCollection: 'places',
      targetId: placeId,
      summary: `Deleted place: ${placeName || placeId}`,
    });
  },

  // ---------------- Categories ----------------
  async getCategories() {
    if (!isFirebaseConfigured || !db) return CATEGORIES_DATA;
    try {
      const snap = await getDocs(collection(db, 'categories'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      }
    } catch (err) {
      console.warn('Categories read fallback:', err?.message);
    }
    return CATEGORIES_DATA;
  },

  async saveCategory(catInput, { isNew = false, actor } = {}) {
    const database = ensureDb();
    const slug = slugifyId(catInput.slug || catInput.nameEn, 'category');
    const id = catInput.id?.trim() ? slugifyId(catInput.id, 'category') : slug;
    const payload = {
      id,
      slug,
      nameEn: sanitizeText(catInput.nameEn, 80),
      nameAr: sanitizeText(catInput.nameAr, 80),
      countEn: sanitizeText(catInput.countEn, 50),
      countAr: sanitizeText(catInput.countAr, 50),
      image: cleanImageUrl(catInput.image),
      order: Number.isFinite(Number(catInput.order)) ? Number(catInput.order) : 99,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(database, 'categories', id), payload, { merge: true });
    await logAuditAction({
      actor,
      action: isNew ? 'create_category' : 'update_category',
      targetCollection: 'categories',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} category: ${payload.nameEn}`,
    });
    return payload;
  },

  async deleteCategory(catId, actor, name = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'categories', catId));
    await logAuditAction({
      actor,
      action: 'delete_category',
      targetCollection: 'categories',
      targetId: catId,
      summary: `Deleted category: ${name || catId}`,
    });
  },

  // ---------------- Signature Experiences ----------------
  async getExperiences() {
    if (!isFirebaseConfigured || !db) return SIGNATURE_EXPERIENCES;
    try {
      const snap = await getDocs(collection(db, 'experiences'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      }
    } catch (err) {
      console.warn('Experiences read fallback:', err?.message);
    }
    return SIGNATURE_EXPERIENCES;
  },

  async saveExperience(expInput, { isNew = false, actor } = {}) {
    const database = ensureDb();
    const id = expInput.id?.trim() ? slugifyId(expInput.id, 'exp') : slugifyId(expInput.titleEn, 'exp');
    const payload = {
      id,
      titleEn: sanitizeText(expInput.titleEn, 140),
      titleAr: sanitizeText(expInput.titleAr, 140),
      badgeEn: sanitizeText(expInput.badgeEn, 80),
      badgeAr: sanitizeText(expInput.badgeAr, 80),
      descEn: String(expInput.descEn || '').trim().slice(0, 600),
      descAr: String(expInput.descAr || '').trim().slice(0, 600),
      durationEn: sanitizeText(expInput.durationEn, 60),
      durationAr: sanitizeText(expInput.durationAr, 60),
      image: cleanImageUrl(expInput.image),
      linkUrl: sanitizeText(expInput.linkUrl || '', 200),
      order: Number.isFinite(Number(expInput.order)) ? Number(expInput.order) : 99,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(database, 'experiences', id), payload, { merge: true });
    await logAuditAction({
      actor,
      action: isNew ? 'create_experience' : 'update_experience',
      targetCollection: 'experiences',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} experience: ${payload.titleEn}`,
    });
    return payload;
  },

  async deleteExperience(expId, actor, title = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'experiences', expId));
    await logAuditAction({
      actor,
      action: 'delete_experience',
      targetCollection: 'experiences',
      targetId: expId,
      summary: `Deleted experience: ${title || expId}`,
    });
  },

  // ---------------- Traveler Reviews ----------------
  async getReviews() {
    if (!isFirebaseConfigured || !db) return TRAVELER_REVIEWS;
    try {
      const snap = await getDocs(collection(db, 'reviews'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      }
    } catch (err) {
      console.warn('Reviews read fallback:', err?.message);
    }
    return TRAVELER_REVIEWS;
  },

  async saveReview(revInput, { isNew = false, actor } = {}) {
    const database = ensureDb();
    const id = revInput.id?.trim() ? slugifyId(revInput.id, 'rev') : `rev-${Date.now().toString(36)}`;
    const payload = {
      id,
      author: sanitizeText(revInput.author, 100),
      origin: sanitizeText(revInput.origin, 100),
      avatar: cleanImageUrl(revInput.avatar),
      rating: Math.min(5, Math.max(1, Math.round(Number(revInput.rating) || 5))),
      titleEn: sanitizeText(revInput.titleEn, 160),
      titleAr: sanitizeText(revInput.titleAr, 160),
      commentEn: String(revInput.commentEn || '').trim().slice(0, 800),
      commentAr: String(revInput.commentAr || '').trim().slice(0, 800),
      date: sanitizeText(revInput.date, 40),
      order: Number.isFinite(Number(revInput.order)) ? Number(revInput.order) : 99,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(database, 'reviews', id), payload, { merge: true });
    await logAuditAction({
      actor,
      action: isNew ? 'create_review' : 'update_review',
      targetCollection: 'reviews',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} review by: ${payload.author}`,
    });
    return payload;
  },

  async deleteReview(revId, actor, author = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'reviews', revId));
    await logAuditAction({
      actor,
      action: 'delete_review',
      targetCollection: 'reviews',
      targetId: revId,
      summary: `Deleted review by: ${author || revId}`,
    });
  },

  // ---------------- Per-Place Visitor Reviews (with Custom ML Sentiment & Vibes) ----------------
  async getPlaceReviews(placeId) {
    const seedList = getSeedReviewsForPlace(placeId).map((r) => ({
      ...r,
      source: 'verified_seed',
      mlAnalysis: r.mlAnalysis || analyzeReview(r.text),
    }));

    const localList = readLocalPlaceReviews()
      .filter((r) => r.placeId === placeId)
      .map((r) => ({
        ...r,
        source: r.source || 'local',
        mlAnalysis: r.mlAnalysis || analyzeReview(r.text),
      }));

    let remoteList = [];
    if (isFirebaseConfigured && db) {
      try {
        const q = query(collection(db, 'place_reviews'), where('placeId', '==', placeId));
        const snap = await getDocs(q);
        remoteList = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            source: 'firestore',
            mlAnalysis: data.mlAnalysis || analyzeReview(data.text || ''),
          };
        });
      } catch (err) {
        console.warn('Place reviews read fallback:', err?.message);
      }
    }

    const byId = new Map();
    for (const item of [...remoteList, ...localList, ...seedList]) {
      if (item?.id && !byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }

    return Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  },

  async getAllPlaceReviews() {
    const localList = readLocalPlaceReviews().map((r) => ({
      ...r,
      source: r.source || 'local',
      mlAnalysis: r.mlAnalysis || analyzeReview(r.text || ''),
    }));

    let remoteList = [];
    if (isFirebaseConfigured && db) {
      try {
        const q = query(collection(db, 'place_reviews'), orderBy('createdAt', 'desc'), limit(150));
        const snap = await getDocs(q);
        remoteList = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            source: 'firestore',
            mlAnalysis: data.mlAnalysis || analyzeReview(data.text || ''),
          };
        });
      } catch (err) {
        console.warn('All place reviews read fallback:', err?.message);
      }
    }

    const seedFlat = Object.values(SEED_PLACE_REVIEWS)
      .flat()
      .slice(0, 60)
      .map((r) => ({
        ...r,
        source: 'verified_seed',
        mlAnalysis: analyzeReview(r.text || ''),
      }));

    const byId = new Map();
    for (const item of [...remoteList, ...localList, ...seedFlat]) {
      if (item?.id && !byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }

    return Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  },

  async submitPlaceReview({ placeId, placeName = '', placeNameAr = '', author, origin = '', rating, text, vibes = [], userId = 'guest' }) {
    const mlAnalysis = analyzeReview(text);
    const mergedVibes = sanitizeVibes([...vibes, ...mlAnalysis.detectedVibes], 5);
    const cleanUid = userId && userId !== 'guest' ? userId : 'guest';
    const docId = cleanUid !== 'guest' ? `${placeId}_${cleanUid}` : `local-${placeId}-${Date.now().toString(36)}`;

    const payload = {
      id: docId,
      placeId: sanitizeText(placeId, 100),
      placeName: sanitizeText(placeName, 140),
      placeNameAr: sanitizeText(placeNameAr, 140),
      userId: cleanUid,
      author: sanitizeText(author || 'Hurghada Traveler', 80),
      origin: sanitizeText(origin || 'Hurghada Visitor', 80),
      rating: Math.min(5, Math.max(1, Math.round(Number(rating) || 5))),
      text: sanitizeText(text, 1000),
      vibes: mergedVibes,
      sentiment: mlAnalysis.sentiment,
      mlConfidence: mlAnalysis.confidence,
      mlDetectedVibes: mlAnalysis.detectedVibes,
      createdAt: new Date().toISOString(),
    };

    // Always persist locally for immediate UI feedback even when signed out or offline
    const existing = readLocalPlaceReviews().filter((r) => r.id !== docId);
    writeLocalPlaceReviews([payload, ...existing]);

    // Persist to Firestore when signed in & configured
    let savedToCloud = false;
    if (isFirebaseConfigured && db && cleanUid !== 'guest') {
      try {
        await setDoc(doc(db, 'place_reviews', docId), payload, { merge: true });
        savedToCloud = true;
      } catch (err) {
        console.warn('Firestore place review write fallback to local:', err?.message);
      }
    }

    return {
      ...payload,
      source: savedToCloud ? 'firestore' : 'local',
      mlAnalysis,
    };
  },

  async deletePlaceReview(reviewId, actor = null) {
    // Remove from localStorage
    const nextLocal = readLocalPlaceReviews().filter((r) => r.id !== reviewId);
    writeLocalPlaceReviews(nextLocal);

    // Remove from Firestore if configured and not a seed/local-only item
    if (isFirebaseConfigured && db && !String(reviewId).startsWith('seed-') && !String(reviewId).startsWith('local-')) {
      try {
        await deleteDoc(doc(db, 'place_reviews', reviewId));
        if (actor) {
          await logAuditAction({
            actor,
            action: 'delete_place_review',
            targetCollection: 'place_reviews',
            targetId: reviewId,
            summary: `Deleted place review: ${reviewId}`,
          });
        }
      } catch (err) {
        console.warn('Delete place review notice:', err?.message);
      }
    }
  },

  // ---------------- Bookings (Admin) ----------------
  async getAllBookings() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'bookings'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async updateBookingStatus(bookingId, status, actor) {
    const database = ensureDb();
    await updateDoc(doc(database, 'bookings', bookingId), {
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: actor?.email || actor?.uid || '',
    });
    await logAuditAction({
      actor,
      action: 'update_booking_status',
      targetCollection: 'bookings',
      targetId: bookingId,
      summary: `Set booking ${bookingId} status to ${status}`,
    });
  },

  async deleteBooking(bookingId, actor) {
    const database = ensureDb();
    await deleteDoc(doc(database, 'bookings', bookingId));
    await logAuditAction({
      actor,
      action: 'delete_booking',
      targetCollection: 'bookings',
      targetId: bookingId,
      summary: `Deleted booking ${bookingId}`,
    });
  },

  // ---------------- Users (Admin) ----------------
  async getUsers() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'users'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.lastLoginAt || b.updatedAt || '').localeCompare(String(a.lastLoginAt || a.updatedAt || '')));
  },

  async deleteUserProfile(userId, actor, label = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'users', userId));
    await logAuditAction({
      actor,
      action: 'delete_user_profile',
      targetCollection: 'users',
      targetId: userId,
      summary: `Deleted user profile: ${label || userId}`,
    });
  },

  // ---------------- Newsletter ----------------
  async subscribeNewsletter(email, lang = 'en') {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      throw new Error(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
    }
    const database = ensureDb();
    const docRef = await addDoc(collection(database, 'newsletter_subscribers'), {
      email: cleanEmail,
      lang,
      createdAt: new Date().toISOString(),
      source: 'homepage_newsletter',
    });
    return { id: docRef.id, email: cleanEmail };
  },

  async getNewsletterSubscribers() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'newsletter_subscribers'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async deleteNewsletterSubscriber(subId, actor, email = '') {
    const database = ensureDb();
    await deleteDoc(doc(database, 'newsletter_subscribers', subId));
    await logAuditAction({
      actor,
      action: 'delete_subscriber',
      targetCollection: 'newsletter_subscribers',
      targetId: subId,
      summary: `Removed subscriber: ${email || subId}`,
    });
  },

  // ---------------- Inquiries (Partner / Support) ----------------
  async submitInquiry({ name = '', email = '', phone = '', businessName = '', type = 'partner', message = '' }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMsg = String(message || '').trim().slice(0, 2800);
    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please provide a valid email address.');
    }
    if (cleanMsg.length < 3) {
      throw new Error('Please enter a message.');
    }
    const database = ensureDb();
    const docRef = await addDoc(collection(database, 'inquiries'), {
      name: sanitizeText(name, 100),
      email: cleanEmail,
      phone: sanitizeText(phone, 40),
      businessName: sanitizeText(businessName, 140),
      type: ['partner', 'support', 'booking', 'general'].includes(type) ? type : 'partner',
      message: cleanMsg,
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    return { id: docRef.id };
  },

  async getInquiries() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'inquiries'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async updateInquiryStatus(inquiryId, status, actor) {
    const database = ensureDb();
    await updateDoc(doc(database, 'inquiries', inquiryId), {
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: actor?.email || actor?.uid || '',
    });
    await logAuditAction({
      actor,
      action: 'update_inquiry_status',
      targetCollection: 'inquiries',
      targetId: inquiryId,
      summary: `Set inquiry ${inquiryId} status to ${status}`,
    });
  },

  async deleteInquiry(inquiryId, actor) {
    const database = ensureDb();
    await deleteDoc(doc(database, 'inquiries', inquiryId));
    await logAuditAction({
      actor,
      action: 'delete_inquiry',
      targetCollection: 'inquiries',
      targetId: inquiryId,
      summary: `Deleted inquiry ${inquiryId}`,
    });
  },

  // ---------------- Audit Logs (Super Admin Only) ----------------
  async getAuditLogs(maxCount = 100) {
    const database = ensureDb();
    const q = query(collection(database, 'audit_logs'), orderBy('createdAt', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  // ---------------- Image Upload (Firebase Storage) ----------------
  async uploadImage(file, folder = 'places') {
    if (!isFirebaseConfigured || !storage) {
      throw new Error('Firebase Storage is not configured.');
    }
    if (!file || !file.type?.startsWith('image/')) {
      throw new Error('Please choose a valid image file.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be under 5 MB.');
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `uploads/${folder}/${Date.now()}-${safeName}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  },

  // ---------------- Seed Default Dataset ----------------
  async seedDefaultDataset(actor) {
    const database = ensureDb();
    const batch1 = writeBatch(database);

    CATEGORIES_DATA.forEach((cat, idx) => {
      batch1.set(doc(database, 'categories', cat.id), { ...cat, order: idx }, { merge: true });
    });
    SIGNATURE_EXPERIENCES.forEach((exp, idx) => {
      batch1.set(doc(database, 'experiences', exp.id), { ...exp, order: idx }, { merge: true });
    });
    TRAVELER_REVIEWS.forEach((rev, idx) => {
      batch1.set(doc(database, 'reviews', rev.id), { ...rev, order: idx }, { merge: true });
    });
    batch1.set(
      doc(database, 'site_settings', 'main'),
      { ...DEFAULT_SITE_SETTINGS, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    await batch1.commit();

    // Commit places in chunks of 400 (well under Firestore's 500 write limit)
    for (let i = 0; i < PLACES_DATA.length; i += 400) {
      const chunk = PLACES_DATA.slice(i, i + 400);
      const batch = writeBatch(database);
      chunk.forEach((place, idx) => {
        batch.set(doc(database, 'places', place.id), { ...place, order: i + idx }, { merge: true });
      });
      await batch.commit();
    }

    await logAuditAction({
      actor,
      action: 'seed_dataset',
      targetCollection: 'places',
      summary: `Synced ${PLACES_DATA.length} places, ${CATEGORIES_DATA.length} categories, ${SIGNATURE_EXPERIENCES.length} experiences, ${TRAVELER_REVIEWS.length} reviews & default settings`,
    });

    return {
      places: PLACES_DATA.length,
      categories: CATEGORIES_DATA.length,
      experiences: SIGNATURE_EXPERIENCES.length,
      reviews: TRAVELER_REVIEWS.length,
    };
  },
};
