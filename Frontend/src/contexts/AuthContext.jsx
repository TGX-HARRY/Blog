import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { userService } from '../services/userService';
import apiClient from '../services/apiClient';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

const normalizeAuthUser = (user) => {
  if (!user) return null;
  const name = user.username || user.name || 'User';
  return {
    ...user,
    id: String(user.id ?? user._id),
    name,
    role: String(user.role || 'reader').toLowerCase(),
    status: String(user.status || 'active').toLowerCase(),
    avatarUrl:
      user.avatarUrl ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storageService.init();
    let active = true;
    apiClient
      .get('/auth/me')
      .then(({ data }) => {
        if (!active) return;
        const authenticatedUser = normalizeAuthUser(data);
        setUser(authenticatedUser);
        storageService.set(storageService.KEYS.AUTH_USER, authenticatedUser);
      })
      .catch((error) => {
        if (!active) return;
        setUser(null);
        localStorage.removeItem(storageService.KEYS.AUTH_USER);
        if (error.response?.status !== 401) {
          console.error('Unable to restore the authenticated session.', error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await apiClient.post('/auth/login', {
        identifier: email.trim(),
        password,
      });

      const authUserData = normalizeAuthUser(data);
      if (!authUserData?.id) throw new Error('Invalid response from server.');
      setUser(authUserData);
      storageService.set(storageService.KEYS.AUTH_USER, authUserData);
      toast.success(`Welcome back, ${authUserData.name}! Signed in as ${authUserData.role}.`);
      return authUserData;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      throw new Error(message);
    }
  };

  const register = async ({ username, email, password, confirmPassword, role = 'reader' }) => {
    try {
      const { data } = await apiClient.post('/auth/register', {
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        role: role.toUpperCase(),
      });
      toast.success('Account created. Check your email to verify it before signing in.');
      return data;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed.';
      toast.error(message);
      throw new Error(message);
    }
  };

  const loginWithGoogleCredential = async (credential, targetRole, nonce) => {
    let challengeNonce = nonce;
    if (!challengeNonce) {
      const { data: challenge } = await apiClient.get('/auth/google/nonce');
      challengeNonce = challenge.nonce;
    }
    const { data } = await apiClient.post('/auth/google', {
      credential,
      nonce: challengeNonce,
      role: (targetRole || 'reader').toUpperCase(),
    });
    const authUserData = normalizeAuthUser(data);
    setUser(authUserData);
    storageService.set(storageService.KEYS.AUTH_USER, authUserData);
    toast.success(`Welcome to InkSpace, ${authUserData.name}!`);
    return authUserData;
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || 'Could not end the server session.');
      }
    } finally {
      setUser(null);
      localStorage.removeItem(storageService.KEYS.AUTH_USER);
    }
    if (window.google?.accounts?.id?.disableAutoSelect) {
      try {
        window.google.accounts.id.disableAutoSelect();
      } catch {
        // ignore
      }
    }
    toast.success('Successfully logged out.');
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    try {
      const updated = await userService.updateUser(user.id, updates);
      const authUserData = normalizeAuthUser(updated);
      setUser(authUserData);
      storageService.set(storageService.KEYS.AUTH_USER, authUserData);
      toast.success('Profile updated successfully');
      return updated;
    } catch (e) {
      const message = e.response?.data?.message || e.message || 'Failed to update profile';
      toast.error(message);
      throw e;
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isAuthor: user?.role === 'author' || user?.role === 'admin',
    login,
    register,
    loginWithGoogleCredential,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
