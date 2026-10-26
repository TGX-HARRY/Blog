import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { userService } from '../services/userService';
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

  const login = async (email, _password) => {
    const users = await userService.getAllUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!found) {
      throw new Error('No account found with this email. You can register or use 1-click demo login below.');
    }

    if (found.status === 'inactive') {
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
      const message = err.response?.data?.message || err.message;
      toast.error(message);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(storageService.KEYS.AUTH_USER);
    toast.success('Successfully logged out.');
  };

  const switchDemoRole = async (targetRole) => {
    const users = await userService.getAllUsers();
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

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isAuthor: user?.role === 'author' || user?.role === 'admin',
    login,
    register,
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
