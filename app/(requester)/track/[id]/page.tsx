// app/(requester)/track/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LiveTracker } from '@/components/tracker/LiveTracker';
import { Eye, ArrowLeft, Activity } from 'lucide-react';

export default function TrackRequestPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('lifelink_user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      router.push('/(auth)/login');
    }
  }, [router]);

  if (!user || !requestId) return null;

  return (
    <div className="space-y-6 py-6">
      {/* Top action header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => router.push('/(requester)/create')}
            className="p-2.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-200 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
              <Activity className="w-5 h-5 text-rose-500 mr-2 animate-pulse" />
              Emergency Pulse Tracker
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">Tracking code: {requestId}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl self-start">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-xs text-zinc-300 font-semibold uppercase tracking-wider">Geospatial Sync: ON</span>
        </div>
      </div>

      <LiveTracker requestId={requestId} />
    </div>
  );
}
