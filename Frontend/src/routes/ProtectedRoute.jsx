import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, UserCheck, ShieldCheck, ArrowRight } from 'lucide-react';

export default function ProtectedRoute({ children, requiredRole = 'reader' }) {
  const { user, loading, switchDemoRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50 dark:bg-ink-950">
        <div className="w-8 h-8 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const roleHierarchy = {
    reader: 1,
    author: 2,
    admin: 3,
  };

  const userLevel = roleHierarchy[user.role] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 1;

  if (userLevel < requiredLevel) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-ink-50 dark:bg-ink-950">
        <div className="max-w-md w-full bg-white dark:bg-ink-900 rounded-3xl p-8 border border-ink-200 dark:border-ink-800 shadow-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-bold font-serif-title text-ink-900 dark:text-white">
            Role Permission Required
          </h2>

          <p className="mt-3 text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
            This protected section requires an{' '}
            <strong className="text-brand-600 capitalize">{requiredRole}</strong> role. You are currently logged in with a{' '}
            <strong className="capitalize">{user.role}</strong> role ({user.name}).
          </p>

          <div className="mt-6 p-4 rounded-2xl bg-ink-50 dark:bg-ink-800/60 border border-ink-100 dark:border-ink-700/60 text-left">
            <p className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
              Instant 1-Click Demo Access:
            </p>
            <button
              onClick={() => switchDemoRole(requiredRole)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition-colors"
            >
              <span className="flex items-center gap-2">
                {requiredRole === 'admin' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
                <span>Switch to Demo {requiredRole.toUpperCase()}</span>
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4">
            <Navigate to="/" replace />
          </div>
        </div>
      </div>
    );
  }

  return children;
}
