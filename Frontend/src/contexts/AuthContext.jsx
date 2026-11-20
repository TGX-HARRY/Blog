import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { userService } from '../services/userService';
import apiClient from '../services/apiClient';
import { decodeGoogleCredential } from '../utils/googleAuth';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storageService.init();
    const storedUser = storageService.get(storageService.KEYS.AUTH_USER);
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const getUsersList = async () => {
    try {
      return await userService.getAllUsers();
    } catch {
      return storageService.get(storageService.KEYS.USERS) || [];
    }
  };

  const login = async (email, password) => {
    // Attempt backend auth first so backend can issue the HttpOnly accessToken cookie
    try {
      const response = await apiClient.post('/auth/login', {
        identifier: email.trim(),
        password,
      });

      if (response.data?.data) {
        const loggedUser = response.data.data;
        const authUserData = {
          id: loggedUser._id || loggedUser.id,
          name: loggedUser.username || loggedUser.name,
          email: loggedUser.email,
          role: loggedUser.role || 'reader',
          avatarUrl: loggedUser.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(loggedUser.username || loggedUser.name || 'User')}`,
          bio: loggedUser.bio || '',
          status: loggedUser.status || 'ACTIVE',
        };
        setUser(authUserData);
        storageService.set(storageService.KEYS.AUTH_USER, authUserData);
        toast.success(`Welcome back, ${authUserData.name}! Signed in as ${authUserData.role}.`);
        return authUserData;
      }
    } catch (apiErr) {
      // If backend explicitly rejected credentials with 400, 401, or 403, surface that message
      if (apiErr.response && [400, 401, 403].includes(apiErr.response.status)) {
        throw new Error(apiErr.response.data?.message || 'Invalid email or password.');
      }
      // If backend is unreachable or not running, fall back to mock/demo users
    }

    const users = await getUsersList();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!found) {
      throw new Error('No account found with this email. You can register or use 1-click demo login below.');
    }

    if (found.status === 'inactive' || found.status === 'SUSPENDED' || found.status === 'BANNED') {
      throw new Error('This account has been deactivated. Please contact an administrator.');
    }

    setUser(found);
    storageService.set(storageService.KEYS.AUTH_USER, found);
    toast.success(`Welcome back, ${found.name}! Signed in as ${found.role}.`);
    return found;
  };

  const register = async ({ name, email, password, role = 'reader' }) => {
    try {
      const newUser = await userService.createUser({
        name,
        email,
        role,
      });
      setUser(newUser);
      storageService.set(storageService.KEYS.AUTH_USER, newUser);
      toast.success(`Account created! Welcome to InkSpace, ${newUser.name}.`);
      return newUser;
    } catch (err) {
      // Fallback in case of frontend-only storage mode without running backend
      const fallbackUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        bio: 'New reader on InkSpace.',
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        socialLinks: {},
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      const currentStored = storageService.get(storageService.KEYS.USERS) || [];
      storageService.set(storageService.KEYS.USERS, [...currentStored, fallbackUser]);
      setUser(fallbackUser);
      storageService.set(storageService.KEYS.AUTH_USER, fallbackUser);
      toast.success(`Account created! Welcome to InkSpace, ${fallbackUser.name}.`);
      return fallbackUser;
    }
  };

  /**
   * Frontend-only Google Sign-In handler.
   * Authenticates with Google user payload or auto-registers new member.
   */
  const loginWithGoogle = async (googleUser) => {
    if (!googleUser || !googleUser.email) {
      throw new Error('Invalid Google account information.');
    }

    const emailTrimmed = googleUser.email.toLowerCase().trim();
    const name = googleUser.name?.trim() || emailTrimmed.split('@')[0];
    const avatarUrl =
      googleUser.avatarUrl ||
      googleUser.picture ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
    const role = googleUser.role || 'reader';

    const users = await getUsersList();
    const existing = users.find((u) => u.email.toLowerCase() === emailTrimmed);

    if (existing) {
      if (existing.status === 'inactive') {
        throw new Error('This account has been deactivated. Please contact an administrator.');
      }

      const updatedUser = {
        ...existing,
        avatarUrl: existing.avatarUrl || avatarUrl,
        authProvider: 'google',
        googleId: googleUser.sub || googleUser.googleId || existing.googleId,
      };

      setUser(updatedUser);
      storageService.set(storageService.KEYS.AUTH_USER, updatedUser);
      toast.success(`Welcome back, ${updatedUser.name}! Signed in with Google.`);
      return updatedUser;
    }

    // New Google member registration
    try {
      const created = await userService.createUser({
        name,
        email: emailTrimmed,
        role,
        avatarUrl,
        bio: googleUser.bio || 'New reader on InkSpace.',
      });

      const fullUser = {
        ...created,
        authProvider: 'google',
        googleId: googleUser.sub || googleUser.googleId,
      };

      setUser(fullUser);
      storageService.set(storageService.KEYS.AUTH_USER, fullUser);
      toast.success(`Welcome to InkSpace, ${fullUser.name}!`);
      return fullUser;
    } catch {
      // Offline / standalone frontend fallback
      const fallbackUser = {
        id: `user-google-${Date.now()}`,
        name,
        email: emailTrimmed,
        role,
        bio: googleUser.bio || 'New reader on InkSpace.',
        avatarUrl,
        socialLinks: {},
        status: 'active',
        authProvider: 'google',
        googleId: googleUser.sub || googleUser.googleId,
        createdAt: new Date().toISOString(),
      };

      const currentStored = storageService.get(storageService.KEYS.USERS) || [];
      storageService.set(storageService.KEYS.USERS, [...currentStored, fallbackUser]);
      setUser(fallbackUser);
      storageService.set(storageService.KEYS.AUTH_USER, fallbackUser);
      toast.success(`Welcome to InkSpace, ${fallbackUser.name}!`);
      return fallbackUser;
    }
  };

  /**
   * Authenticates using a raw JWT ID token returned by Google Identity Services.
   */
  const loginWithGoogleCredential = async (credential, targetRole) => {
    const payload = decodeGoogleCredential(credential);
    if (!payload || !payload.email) {
      throw new Error('Unable to parse Google authentication token.');
    }
    return await loginWithGoogle({
      name: payload.name || payload.given_name || payload.email.split('@')[0],
      email: payload.email,
      avatarUrl: payload.picture,
      googleId: payload.sub,
      role: targetRole || 'reader',
    });
  };

  const logout = () => {
    apiClient.post('/auth/logout').catch(() => {});
    setUser(null);
    localStorage.removeItem(storageService.KEYS.AUTH_USER);
    if (window.google?.accounts?.id?.disableAutoSelect) {
      try {
        window.google.accounts.id.disableAutoSelect();
      } catch {
        // ignore
      }
    }
    toast.success('Successfully logged out.');
  };

  const switchDemoRole = async (targetRole) => {
    const users = await getUsersList();
    let demoUser;

    if (targetRole === 'admin') {
      demoUser = users.find((u) => u.role === 'admin') || users[0];
    } else if (targetRole === 'author') {
      demoUser = users.find((u) => u.role === 'author') || users[1];
    } else {
      demoUser = users.find((u) => u.role === 'reader') || users[4];
    }

    if (demoUser) {
      setUser(demoUser);
      storageService.set(storageService.KEYS.AUTH_USER, demoUser);
      toast.success(`Switched role to: ${demoUser.role.toUpperCase()} (${demoUser.name})`, {
        icon: '🎭',
        duration: 3000,
      });
    }
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    try {
      const updated = await userService.updateUser(user.id, updates);
      setUser(updated);
      storageService.set(storageService.KEYS.AUTH_USER, updated);
      toast.success('Profile updated successfully');
      return updated;
    } catch (e) {
      const message = e.response?.data?.message || e.message || 'Failed to update profile';
      toast.error(message);
      throw e;
    }
  };

  /**
   * Checks whether a user with the given email already exists.
   */
  const checkUserExists = async (email) => {
    if (!email) return null;
    const users = await getUsersList();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isAuthor: user?.role === 'author' || user?.role === 'admin',
    login,
    register,
    loginWithGoogle,
    loginWithGoogleCredential,
    checkUserExists,
    logout,
    switchDemoRole,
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
