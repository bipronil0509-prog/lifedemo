// components/gates/GateWizard.tsx
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeartHandshake, Loader2, ArrowRight } from 'lucide-react';
import GateIndicator from '../ui/GateIndicator';
import OtpStep from './OtpStep';
import DocUploadStep from './DocUploadStep';
import AiScanStep from './AiScanStep';
import { BloodGroup, UrgencyLevel } from '../../types';
import { triggerMockRealtimeUpdate } from '../../hooks/useRealtime';

export function GateWizard() {
  const router = useRouter();
  
  // Phase state: 'form' | 'gate1' | 'gate2' | 'gate3' | 'completed'
  const [phase, setPhase] = useState<'form' | 'gate1' | 'gate2' | 'gate3' | 'completed'>('form');
  
  // Form input details
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('B+');
  const [urgency, setUrgency] = useState<UrgencyLevel>('urgent');
  const [units, setUnits] = useState(2);
  const [hospitalName, setHospitalName] = useState('Tata Medical Center');
  const [lat, setLat] = useState(22.5802);
  const [lng, setLng] = useState(88.4812);
  const [neededBy, setNeededBy] = useState('');

  // Gate flags state
  const [gate1, setGate1] = useState(false);
  const [gate2, setGate2] = useState(false);
  const [gate3, setGate3] = useState(false);
  const [phone, setPhone] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [createdRequestId, setCreatedRequestId] = useState('');
  const [loading, setLoading] = useState(false);

  // Form submission: starts the gate check workflow
  const handleStartVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setPhase('gate1');
  };

  // Callback when Gate 1 (Aadhaar) succeeds
  const handleGate1Success = (verifiedPhone: string, verifiedAadhaar: string) => {
    setPhone(verifiedPhone);
    setAadhaar(verifiedAadhaar);
    setGate1(true);
    setPhase('gate2');
  };

  // Callback when Gate 2 (Doc check) succeeds
  const handleGate2Success = (uploadedDocUrl: string) => {
    setDocUrl(uploadedDocUrl);
    setGate2(true);
    setPhase('gate3');
  };

  // Callback when Gate 3 (AI threat check) completes
  const handleGate3Success = async (score: number, decision: 'pass' | 'review' | 'reject') => {
    setGate3(decision === 'pass');
    setLoading(true);

    const requestPayload = {
      blood_group: bloodGroup,
      urgency_level: urgency,
      units_needed: units,
      hospital_name: hospitalName,
      lat,
      lng,
      needed_by: neededBy || new Date(Date.now() + 86400000).toISOString(), // defaults to 24h
      gate1_passed: true,
      gate2_passed: true,
      gate3_passed: decision === 'pass',
      status: decision === 'pass' ? 'live' : 'pending',
      doc_url: docUrl
    };

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload)
      });
      const data = await res.json();
      
      if (data.success && data.request) {
        setCreatedRequestId(data.request.id);
        
        // Trigger local simulated realtime event so the active map feed updates instantly
        triggerMockRealtimeUpdate('donation_requests', 'INSERT', data.request);
      }
    } catch (err) {
      console.warn("Offline fallback creating request record");
      const mockId = `mock_req_${Math.floor(Math.random() * 10000)}`;
      setCreatedRequestId(mockId);
      
      triggerMockRealtimeUpdate('donation_requests', 'INSERT', {
        id: mockId,
        requester_id: 'mock_requester',
        blood_group: bloodGroup,
        urgency_level: urgency,
        status: decision === 'pass' ? 'live' : 'pending',
        lat,
        lng,
        hospital_name: hospitalName,
        doc_url: docUrl,
        gate1_passed: true,
        gate2_passed: true,
        gate3_passed: decision === 'pass',
        radius_km: urgency === 'critical' ? 15 : (urgency === 'urgent' ? 8 : 5),
        units_needed: units,
        needed_by: requestPayload.needed_by,
        created_at: new Date().toISOString()
      });
    } finally {
      setLoading(false);
      setPhase('completed');
    }
  };

  const currentGateStep = () => {
    if (phase === 'gate1') return 1;
    if (phase === 'gate2') return 2;
    if (phase === 'gate3') return 3;
    return 0;
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto py-4">
      {phase !== 'form' && phase !== 'completed' && (
        <GateIndicator
          gate1={gate1}
          gate2={gate2}
          gate3={gate3}
          currentStep={currentGateStep()}
        />
      )}

      {phase === 'form' && (
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-rose-950/40 rounded-2xl border border-rose-900/50">
              <HeartHandshake className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-100">Create Verified Blood Request</h2>
              <p className="text-sm text-zinc-500">Every request passes the 3-gate safety verification before going live</p>
            </div>
          </div>

          <form onSubmit={handleStartVerification} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Blood Group Required
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Urgency Level
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                >
                  <option value="critical">Critical (&lt; 6 Hours - 15km Pulse)</option>
                  <option value="urgent">Urgent (&lt; 24 Hours - 8km Pulse)</option>
                  <option value="planned">Planned (&lt; 72 Hours - 5km Pulse)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Units Needed
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={units}
                  onChange={(e) => setUnits(parseInt(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Needed By Date/Time
                </label>
                <input
                  type="datetime-local"
                  value={neededBy}
                  onChange={(e) => setNeededBy(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                  required
                />
              </div>
            </div>

            <div className="border-t border-zinc-800/60 pt-5">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Target Hospital Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Hospital Name
                  </label>
                  <select
                    value={hospitalName}
                    onChange={(e) => {
                      setHospitalName(e.target.value);
                      if (e.target.value === 'Tata Medical Center') {
                        setLat(22.5802);
                        setLng(88.4812);
                      } else {
                        // Simulating alternative hospital in New Town
                        setLat(22.5732);
                        setLng(88.4795);
                      }
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-rose-500/50"
                  >
                    <option value="Tata Medical Center">Tata Medical Center (Kolkata)</option>
                    <option value="AMRI Hospitals Salt Lake">AMRI Hospital Salt Lake (Salt Lake)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Coordinates (Demo)
                  </label>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-3 text-zinc-500 text-[11px] font-mono leading-relaxed">
                    Lat: {lat.toFixed(4)}<br />
                    Lng: {lng.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-sm shadow-lg shadow-rose-950/20"
            >
              <span>Begin Safety Verification Steps</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {phase === 'gate1' && <OtpStep onSuccess={handleGate1Success} />}

      {phase === 'gate2' && (
        <DocUploadStep bloodGroup={bloodGroup} onSuccess={handleGate2Success} />
      )}

      {phase === 'gate3' && (
        <AiScanStep
          requestDetails={{
            bloodGroup,
            units,
            urgency,
            hospitalName,
            lat,
            lng
          }}
          onSuccess={handleGate3Success}
        />
      )}

      {phase === 'completed' && (
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl text-center space-y-6 max-w-md mx-auto">
          {loading ? (
            <div className="space-y-4 py-8">
              <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto" />
              <p className="text-zinc-200 font-semibold text-sm">Saving to Database & Dispatching Pulse...</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-3xl font-bold animate-pulse">
                ✓
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-zinc-100">Verification Complete!</h2>
                <p className="text-xs text-zinc-500">
                  Your request cleared Aadhaar, Document, and Claude Trafficking checks.
                </p>
              </div>

              {gate3 ? (
                <div className="bg-emerald-950/20 border border-emerald-900/50 p-4 rounded-xl text-xs text-emerald-400 text-left space-y-1.5 leading-relaxed font-medium">
                  <p className="font-bold">⚡ Emergency Pulse Dispatched:</p>
                  <p>• SMART Radius configured: {urgency === 'critical' ? '15 km' : (urgency === 'urgent' ? '8 km' : '5 km')}</p>
                  <p>• Broadcasted live on the Leaflet donor feed</p>
                  <p>• Parallel push alerts triggered to matching local donors</p>
                </div>
              ) : (
                <div className="bg-amber-950/20 border border-amber-900/50 p-4 rounded-xl text-xs text-amber-400 text-left space-y-1.5 leading-relaxed font-medium">
                  <p className="font-bold">⚠️ Flagged by AI Screening:</p>
                  <p>• Added to the Administrator Moderator Queue</p>
                  <p>• Emergency Pulse paused pending human co-signature</p>
                  <p>• Expected review duration: &lt; 5 minutes</p>
                </div>
              )}

              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => setPhase('form')}
                  className="w-1/2 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold py-3 rounded-xl text-xs transition duration-200"
                >
                  Create Another
                </button>
                <button
                  onClick={() => {
                    if (gate3) {
                      router.push(`(requester)/track/${createdRequestId}`);
                    } else {
                      router.push('/(admin)/mod-queue');
                    }
                  }}
                  className="w-1/2 bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl text-xs transition duration-200"
                >
                  {gate3 ? 'Track Request Live' : 'Open Moderator Queue'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export default GateWizard;
