import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail } from '../../utils/validation';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset Password — InkSpace Dark Edition');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !isValidEmail(email)) {
      toast.error('Please provide a valid email address');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      setLoading(false);
      setSent(true);
      toast.success('If that account exists, recovery instructions have been sent.');
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || 'Unable to request password recovery.');
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 sm:py-20">
      <div className="bg-[#11141B] rounded-3xl p-8 sm:p-10 border border-[#272A35] shadow-dark-elevated">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#67E8F9] p-[1px] shadow-glow-purple">
              <div className="w-full h-full bg-[#0D0F14] rounded-[11px] flex items-center justify-center">
                <span className="font-serif font-black text-lg italic text-white leading-none">
                  I
                </span>
              </div>
            </div>
          </Link>
          <h1 className="text-2xl font-bold font-serif-title text-[#F5F5F7]">
            Reset Password
          </h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Enter your account email to receive a recovery link.
          </p>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 text-[#34D399] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#F5F5F7]">
              Recovery Link Dispatched
            </h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              We dispatched a recovery link to <strong>{email}</strong>. Please check your inbox for instructions to reset your password.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-glow-purple mt-2"
            >
              <span>Back to Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@inkspace.dev"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-glow-purple transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Sending link...' : 'Send Recovery Link'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#71717A] hover:text-[#A78BFA] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
