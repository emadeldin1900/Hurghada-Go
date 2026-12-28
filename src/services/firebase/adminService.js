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
const inFlightSessions = new Map();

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

function normalizeEmail(email = '') {
  return String(email || '').trim().toLowerCase();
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

    const uid = fbUser.uid;
    if (inFlightSessions.has(uid)) {
      return inFlightSessions.get(uid);
    }

    const task = (async () => {
      const cleanEmail = normalizeEmail(fbUser.email || fbUser.providerData?.[0]?.email || '');
      const existing = await this.getAdminProfile(uid);

      // 1. Primary Super Admin: guaranteed access when verified (instant with Google Sign-In)
      if (isSuperAdminEmail(cleanEmail)) {
        if (!fbUser.emailVerified) {
          return { profile: null, needsVerification: true };
        }

        if (existing && existing.role === ADMIN_ROLES.SUPER_ADMIN && existing.active === true) {
          return { profile: existing, needsVerification: false };
        }

        const bootstrapDoc = {
          uid,
          email: cleanEmail,
          displayName: fbUser.displayName || existing?.displayName || 'Primary Super Admin',
          role: ADMIN_ROLES.SUPER_ADMIN,
          active: true,
          notes: existing?.notes || 'Primary owner account (auto-initialized)',
          createdAt: existing?.createdAt || new Date().toISOString(),
          createdBy: existing?.createdBy || 'system',
          createdByEmail: existing?.createdByEmail || 'system',
          updatedAt: new Date().toISOString(),
        };

        await setDoc(doc(db, 'admins', uid), bootstrapDoc, { merge: true });
        await logAuditAction({
          actor: bootstrapDoc,
          action: 'bootstrap_super_admin',
          targetCollection: 'admins',
          targetId: uid,
          summary: `Initialized primary super admin: ${cleanEmail}`,
        });
        return { profile: bootstrapDoc, needsVerification: false };
      }

      // 2. Existing admin document
      if (existing) {
        return {
          profile: existing.active ? existing : { ...existing, active: false },
          needsVerification: false,
        };
      }

      // 3. Pre-approved email invite (Google or verified Email sign-in)
      if (cleanEmail) {
        try {
          const inviteRef = doc(db, 'admin_invites', cleanEmail);
          const inviteSnap = await getDoc(inviteRef);
          if (inviteSnap.exists()) {
            const invite = inviteSnap.data();
            if (invite.active === false) {
              return {
                profile: { uid, email: cleanEmail, role: ADMIN_ROLES.ADMIN, active: false },
                needsVerification: false,
              };
            }
            if (invite.active === true && invite.role === ADMIN_ROLES.ADMIN) {
              if (!fbUser.emailVerified) {
                return { profile: null, needsVerification: true };
              }

              const claimedDoc = {
                uid,
                email: cleanEmail,
                displayName: invite.displayName || fbUser.displayName || cleanEmail.split('@')[0],
                role: ADMIN_ROLES.ADMIN,
                active: true,
                notes: invite.notes || '',
                inviteEmail: cleanEmail,
                createdAt: new Date().toISOString(),
                createdBy: invite.createdBy || 'super_admin',
                createdByEmail: invite.createdByEmail || '',
              };

              await setDoc(doc(db, 'admins', uid), claimedDoc);
              try {
                await updateDoc(inviteRef, {
                  claimedUid: uid,
                  claimedAt: new Date().toISOString(),
                });
              } catch (claimErr) {
                console.warn('Invite claim marker notice:', claimErr?.message);
              }
              await logAuditAction({
                actor: claimedDoc,
                action: 'claim_sub_admin_invite',
                targetCollection: 'admins',
                targetId: uid,
                summary: `Activated sub-admin via email invite: ${cleanEmail}`,
              });
              return { profile: claimedDoc, needsVerification: false };
            }
          }
        } catch (err) {
          if (err?.code !== 'permission-denied') {
            console.warn('Admin invite lookup notice:', err?.message);
          }
        }
      }

      return { profile: null, needsVerification: false };
    })();

    inFlightSessions.set(uid, task);
    try {
      return await task;
    } finally {
      inFlightSessions.delete(uid);
    }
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

  async listAdminInvites() {
    const database = ensureDb();
    const snap = await getDocs(collection(database, 'admin_invites'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async inviteSubAdminByEmail({ email, displayName = '', notes = '', currentAdmin }) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can add admin accounts.');
    }

    const cleanEmail = normalizeEmail(email);
    const cleanName = sanitizeText(displayName, 80);
    const cleanNotes = sanitizeText(notes, 240);

    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (isSuperAdminEmail(cleanEmail)) {
      throw new Error('This email is already the primary Super Admin.');
    }

    const database = ensureDb();

    // Check if an admin record with this email already exists in `admins`
    const existingAdmins = await this.listAdmins();
    const matchedAdmin = existingAdmins.find((a) => normalizeEmail(a.email) === cleanEmail);
    if (matchedAdmin) {
      const updates = {
        active: true,
        updatedAt: new Date().toISOString(),
      };
      if (cleanName) updates.displayName = cleanName;
      if (cleanNotes) updates.notes = cleanNotes;
      await updateDoc(doc(database, 'admins', matchedAdmin.id), updates);

      await logAuditAction({
        actor: currentAdmin,
        action: 'reactivate_sub_admin',
        targetCollection: 'admins',
        targetId: matchedAdmin.id,
        summary: `Enabled sub-admin access for: ${cleanEmail}`,
      });

      return {
        type: 'existing_admin',
        record: { ...matchedAdmin, ...updates },
      };
    }

    const inviteRecord = {
      email: cleanEmail,
      displayName: cleanName || cleanEmail.split('@')[0],
      role: ADMIN_ROLES.ADMIN,
      active: true,
      notes: cleanNotes,
      claimedUid: null,
      claimedAt: null,
      createdAt: new Date().toISOString(),
      createdBy: currentAdmin.uid,
      createdByEmail: currentAdmin.email,
    };

    await setDoc(doc(database, 'admin_invites', cleanEmail), inviteRecord);
    await logAuditAction({
      actor: currentAdmin,
      action: 'invite_sub_admin',
      targetCollection: 'admin_invites',
      targetId: cleanEmail,
      summary: `Pre-approved sub-admin email: ${cleanEmail}`,
    });

    return {
      type: 'invite',
      record: { id: cleanEmail, ...inviteRecord },
    };
  },

  async updateAdminInvite(email, updates, currentAdmin) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can manage admin invites.');
    }
    const cleanEmail = normalizeEmail(email);
    const database = ensureDb();
    const inviteRef = doc(database, 'admin_invites', cleanEmail);
    const snap = await getDoc(inviteRef);
    if (!snap.exists()) {
      throw new Error('Invite not found.');
    }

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
      safePayload.active = updates.active;
    }

    await updateDoc(inviteRef, safePayload);
    await logAuditAction({
      actor: currentAdmin,
      action: 'update_admin_invite',
      targetCollection: 'admin_invites',
      targetId: cleanEmail,
      summary: `Updated invite for ${cleanEmail}`,
    });
    return { id: cleanEmail, ...snap.data(), ...safePayload };
  },

  async deleteAdminInvite(email, currentAdmin) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can delete admin invites.');
    }
    const cleanEmail = normalizeEmail(email);
    const database = ensureDb();
    await deleteDoc(doc(database, 'admin_invites', cleanEmail));
    await logAuditAction({
      actor: currentAdmin,
      action: 'delete_admin_invite',
      targetCollection: 'admin_invites',
      targetId: cleanEmail,
      summary: `Removed sub-admin email invite: ${cleanEmail}`,
    });
  },

  async createSubAdmin({ email, password, displayName, notes = '', currentAdmin }) {
    if (currentAdmin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Only the primary Super Admin can create admin accounts.');
    }

    const cleanEmail = normalizeEmail(email);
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
      role: ADMIN_ROLES.ADMIN,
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
    const cleanEmail = normalizeEmail(email);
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

    // Sync active status to matching invite if present
    const targetEmail = normalizeEmail(targetData.inviteEmail || targetData.email);
    if (typeof updates.active === 'boolean' && targetEmail) {
      const inviteRef = doc(database, 'admin_invites', targetEmail);
      const inviteSnap = await getDoc(inviteRef);
      if (inviteSnap.exists()) {
        await updateDoc(inviteRef, { active: updates.active, updatedAt: new Date().toISOString() });
      }
    }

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
    const targetData = targetSnap.exists() ? targetSnap.data() : null;
    const targetEmail = normalizeEmail(targetData?.inviteEmail || targetData?.email);
    if (targetData?.role === ADMIN_ROLES.SUPER_ADMIN) {
      throw new Error('Cannot remove a primary Super Admin account.');
    }

    await deleteDoc(targetRef);

    // Also remove any email invite so revoked sub-admins cannot re-claim access
    if (targetEmail) {
      await deleteDoc(doc(database, 'admin_invites', targetEmail)).catch(() => {});
    }

    await logAuditAction({
      actor: currentAdmin,
      action: 'delete_sub_admin',
      targetCollection: 'admins',
      targetId: uid,
      summary: `Revoked sub-admin access for: ${targetEmail || uid}`,
    });
  },

  async sendAdminPasswordReset(email) {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured.');
    }
    await sendPasswordResetEmail(auth, normalizeEmail(email));
    return true;
  },
};
