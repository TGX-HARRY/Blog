import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  useDocumentTitle('Choose a New Password — InkSpace');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = searchParams.get('token');
    if (!token) {
      toast.error('The password reset link is missing its token.');
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 72) {
      toast.error('Password must be between 6 and 72 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/reset-password', { token, newPassword, confirmPassword });
      toast.success('Password reset. Please sign in with your new password.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to reset your password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-16">
      <div className="rounded-3xl border border-[#272A35] bg-[#11141B] p-8">
        <h1 className="text-2xl font-bold text-white mb-2">Choose a new password</h1>
        <p className="text-sm text-[#A1A1AA] mb-6">Enter and confirm your new password.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-[#A1A1AA]">
            New password
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[#272A35] bg-[#0D0F14] p-3 text-white"
              required
            />
          </label>
          <label className="block text-sm text-[#A1A1AA]">
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[#272A35] bg-[#0D0F14] p-3 text-white"
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#8B5CF6] px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </form>
        <Link to="/login" className="mt-4 inline-block text-sm text-[#A78BFA]">Return to sign in</Link>
      </div>
    </div>
  );
}
