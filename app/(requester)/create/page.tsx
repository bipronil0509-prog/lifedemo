// app/(requester)/create/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GateWizard } from '@/components/gates/GateWizard';
import { LayoutGrid, FilePlus2, User } from 'lucide-react';

export default function CreateRequestPage() {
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
      {/* Top dashboard menu info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
            <FilePlus2 className="w-6 h-6 text-rose-500 mr-2" />
            Requester Portal
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Create verified blood matches and track donors in real-time</p>
        </div>

        <div className="flex items-center space-x-3 bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl self-start">
          <div className="w-8 h-8 rounded-lg bg-rose-950/40 border border-rose-900/50 flex items-center justify-center text-rose-400 font-bold text-xs">
            R
          </div>
          <div>
            <span className="text-xs font-semibold text-zinc-200 block">{user.full_name}</span>
            <span className="text-[9px] font-mono text-zinc-500">{user.phone_number}</span>
          </div>
        </div>
      </div>

      <GateWizard />
    </div>
  );
}
