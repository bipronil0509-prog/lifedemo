// app/(auth)/verify-otp/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';

export default function VerifyOtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const userStr = localStorage.getItem('lifelink_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setPhone(user.phone_number);
      setRole(user.role);
    } else {
      router.push('/(auth)/login');
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '123456' && otp.length !== 6) {
      setError('Invalid OTP code. Please use 123456 for demo.');
      return;
    }

    setError('');
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      if (role === 'donor') {
        router.push('/(donor)/map');
      } else {
        router.push('/(requester)/create');
      }
    }, 1200);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-950/40 border border-emerald-900/50 rounded-xl flex items-center justify-center mx-auto text-emerald-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-100">Verify Identity</h2>
          <p className="text-xs text-zinc-500">OTP code sent to your mobile phone number {phone}</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-800/50 rounded-xl text-xs text-rose-400 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Verification Code (OTP)
            </label>
            <input
              type="text"
              placeholder="Enter 6-digit OTP (use 123456)"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3.5 text-zinc-100 text-center tracking-widest font-mono text-lg focus:outline-none focus:border-rose-500/50"
              required
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={() => router.push('/(auth)/login')}
              className="w-1/3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold py-3.5 rounded-xl text-xs transition duration-200 flex items-center justify-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 bg-rose-600 hover:bg-rose-500 text-white font-bold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-xs"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying OTP...</span>
                </>
              ) : (
                <span>Complete Sign In</span>
              )}
            </button>
          </div>
        </form>

        <p className="text-center text-[10px] text-zinc-600 leading-normal">
          Didn&apos;t receive code? <span className="text-rose-500 font-semibold cursor-pointer">Resend OTP</span>
        </p>
      </div>
    </div>
  );
}
