import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/firebase/authService';
import { sanitizeText } from '../utils/security';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.subscribeAuthState((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    const loggedUser = await authService.signInWithEmail(email.trim(), password);
    setUser(loggedUser);
    return loggedUser;
  };

  const signUp = async (email, password, name) => {
    const cleanName = sanitizeText(name, 80);
    const newUser = await authService.signUpWithEmail(email.trim(), password, cleanName);
    setUser(newUser);
    return newUser;
  };

  const signInGoogle = async () => {
    const loggedUser = await authService.signInWithGoogle();
    setUser(loggedUser);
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
    return loggedUser;
  };

  const logout = async () => {
    await authService.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signIn,
      signUp,
      signInGoogle,
      resetPassword,
      sendPhoneOTP,
      verifyPhoneOTP,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
