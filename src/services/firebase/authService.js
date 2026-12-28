import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  reload,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import { safeJsonParse, sanitizeText } from '../../utils/security';
import { userService } from './userService';

const STORAGE_KEY = 'gohurghada_user';

function formatUserProfile(user, fallbackName = '') {
  const email = user.email || user.providerData?.[0]?.email || '';
  return {
    uid: user.uid,
    email,
    emailVerified: Boolean(user.emailVerified),
    phoneNumber: user.phoneNumber,
    displayName: user.displayName || fallbackName || user.phoneNumber || email?.split('@')[0],
    photoURL: user.photoURL,
  };
}

export const authService = {
  subscribeAuthState(callback) {
    if (isFirebaseConfigured && auth) {
      return onAuthStateChanged(auth, (user) => {
        if (user) {
          const userObj = formatUserProfile(user);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
          callback(userObj);
        } else {
          localStorage.removeItem(STORAGE_KEY);
          callback(null);
        }
      });
    }

    const saved = safeJsonParse(localStorage.getItem(STORAGE_KEY), null);
    callback(saved);
    return () => {};
  },

  async getCurrentUser() {
    if (isFirebaseConfigured && auth?.currentUser) {
      return formatUserProfile(auth.currentUser);
    }
    return safeJsonParse(localStorage.getItem(STORAGE_KEY), null);
  },

  async signInWithEmail(email, password) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured.');
    }

    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const userObj = formatUserProfile(cred.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
    userService.syncUserProfile(userObj);
    return userObj;
  },

  async signUpWithEmail(email, password, name = '') {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured.');
    }

    const cleanName = sanitizeText(name, 80);
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    const userObj = formatUserProfile(cred.user, cleanName);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
    userService.syncUserProfile(userObj);
    return userObj;
  },

  async signInWithGoogle() {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error('Google Sign-In is not configured.');
    }

    const cred = await signInWithPopup(auth, googleProvider);
    const userObj = formatUserProfile(cred.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
    userService.syncUserProfile(userObj);
    return userObj;
  },

  setupRecaptcha(containerId = 'recaptcha-container') {
    if (!isFirebaseConfigured || !auth) return null;

    if (window.recaptchaVerifier) {
      return window.recaptchaVerifier;
    }

    const container = document.getElementById(containerId);
    if (!container) return null;

    window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
    });

    return window.recaptchaVerifier;
  },

  resetRecaptcha() {
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (e) {
        console.warn('Recaptcha clear warning:', e);
      }
      window.recaptchaVerifier = null;
    }
  },

  async sendPhoneOTP(phoneNumber) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Phone authentication requires Firebase configuration.');
    }

    const cleaned = phoneNumber.replace(/[^\d+]/g, '');
    const formattedPhone = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;

    try {
      const appVerifier = this.setupRecaptcha('recaptcha-container');
      if (!appVerifier) {
        throw new Error('reCAPTCHA container not ready.');
      }
      const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      return {
        success: true,
        confirmationResult,
        phoneNumber: formattedPhone
      };
    } catch (err) {
      console.warn('Firebase Phone auth error:', err);
      this.resetRecaptcha();
      throw err;
    }
  },

  async verifyPhoneOTP(confirmationResult, otpCode, phoneNumber = '') {
    if (!confirmationResult || typeof confirmationResult.confirm !== 'function') {
      throw new Error('Invalid OTP verification session.');
    }

    const cred = await confirmationResult.confirm(String(otpCode).trim());
    const userObj = {
      uid: cred.user.uid,
      email: cred.user.email,
      emailVerified: Boolean(cred.user.emailVerified),
      phoneNumber: cred.user.phoneNumber || phoneNumber,
      displayName: cred.user.displayName || cred.user.phoneNumber || 'Mobile Traveler',
      photoURL: null,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
    userService.syncUserProfile(userObj);
    return userObj;
  },

  async sendVerificationEmail() {
    if (!isFirebaseConfigured || !auth?.currentUser) {
      throw new Error('Please sign in first.');
    }
    await sendEmailVerification(auth.currentUser);
    return true;
  },

  async reloadCurrentUser() {
    if (!isFirebaseConfigured || !auth?.currentUser) return null;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    const userObj = formatUserProfile(auth.currentUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
    return userObj;
  },

  async sendPasswordReset(email) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Password reset requires Firebase configuration.');
    }
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true, email: email.trim() };
  },

  async signOut() {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
    }
    localStorage.removeItem(STORAGE_KEY);
    return true;
  }
};
