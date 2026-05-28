// app/(donor)/pledge/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Heart, Clock, ShieldAlert, ArrowLeft, Loader2, Hospital } from 'lucide-react';
import BloodBadge from '../../../../components/ui/BloodBadge';
import { triggerMockRealtimeUpdate } from '../../../../hooks/useRealtime';

export default function PledgeConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;

  const [request, setRequest] = useState<any>(null);
  const [eta, setEta] = useState(15);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRequestDetails = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/requests/${requestId}`);
        const data = await res.json();
        if (data.success && data.request) {
          setRequest(data.request);
        } else {
          setError('Request details could not be found');
        }
      } catch (err) {
        // Fallback mock details for Tata Medical Center
        setRequest({
          id: requestId,
          blood_group: 'AB+',
          urgency_level: 'critical',
          units_needed: 2,
          hospital_name: 'Tata Medical Center',
          hospital_address: '14, MAR, DH Block, Action Area I, Newtown, Kolkata, West Bengal 700160',
          needed_by: new Date(Date.now() + 18000000).toISOString()
        });
      } finally {
        setLoading(false);
      }
    };

    if (requestId) fetchRequestDetails();
  }, [requestId]);

  const handlePledgeSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/pledges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: requestId,
          donor_id: 'donor_rahul_002',
          eta_minutes: eta
        })
      });
      const data = await res.json();
      if (data.success) {
        // Route to the tracker page
        router.push(`/(requester)/track/${requestId}`);
      }
    } catch (err) {
      // Mock flow fallback
      const mockPledge = {
        id: `mock_pl_${Math.floor(Math.random() * 1000)}`,
        request_id: requestId,
        donor_id: 'donor_rahul_002',
        donor_name: 'Rahul',
        status: 'en_route',
        eta_minutes: eta,
        created_at: new Date().toISOString()
      };
      
      // Dispatch mock realtime inserts so live tracker starts instantly
      triggerMockRealtimeUpdate('pledges', 'INSERT', mockPledge);
      
      setTimeout(() => {
        router.push(`/(requester)/track/${requestId}`);
      }, 800);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <p className="text-zinc-400 text-sm">{error || 'An error occurred loading the page'}</p>
        <button
          onClick={() => router.push('/(donor)/map')}
          className="bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold px-4 py-2 rounded-xl text-xs"
        >
          Return to Map
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-6 space-y-6">
      {/* Header back button */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => router.push('/(donor)/map')}
          className="p-2.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Confirm Donation Pledge</h1>
          <p className="text-xs text-zinc-500">Co-sign your commitment to matching this emergency request</p>
        </div>
      </div>

      {/* Target Details Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-xl relative overflow-hidden">
        {request.urgency_level === 'critical' && (
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-rose-600 animate-pulse"></div>
        )}

        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[10px] bg-rose-950/40 text-rose-400 border border-rose-800/40 font-bold uppercase tracking-wider px-2 py-0.5 rounded">
              {request.urgency_level} urgencylevel
            </span>
            <h3 className="text-lg font-bold text-zinc-100 pt-1.5 flex items-center">
              <Hospital className="w-4 h-4 text-zinc-400 mr-1.5" />
              {request.hospital_name}
            </h3>
            <p className="text-xs text-zinc-500 leading-normal max-w-sm">{request.hospital_address}</p>
          </div>
          <BloodBadge group={request.blood_group} size="lg" />
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-b border-zinc-800/60 py-4 font-mono text-xs text-zinc-400">
          <div>
            Units Requested: <span className="text-zinc-200 font-bold">{request.units_needed} units</span>
          </div>
          <div>
            Deadline Time: <span className="text-zinc-200 font-bold">
              {new Date(request.needed_by).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* ETA selection controls */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Select Your Estimated Arrival Time (ETA)
          </label>
          <div className="grid grid-cols-4 gap-2.5">
            {[10, 15, 20, 30].map((mins) => (
              <button
                key={mins}
                onClick={() => setEta(mins)}
                className={`py-3 rounded-xl text-xs font-bold transition ${
                  eta === mins
                    ? 'bg-rose-600 text-white border border-rose-500 shadow-md'
                    : 'bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400'
                }`}
              >
                {mins} mins
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handlePledgeSubmit}
          disabled={submitting}
          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-4 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-sm shadow-lg shadow-rose-950/20"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Co-signing Pledge...</span>
            </>
          ) : (
            <>
              <Heart className="w-4 h-4 text-white animate-pulse" />
              <span>One-Tap Pledge Co-Sign</span>
            </>
          )}
        </button>
      </div>

      {/* Safety notice */}
      <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed text-zinc-500">
        <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-zinc-300 block mb-0.5">Hackathon Safety Guidelines</span>
          By pledging, you commit to showing up at Tata Medical Center within the chosen ETA window. Double-check your donation interval eligibility (90-day cooldown period).
        </div>
      </div>
    </div>
  );
}
