import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { PLACES_DATA, CATEGORIES_DATA } from '../../data/placesData';
import { safeJsonParse, validateBookingInput } from '../../utils/security';

export const placesService = {
  async getAllPlaces() {
    if (isFirebaseConfigured && db) {
      try {
        const snap = await getDocs(collection(db, 'places'));
        if (!snap.empty) {
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        }
      } catch (e) {
        console.warn('Firestore fetch failed, falling back to local dataset:', e);
      }
    }
    return PLACES_DATA;
  },

  async getPlaceById(id) {
    const list = await placesService.getAllPlaces();
    return list.find(p => p.id === id) || null;
  },

  async getPlacesByCategory(categorySlug) {
    const list = await placesService.getAllPlaces();
    if (!categorySlug || categorySlug === 'all') return list;
    const target = categorySlug.toLowerCase();
    return list.filter(p => {
      const c = p.category?.toLowerCase();
      if (c === target) return true;
      if (target === 'hotels' && c === 'chalets') return true;
      if (target === 'activities' && ['diving', 'safari', 'islands'].includes(c)) return true;
      if (target === 'restaurants' && c === 'nightlife') return true;
      return false;
    });
  },

  async searchPlaces({ query: qText = '', category = 'all', destination = '', minRating = 0 }) {
    const list = await placesService.getAllPlaces();
    const qLower = qText.toLowerCase();
    const destLower = destination.toLowerCase();
    const targetCat = category.toLowerCase();

    return list.filter(place => {
      const matchQuery = !qText ||
        place.name.toLowerCase().includes(qLower) ||
        place.nameAr.includes(qText) ||
        place.description.toLowerCase().includes(qLower) ||
        place.descriptionAr.includes(qText) ||
        (place.area && place.area.toLowerCase().includes(qLower)) ||
        (place.areaAr && place.areaAr.includes(qText)) ||
        (place.subCategory && place.subCategory.toLowerCase().includes(qLower)) ||
        place.tags?.some(t => t.toLowerCase().includes(qLower));

      const matchCat = targetCat === 'all' ||
        place.category?.toLowerCase() === targetCat ||
        (targetCat === 'hotels' && place.category === 'chalets') ||
        (targetCat === 'activities' && ['diving', 'safari', 'islands'].includes(place.category?.toLowerCase()));

      const matchDest = !destination ||
        place.location.toLowerCase().includes(destLower) ||
        place.locationAr.includes(destination) ||
        (place.area && place.area.toLowerCase().includes(destLower)) ||
        (place.areaAr && place.areaAr.includes(destination));

      const matchRating = place.rating >= minRating;

      return matchQuery && matchCat && matchDest && matchRating;
    });
  },

  async getCategories() {
    return CATEGORIES_DATA;
  }
};

export const bookingsService = {
  getStorageKey(userId) {
    return `gohurghada_bookings_${userId || 'guest'}`;
  },

  async getUserBookings(userId) {
    if (isFirebaseConfigured && db && userId) {
      try {
        const q = query(collection(db, 'bookings'), where('userId', '==', userId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        }
      } catch (e) {
        console.warn('Firestore bookings fetch failed, using local cache:', e);
      }
    }
    const key = this.getStorageKey(userId);
    const parsed = safeJsonParse(localStorage.getItem(key), []);
    return Array.isArray(parsed) ? parsed : [];
  },

  async createBooking(bookingData, placeOverride = null) {
    const place = placeOverride || PLACES_DATA.find(p => p.id === bookingData.placeId);
    const validation = validateBookingInput({
      date: bookingData.date,
      guests: bookingData.guests,
      priceValue: place?.priceValue ?? bookingData.unitPrice
    });

    if (!validation.valid) {
      throw new Error(`Invalid booking request (${validation.reason})`);
    }

    const userId = bookingData.userId || 'guest';
    const newBooking = {
      id: 'BK-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      placeId: bookingData.placeId,
      placeName: place?.name || bookingData.placeName || '',
      placeNameAr: place?.nameAr || bookingData.placeNameAr || '',
      customerName: bookingData.customerName || '',
      customerEmail: bookingData.customerEmail || '',
      customerPhone: bookingData.customerPhone || '',
      date: validation.sanitized.date,
      guests: validation.sanitized.guests,
      totalPrice: validation.sanitized.totalPrice,
      currency: place?.currency || bookingData.currency || 'EGP',
      userId
    };

    if (isFirebaseConfigured && db) {
      try {
        const docRef = await addDoc(collection(db, 'bookings'), newBooking);
        newBooking.id = docRef.id;
      } catch (e) {
        console.warn('Firestore addDoc failed, saved locally:', e);
      }
    }

    const key = this.getStorageKey(userId);
    const list = await this.getUserBookings(userId);
    if (!list.some((item) => item.id === newBooking.id)) {
      list.unshift(newBooking);
    }
    localStorage.setItem(key, JSON.stringify(list));
    return newBooking;
  }
};
