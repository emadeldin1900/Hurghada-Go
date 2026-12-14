import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  setPersistence,
  inMemoryPersistence,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import firebaseConfig, { auth, db, isFirebaseConfigured } from './firebase';
import { ADMIN_ROLES, isSuperAdminEmail } from '../../config/adminConfig';
import { isValidEmail, sanitizeText, validatePasswordStrength } from '../../utils/security';
import { logAuditAction } from './contentService';

const SECONDARY_APP_NAME = 'HurghadaAdminCreator';

function getSecondaryAuth() {
  const existing = getApps().find((a) => a.name === SECONDARY_APP_NAME);
  const secondaryApp = existing || initializeApp(firebaseConfig, SECONDARY_APP_NAME);
  return getAuth(secondaryApp);
}

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return db;
}

export const adminService = {
  async getAdminProfile(uid) {
    if (!isFirebaseConfigured || !db || !uid) return null;
    try {
      const snap = await getDoc(doc(db, 'admins', uid));
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() };
    } catch (err) {
      if (err?.code === 'permission-denied') return null;
      console.warn('getAdminProfile notice:', err?.message);
      return null;
    }
  },

  async resolveAdminSession(fbUser) {
    if (!isFirebaseConfigured || !db || !fbUser?.uid) {
      return { profile: null, needsVerification: false };
    }

    const existing = await this.getAdminProfile(fbUser.uid);
    if (existing) {
      return {
        profile: existing.active ? existing : { ...existing, active: false },
        needsVerification: false,
      };
    }

    // Bootstrap primary Super Admin on first verified sign-in
    if (isSuperAdminEmail(fbUser.email)) {
      if (!fbUser.emailVerified) {
        return { profile: null, needsVerification: true };
      }

      const bootstrapDoc = {
        uid: fbUser.uid,
        email: fbUser.email.toLowerCase(),
        displayName: fbUser.displayName || 'Primary Super Admin',
        role: ADMIN_ROLES.SUPER_ADMIN,
        active: true,
        notes: 'Primary owner account (auto-initialized)',
        createdAt: new Date().toISOString(),
        createdBy: 'system',
        createdByEmail: 'system',
      };

      await setDoc(doc(db, 'admins', fbUser.uid), bootstrapDoc);
      await logAuditAction({
        actor: bootstrapDoc,
        action: 'bootstrap_super_admin',
        targetCollection: 'admins',
        targetId: fbUser.uid,
        summary: `Initialized primary super admin: ${bootstrapDoc.email}`,
      });
      return { profile: bootstrapDoc, needsVerification: false };
    }

    return { profile: null, needsVerification: false };
  },

  async listAdmins() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'admins'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === ADMIN_ROLES.SUPER_ADMIN ? -1 : 1;
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
  },

  async createSubAdmin({ email, password, displayName, notes = '', currentAdmin }) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can create admin accounts.');
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = sanitizeText(displayName, 80);
    const cleanNotes = sanitizeText(notes, 240);

    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!cleanName) {
      throw new Error('Please enter the admin display name.');
    }
    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      throw new Error(
        pwCheck.code === 'too-short'
          ? 'Password must be at least 8 characters long.'
          : 'Password must contain letters and numbers.'
      );
    }

    const database = ensureDb();
    const secondaryAuth = getSecondaryAuth();
    // Use in-memory persistence so creating a sub-admin never overwrites the Super Admin session
    await setPersistence(secondaryAuth, inMemoryPersistence);

    let cred;
    try {
      cred = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: cleanName });
      try {
        await sendEmailVerification(cred.user);
      } catch (verifyErr) {
        console.warn('Sub-admin verification email notice:', verifyErr?.message);
      }
    } finally {
      // Ensure we always clean up the secondary session immediately
      if (!cred) {
        await fbSignOut(secondaryAuth).catch(() => {});
      }
    }

    const newUid = cred.user.uid;
    await fbSignOut(secondaryAuth).catch(() => {});

    const adminRecord = {
      uid: newUid,
      email: cleanEmail,
      displayName: cleanName,
      role: ADMIN_ROLES.ADMIN, // Always sub-admin — never super_admin
      active: true,
      notes: cleanNotes,
      createdAt: new Date().toISOString(),
      createdBy: currentAdmin.uid,
      createdByEmail: currentAdmin.email,
    };

    await setDoc(doc(database, 'admins', newUid), adminRecord);
    await logAuditAction({
      actor: currentAdmin,
      action: 'create_sub_admin',
      targetCollection: 'admins',
      targetId: newUid,
      summary: `Created sub-admin account: ${cleanName} (${cleanEmail})`,
    });

    return adminRecord;
  },

  async promoteExistingUserToSubAdmin({ uid, email, displayName, notes = '', currentAdmin }) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can promote admin accounts.');
    }
    const cleanUid = String(uid || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = sanitizeText(displayName, 80);
    const cleanNotes = sanitizeText(notes, 240);

    if (!cleanUid || cleanUid.length < 10) {
      throw new Error('Please enter a valid Firebase User UID.');
    }
    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (cleanUid === currentAdmin.uid) {
      throw new Error('Cannot modify your own primary Super Admin account here.');
    }

    const database = ensureDb();
    const adminRecord = {
      uid: cleanUid,
      email: cleanEmail,
      displayName: cleanName || cleanEmail.split('@')[0],
      role: ADMIN_ROLES.ADMIN,
      active: true,
      notes: cleanNotes,
      createdAt: new Date().toISOString(),
      createdBy: currentAdmin.uid,
      createdByEmail: currentAdmin.email,
    };

    await setDoc(doc(database, 'admins', cleanUid), adminRecord);
    await logAuditAction({
      actor: currentAdmin,
      action: 'promote_sub_admin',
      targetCollection: 'admins',
      targetId: cleanUid,
      summary: `Granted sub-admin access to existing user: ${adminRecord.displayName} (${cleanEmail})`,
    });
    return adminRecord;
  },

  async updateSubAdmin(uid, updates, currentAdmin) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can modify admin accounts.');
    }
    const database = ensureDb();
    const targetRef = doc(database, 'admins', uid);
    const targetSnap = await getDoc(targetRef);
    if (!targetSnap.exists()) {
      throw new Error('Admin account not found.');
    }
    const targetData = targetSnap.data();

    const safePayload = {
      updatedAt: new Date().toISOString(),
    };

    if (typeof updates.displayName === 'string') {
      safePayload.displayName = sanitizeText(updates.displayName, 80);
    }
    if (typeof updates.notes === 'string') {
      safePayload.notes = sanitizeText(updates.notes, 240);
    }
    if (typeof updates.active === 'boolean') {
      if (targetData.role === ADMIN_ROLES.SUPER_ADMIN || uid === currentAdmin.uid) {
        throw new Error('Cannot deactivate the primary Super Admin account.');
      }
      safePayload.active = updates.active;
    }

    await updateDoc(targetRef, safePayload);
    await logAuditAction({
      actor: currentAdmin,
      action: 'update_sub_admin',
      targetCollection: 'admins',
      targetId: uid,
      summary: `Updated admin ${targetData.email}: ${Object.keys(safePayload).filter((k) => k !== 'updatedAt').join(', ')}`,
    });
    return { id: uid, ...targetData, ...safePayload };
  },

  async deleteSubAdmin(uid, currentAdmin) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can delete admin accounts.');
    }
    if (uid === currentAdmin.uid) {
      throw new Error('Cannot remove your own primary Super Admin account.');
    }
    const database = ensureDb();
    const targetRef = doc(database, 'admins', uid);
    const targetSnap = await getDoc(targetRef);
    const targetEmail = targetSnap.exists() ? targetSnap.data()?.email : uid;
    if (targetSnap.exists() && targetSnap.data()?.role === ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Cannot remove a primary Super Admin account.');
    }

    await deleteDoc(targetRef);
    await logAuditAction({
      actor: currentAdmin,
      action: 'delete_sub_admin',
      targetCollection: 'admins',
      targetId: uid,
      summary: `Revoked sub-admin access for: ${targetEmail}`,
    });
  },

  async sendAdminPasswordReset(email) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured.');
    }
    await sendPasswordResetEmail(auth, String(email || '').trim().toLowerCase());
    return true;
  },
};
