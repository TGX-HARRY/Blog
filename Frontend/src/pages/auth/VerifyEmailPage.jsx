import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import apiClient from '../../services/apiClient';

export default function VerifyEmailPage() {
  useDocumentTitle('Verify Email — InkSpace');
  const [searchParams] = useSearchParams();
  const [state, setState] = useState({ loading: true, message: '' });
  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    const token = searchParams.get('token');
    if (!token) {
      setState({ loading: false, message: 'The verification link is missing its token.' });
      return;
    }

    apiClient
      .post('/auth/verify-email', { token })
      .then(() => setState({ loading: false, message: 'Your email is verified. You can now sign in.' }))
      .catch((error) =>
        setState({
          loading: false,
          message: error.response?.data?.message || 'Email verification failed. Request a new link and try again.',
        })
      );
  }, [searchParams]);

  return (
    <div className="max-w-md mx-auto py-16 text-center">
      <h1 className="text-2xl font-bold text-white mb-3">Email verification</h1>
      <p className="text-sm text-[#A1A1AA] mb-6">
        {state.loading ? 'Verifying your email address…' : state.message}
      </p>
      {!state.loading && (
        <Link to="/login" className="inline-flex rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white">
          Continue to sign in
        </Link>
      )}
    </div>
  );
}
