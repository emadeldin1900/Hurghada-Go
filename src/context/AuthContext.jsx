import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/firebase/authService';
import { adminService } from '../services/firebase/adminService';
import { ADMIN_ROLES } from '../config/adminConfig';
import { sanitizeText } from '../utils/security';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const [needsAdminVerification, setNeedsAdminVerification] = useState(false);

  const resolveAdmin = useCallback(async (currentUser) => {
    if (!currentUser?.uid) {
      setAdminProfile(null);
      setNeedsAdminVerification(false);
      setAdminLoading(false);
      return null;
    }

    setAdminLoading(true);
    try {
      const { profile, needsVerification } = await adminService.resolveAdminSession(currentUser);
      setAdminProfile(profile);
      setNeedsAdminVerification(needsVerification);
      return profile;
    } catch (err) {
      console.warn('Admin session resolution notice:', err?.message);
      setAdminProfile(null);
      setNeedsAdminVerification(false);
      return null;
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = authService.subscribeAuthState((currentUser) => {
      setUser(currentUser);
      setLoading(false);
      resolveAdmin(currentUser);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [resolveAdmin]);

  const signIn = async (email, password) => {
    const loggedUser = await authService.signInWithEmail(email.trim(), password);
    setUser(loggedUser);
    await resolveAdmin(loggedUser);
    return loggedUser;
  };

  const signUp = async (email, password, name) => {
    const cleanName = sanitizeText(name, 80);
    const newUser = await authService.signUpWithEmail(email.trim(), password, cleanName);
    setUser(newUser);
    await resolveAdmin(newUser);
    return newUser;
  };

  const signInGoogle = async () => {
    const loggedUser = await authService.signInWithGoogle();
    setUser(loggedUser);
    await resolveAdmin(loggedUser);
    return loggedUser;
  };

  const resetPassword = async (email) => {
    return await authService.sendPasswordReset(email.trim());
  };

  const sendPhoneOTP = async (phoneNumber) => {
    return await authService.sendPhoneOTP(phoneNumber);
  };

  const verifyPhoneOTP = async (confirmationResult, otpCode, phoneNumber) => {
    const loggedUser = await authService.verifyPhoneOTP(confirmationResult, otpCode, phoneNumber);
    setUser(loggedUser);
    await resolveAdmin(loggedUser);
    return loggedUser;
  };

  const sendVerificationEmail = async () => {
    return await authService.sendVerificationEmail();
  };

  const reloadUser = async () => {
    const refreshed = await authService.reloadCurrentUser();
    if (refreshed) {
      setUser(refreshed);
      await resolveAdmin(refreshed);
    }
    return refreshed;
  };

  const refreshAdminProfile = async () => {
    return await resolveAdmin(user);
  };

  const logout = async () => {
    await authService.signOut();
    setUser(null);
    setAdminProfile(null);
    setNeedsAdminVerification(false);
  };

  const isAdmin = Boolean(
    adminProfile &&
      adminProfile.active === true &&
      (adminProfile.role === ADMIN_ROLES.SUPER_ADMIN || adminProfile.role === ADMIN_ROLES.ADMIN)
  );
  const isSuperAdmin = Boolean(isAdmin && adminProfile.role === ADMIN_ROLES.SUPER_ADMIN);
  const isAdminDisabled = Boolean(adminProfile && adminProfile.active === false);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminProfile,
        adminLoading,
        needsAdminVerification,
        isAdmin,
        isSuperAdmin,
        isAdminDisabled,
        signIn,
        signUp,
        signInGoogle,
        resetPassword,
        sendPhoneOTP,
        verifyPhoneOTP,
        sendVerificationEmail,
        reloadUser,
        refreshAdminProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
