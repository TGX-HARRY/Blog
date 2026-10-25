import React, { useState } from 'react';
import { isValidEmail } from '../../utils/validation';
import { Mail, CheckCircle2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !isValidEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setSubscribed(true);
    toast.success('Thank you for subscribing to the InkSpace Dispatch!');
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#11141B] text-[#F5F5F7] p-8 md:p-14 border border-[#272A35] shadow-dark-elevated my-16">
      {/* Background ambient radial glow */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-[#A78BFA]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-[#67E8F9]/8 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171B24] border border-[#272A35] text-[#A78BFA] text-[11px] font-mono font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#67E8F9]" />
          <span>The InkSpace Editorial Dispatch</span>
        </div>

        <h3 className="text-2xl md:text-4xl font-serif-title font-bold text-[#F5F5F7] tracking-tight">
          Thoughtful engineering essays, delivered fortnightly.
        </h3>

        <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] max-w-lg mx-auto leading-relaxed">
          Zero algorithmic noise. Just deep dives into high-throughput systems, autonomous AI agents, and contemporary design engineering.
        </p>

        {subscribed ? (
          <div className="mt-8 flex items-center justify-center gap-2.5 text-[#34D399] font-semibold text-xs sm:text-sm bg-[#064E3B]/20 border border-[#065F46]/40 py-3.5 px-6 rounded-2xl">
            <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
            <span>You're on the list! Watch your inbox for the upcoming edition.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@domain.com"
              className="flex-1 px-4 py-3 rounded-2xl bg-[#0D0F14] border border-[#272A35] text-[#F5F5F7] placeholder-[#71717A] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs sm:text-sm transition-all shadow-glow-purple shrink-0"
            >
              Subscribe Free
            </button>
          </form>
        )}

        <p className="mt-4 text-[11px] text-[#71717A] font-mono">
          Join over 14,000 engineers and creators. Unsubscribe anytime with 1 click.
        </p>
      </div>
    </div>
  );
}
