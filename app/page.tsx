// app/page.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, HeartPulse, ShieldAlert, Sparkles, Map, PlusSquare, ArrowRight, Play } from 'lucide-react';
import { triggerDemoPulseAlert } from '../components/pulse/PulseAlert';

export default function OverviewPage() {
  
  const handleTriggerSimulatedAlert = () => {
    // Dispatch custom event to show emergency notification banner in browser
    triggerDemoPulseAlert({
      id: 'sim_req_101',
      requester_id: 'requester_dummy',
      blood_group: 'O-',
      urgency_level: 'critical',
      status: 'live',
      lat: 22.5802,
      lng: 88.4812,
      hospital_name: 'Tata Medical Center',
      gate1_passed: true,
      gate2_passed: true,
      gate3_passed: true,
      radius_km: 15,
      units_needed: 3,
      needed_by: new Date(Date.now() + 18000000).toISOString(),
      created_at: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-12 py-8 max-w-5xl mx-auto">
      
      {/* Hero Section */}
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute inset-0 bg-rose-900/5 filter blur-3xl rounded-full w-72 h-72 mx-auto -z-10"></div>
        
        <div className="inline-flex items-center space-x-2 bg-rose-950/40 border border-rose-900/60 rounded-full px-3 py-1 text-[11px] text-rose-400 font-bold uppercase tracking-wider font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          <span>HackSphere 2025 Submission</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-100 leading-tight max-w-2xl mx-auto">
          Every drop verified.<br />
          <span className="text-rose-500 bg-gradient-to-r from-rose-500 to-rose-400 bg-clip-text text-transparent">Every life protected.</span>
        </h1>

        <p className="text-zinc-400 text-sm max-w-lg mx-auto leading-relaxed">
          LifeLink is an AI-powered community emergency pulse network co-signed by mock Aadhaar registries and Claude Vision document verification.
        </p>

        {/* Demo Fast Triggers */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={handleTriggerSimulatedAlert}
            className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-5 py-3 rounded-xl transition duration-200 flex items-center space-x-2 shadow-lg shadow-rose-950/20"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Trigger Demo Pulse Alert</span>
          </button>

          <Link
            href="/login"
            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs px-5 py-3 rounded-xl transition flex items-center space-x-2"
          >
            <span>Launch Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Three Pillars Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        
        {/* Pillar 1 */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-rose-950/40 border border-rose-900/50 flex items-center justify-center text-rose-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-zinc-100 text-sm">Verified Requests Only</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Requests must authenticate via mock Aadhaar OTP and upload medical documentation analyzed by Claude Vision OCR stamps.
          </p>
        </div>

        {/* Pillar 2 */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950/40 border border-amber-900/50 flex items-center justify-center text-amber-400">
            <HeartPulse className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-zinc-100 text-sm">Emergency Pulse</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            The moment verification succeeds, the PostGIS engine queries nearby active matching donors in a smart radius (5-15km) and fires parallel push messages.
          </p>
        </div>

        {/* Pillar 3 */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-950/40 border border-blue-900/50 flex items-center justify-center text-blue-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-zinc-100 text-sm">AI Trafficking Shield</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Every creation event gets evaluated by a Claude behavioral risk scoring model, isolating coordinate farming anomalies to moderator queues.
          </p>
        </div>

      </div>

      {/* Tech Stack integrations details */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-zinc-200 text-sm">System Integration Status</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl text-center">
            <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Supabase DB</span>
            <span className="text-xs text-emerald-400 font-bold font-mono">PostGIS ENABLED</span>
          </div>

          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl text-center">
            <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Claude API</span>
            <span className="text-xs text-emerald-400 font-bold font-mono">Sonnet 3.5 ACTIVE</span>
          </div>

          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl text-center">
            <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Cloudinary CDN</span>
            <span className="text-xs text-emerald-400 font-bold font-mono">Media Sync ON</span>
          </div>

          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl text-center">
            <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Firebase Push</span>
            <span className="text-xs text-amber-500 font-bold font-mono">SIMULATION</span>
          </div>
        </div>
      </div>
    </div>
  );
}
