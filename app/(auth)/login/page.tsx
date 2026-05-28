// app/(auth)/login/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Phone, ArrowRight, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'donor' | 'requester'>('donor');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);

    // Save to local storage for mock session purposes
    const mockUser = {
      id: role === 'donor' ? 'donor_rahul_002' : 'req_siddharth_001',
      phone_number: phone,
      full_name: role === 'donor' ? 'Rahul' : 'Siddharth Sen',
      role: role
    };

    setTimeout(() => {
      localStorage.setItem('lifelink_user', JSON.stringify(mockUser));
      document.cookie = `lifelink_mock_user=${JSON.stringify(mockUser)}; path=/`;
      router.push('/(auth)/verify-otp');
    }, 1000);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-rose-950/40 border border-rose-900/50 rounded-xl flex items-center justify-center mx-auto text-rose-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-100">Sign in to LifeLink</h2>
          <p className="text-xs text-zinc-500">Enter your Aadhaar-linked phone number to begin</p>
        </div>

        {/* Role Toggle Selector */}
        <div className="grid grid-cols-2 gap-3 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
          <button
            onClick={() => setRole('donor')}
            className={`py-2.5 rounded-lg text-xs font-bold transition duration-200 ${
              role === 'donor'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Become Donor
          </button>
          <button
            onClick={() => setRole('requester')}
            className={`py-2.5 rounded-lg text-xs font-bold transition duration-200 ${
              role === 'requester'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Request Blood
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-4 h-4 text-zinc-600" />
              <input
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3.5 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-sm disabled:bg-zinc-800"
          >
            {loading ? (
              <span>Connecting Secure Tunnel...</span>
            ) : (
              <>
                <span>Get OTP Code</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-[10px] text-zinc-600 leading-normal">
          By clicking above, you authorize a mock Aadhaar registry verification handshake. Your data remains sandboxed.
        </div>
      </div>
    </div>
  );
}
