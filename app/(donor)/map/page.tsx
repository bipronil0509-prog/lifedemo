// app/(donor)/map/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapFeed } from '../../../components/map/MapFeed';
import { Map, Bell, Award } from 'lucide-react';

export default function DonorMapPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('lifelink_user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      router.push('/(auth)/login');
    }
  }, [router]);

  if (!user) return null;

  return (
    <div className="space-y-6 py-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
            <Map className="w-6 h-6 text-rose-500 mr-2" />
            Donor Dashboard
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Review critical radius alerts and pledge blood matches nearby</p>
        </div>

        <div className="flex items-center space-x-4">
          {/* Stats Badge */}
          <div className="bg-zinc-900 border border-zinc-800 px-3.5 py-2 rounded-xl flex items-center space-x-2">
            <Award className="w-4 h-4 text-rose-400" />
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">My Rank</span>
              <span className="text-xs text-zinc-200 font-bold">Lightning Donor</span>
            </div>
          </div>

          {/* User profile */}
          <div className="flex items-center space-x-3 bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-emerald-950/40 border border-emerald-900/50 flex items-center justify-center text-emerald-400 font-bold text-xs">
              D
            </div>
            <div>
              <span className="text-xs font-semibold text-zinc-200 block">{user.full_name}</span>
              <span className="text-[9px] font-mono text-zinc-500">Blood: O- (Universal)</span>
            </div>
          </div>
        </div>
      </div>

      <MapFeed />
    </div>
  );
}
