import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export default function ProtectedRoute({ children, requiredRole = 'reader' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08090C]">
        <div className="w-8 h-8 border-2 border-[#A78BFA] border-t-transparent rounded-full animate-spin" />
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
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#08090C]">
        <div className="max-w-md w-full bg-[#11141B] rounded-3xl p-8 border border-[#272A35] shadow-dark-elevated text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-bold font-serif-title text-[#F5F5F7]">
            Role Permission Required
          </h2>

          <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">
            This protected section requires an{' '}
            <strong className="text-[#A78BFA] capitalize">{requiredRole}</strong> role. You are currently logged in with a{' '}
            <strong className="text-white capitalize">{user.role}</strong> role ({user.name}).
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#272A35] text-[#A1A1AA] hover:text-white text-xs font-semibold hover:bg-[#171B24] transition-colors"
            >
              Return to Home
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Sign In with Another Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
