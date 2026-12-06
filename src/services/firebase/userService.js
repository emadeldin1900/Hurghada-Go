import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { safeJsonParse } from '../../utils/security';

export const userService = {
  getStorageKey(userId, key) {
    return `gohurghada_${key}_${userId || 'guest'}`;
  },

  async getUserData(userId) {
    if (!userId) return null;

    if (isFirebaseConfigured && db) {
      try {
        const userRef = doc(db, 'users', userId);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          return snap.data();
        }
      } catch (e) {
        console.warn('Firestore getUserData notice:', e);
      }
    }

    const favKey = this.getStorageKey(userId, 'favorites');
    const planKey = this.getStorageKey(userId, 'plan');
    const savedFav = safeJsonParse(localStorage.getItem(favKey), []);
    const savedPlan = safeJsonParse(localStorage.getItem(planKey), null);

    return {
      favorites: Array.isArray(savedFav) ? savedFav : [],
      activePlan: savedPlan,
    };
  },

  async saveFavorites(userId, favorites) {
    if (!userId) {
      localStorage.setItem('gohurghada_favorites_guest', JSON.stringify(favorites));
      return;
    }

    const key = this.getStorageKey(userId, 'favorites');
    localStorage.setItem(key, JSON.stringify(favorites));

    if (isFirebaseConfigured && db) {
      try {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          favorites,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore saveFavorites notice:', e);
      }
    }
  },

  async savePlan(userId, activePlan) {
    if (!userId) {
      localStorage.setItem('gohurghada_plan_guest', JSON.stringify(activePlan));
      return;
    }

    const key = this.getStorageKey(userId, 'plan');
    localStorage.setItem(key, JSON.stringify(activePlan));

    if (isFirebaseConfigured && db) {
      try {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          activePlan,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore savePlan notice:', e);
      }
    }
  }
};
