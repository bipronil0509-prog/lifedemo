// components/map/MapFeed.tsx
'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const DynamicMapFeed = dynamic(
  () => import('./MapFeedInner'),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-[600px] border border-zinc-800 rounded-2xl bg-zinc-950/80">
        <Loader2 className="w-10 h-10 text-rose-500 animate-spin mb-3" />
        <p className="text-zinc-400 font-semibold text-sm">Loading Interactive Map Feed...</p>
        <p className="text-zinc-600 text-xs mt-1">Initializing geospatial coordinates</p>
      </div>
    )
  }
);

interface MapFeedProps {
  onPledgeCreated?: (pledge: any) => void;
}

export function MapFeed({ onPledgeCreated }: MapFeedProps) {
  return <DynamicMapFeed onPledgeCreated={onPledgeCreated} />;
}

export default MapFeed;
