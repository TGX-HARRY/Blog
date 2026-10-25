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

  const login = (email, password) => {
    const users = userService.getAllUsers();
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

  const register = ({ name, email, password, role = 'reader' }) => {
    try {
      const newUser = userService.createUser({
        name,
        email,
        role,
      });
      setUser(newUser);
      storageService.set(storageService.KEYS.AUTH_USER, newUser);
      toast.success(`Account created! Welcome to InkSpace, ${newUser.name}.`);
      return newUser;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(storageService.KEYS.AUTH_USER);
    toast.success('Successfully logged out.');
  };

  const switchDemoRole = (targetRole) => {
    const users = userService.getAllUsers();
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

  const updateProfile = (updates) => {
    if (!user) return;
    try {
      const updated = userService.updateUser(user.id, updates);
      setUser(updated);
      toast.success('Profile updated successfully');
      return updated;
    } catch (e) {
      toast.error(e.message || 'Failed to update profile');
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
