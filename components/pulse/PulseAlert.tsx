// components/pulse/PulseAlert.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Heart, ShieldAlert, X } from 'lucide-react';
import { useRealtime } from '../../hooks/useRealtime';
import { DonationRequest } from '../../types';

export function PulseAlert() {
  const router = useRouter();
  const [activeAlert, setActiveAlert] = useState<DonationRequest | null>(null);
  const [visible, setVisible] = useState(false);

  // Listen to realtime requests insertion
  const { data: latestRequests } = useRealtime<DonationRequest>('donation_requests');

  useEffect(() => {
    if (latestRequests.length > 0) {
      const req = latestRequests[0];
      // Only fire pulse banner if it is a live critical request
      if (req.status === 'live' && req.urgency_level === 'critical') {
        setActiveAlert(req);
        setVisible(true);

        // Auto hide banner after 12 seconds
        const timer = setTimeout(() => {
          setVisible(false);
        }, 12000);
        return () => clearTimeout(timer);
      }
    }
  }, [latestRequests]);

  // Demo trigger helper: allows simulating an alert with a button on dashboard
  useEffect(() => {
    const handleTriggerAlert = (event: Event) => {
      const customEvent = event as CustomEvent;
      setActiveAlert(customEvent.detail);
      setVisible(true);
    };

    window.addEventListener('trigger_mock_pulse_alert', handleTriggerAlert);
    return () => window.removeEventListener('trigger_mock_pulse_alert', handleTriggerAlert);
  }, []);

  if (!visible || !activeAlert) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-slide-down">
      <div className="bg-zinc-950/95 backdrop-blur border-2 border-rose-500 rounded-2xl p-4 shadow-2xl shadow-rose-950/40 relative overflow-hidden">
        
        {/* Pulsing background glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-rose-950/30 via-transparent to-transparent animate-pulse"></div>

        <button
          onClick={() => setVisible(false)}
          className="absolute top-3 right-3 text-zinc-500 hover:text-zinc-300 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start space-x-3.5 relative z-10">
          <div className="p-3 bg-rose-600 rounded-xl animate-pulse text-white shrink-0 shadow-lg shadow-rose-600/30">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="space-y-1.5 flex-1 pr-4">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-rose-500/20 text-rose-400 font-bold uppercase px-1.5 py-0.5 rounded border border-rose-500/30 tracking-wider">
                Emergency Pulse
              </span>
              <span className="text-[10px] text-zinc-500">• 0.8 km away</span>
            </div>

            <h4 className="font-bold text-sm text-zinc-100">
              {activeAlert.blood_group} Blood Needed Urgently!
            </h4>
            
            <p className="text-xs text-zinc-400 leading-relaxed">
              Verified request for {activeAlert.units_needed} units at{' '}
              <span className="text-zinc-200 font-semibold">{activeAlert.hospital_name}</span>. Every second counts.
            </p>

            <div className="flex items-center space-x-2.5 pt-2">
              <button
                onClick={() => {
                  setVisible(false);
                  router.push(`/(donor)/pledge/${activeAlert.id}`);
                }}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition duration-200 shadow-md shadow-rose-950/20"
              >
                Pledge Now
              </button>
              <button
                onClick={() => setVisible(false)}
                className="text-zinc-500 hover:text-zinc-300 font-bold text-xs px-2.5 py-2"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Trigger simulated alert in browser
 */
export function triggerDemoPulseAlert(mockRequest: DonationRequest) {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('trigger_mock_pulse_alert', {
      detail: mockRequest
    });
    window.dispatchEvent(event);
  }
}
