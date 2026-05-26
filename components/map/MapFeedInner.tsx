// components/map/MapFeedInner.tsx
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ShieldCheck, Heart, AlertCircle, Eye, Info, User } from 'lucide-react';
import { DonationRequest, Donor } from '../../types';
import BloodBadge from '../ui/BloodBadge';
import { useRealtime, triggerMockRealtimeUpdate } from '../../hooks/useRealtime';

// CSS for leaflet must be loaded in the browser
import 'leaflet/dist/leaflet.css';

interface MapFeedInnerProps {
  onPledgeCreated?: (pledge: any) => void;
}

// Custom Leaflet DivIcon creator for colored, glowing map markers
const createGlowingIcon = (colorClass: string, glowColor: string) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div class="relative w-8 h-8 flex items-center justify-center">
        <div class="absolute w-8 h-8 rounded-full ${colorClass} opacity-20 animate-ping"></div>
        <div class="w-4 h-4 rounded-full ${colorClass} border-2 border-zinc-950 shadow-${glowColor}"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

const icons = {
  critical: createGlowingIcon('bg-rose-500', 'rose-500'),
  urgent: createGlowingIcon('bg-amber-500', 'amber-500'),
  planned: createGlowingIcon('bg-blue-500', 'blue-500'),
  donor: createGlowingIcon('bg-emerald-500', 'emerald-500')
};

// Map helper component to fly to location on select
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 14);
  }, [center, map]);
  return null;
}

export default function MapFeedInner({ onPledgeCreated }: MapFeedInnerProps) {
  // Center: Tata Medical Center, Kolkata
  const mapCenter: [number, number] = [22.5802, 88.4812];
  
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [activeRequest, setActiveRequest] = useState<DonationRequest | null>(null);
  const [filterBlood, setFilterBlood] = useState<string>('ALL');
  const [filterUrgency, setFilterUrgency] = useState<string>('ALL');
  const [userRole, setUserRole] = useState<'donor' | 'requester'>('donor');

  // Realtime hook for incoming requests
  const { data: realtimeRequests } = useRealtime<DonationRequest>('donation_requests');

  // Fetch initial mock/real requests and mock donors
  const mockDonors: Donor[] = [
    {
      id: 'donor_bipradip_001',
      full_name: 'Bipradip (Universal Donor)',
      blood_group: 'O-',
      is_donor_active: true,
      total_donations: 5,
      badges: ['lightning_donor', 'first_responder']
    },
    {
      id: 'donor_rahul_002',
      full_name: 'Rahul (Exact Match)',
      blood_group: 'AB+',
      is_donor_active: true,
      total_donations: 2,
      badges: ['first_responder']
    }
  ];

  const [localDonors, setLocalDonors] = useState<Donor[]>(mockDonors);
  const [localPledges, setLocalPledges] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Load default mock data
    const loadMockData = async () => {
      try {
        const res = await fetch('/api/requests');
        const data = await res.json();
        if (data.success && data.requests) {
          setRequests(data.requests);
        }
      } catch (err) {
        // Fallback mock requests
        setRequests([
          {
            id: 'req_val_1001',
            requester_id: 'req_siddharth_001',
            blood_group: 'AB+',
            urgency_level: 'critical',
            status: 'live',
            lat: 22.5802,
            lng: 88.4812,
            hospital_name: 'Tata Medical Center',
            gate1_passed: true,
            gate2_passed: true,
            gate3_passed: true,
            radius_km: 15,
            units_needed: 2,
            needed_by: new Date(Date.now() + 18000000).toISOString(),
            created_at: new Date().toISOString()
          },
          {
            id: 'req_val_1002',
            requester_id: 'req_unknown_002',
            blood_group: 'O-',
            urgency_level: 'urgent',
            status: 'live',
            lat: 22.5732,
            lng: 88.4795,
            hospital_name: 'AMRI Hospital Salt Lake',
            gate1_passed: true,
            gate2_passed: true,
            gate3_passed: true,
            radius_km: 8,
            units_needed: 1,
            needed_by: new Date(Date.now() + 86400000).toISOString(),
            created_at: new Date().toISOString()
          }
        ]);
      }
    };
    loadMockData();
  }, []);

  // Update request list when a realtime request is received
  useEffect(() => {
    if (realtimeRequests.length > 0) {
      setRequests((prev) => {
        const ids = new Set(prev.map(r => r.id));
        const filteredNew = realtimeRequests.filter(r => !ids.has(r.id));
        return [...filteredNew, ...prev];
      });
    }
  }, [realtimeRequests]);

  const handlePledge = async (requestId: string, donorId: string) => {
    try {
      const res = await fetch('/api/pledges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId, donor_id: donorId, eta_minutes: 15 })
      });
      const data = await res.json();
      if (data.success) {
        setLocalPledges(prev => ({ ...prev, [requestId]: true }));
        if (onPledgeCreated) onPledgeCreated(data.pledge);
      }
    } catch (err) {
      // Mock Pledge
      setLocalPledges(prev => ({ ...prev, [requestId]: true }));
      const mockPledge = {
        id: `mock_pledge_${Math.floor(Math.random() * 1000)}`,
        request_id: requestId,
        donor_id: donorId,
        status: 'pledged',
        eta_minutes: 15,
        created_at: new Date().toISOString()
      };
      // Trigger realtime pledge insert
      triggerMockRealtimeUpdate('pledges', 'INSERT', mockPledge);
      if (onPledgeCreated) onPledgeCreated(mockPledge);
    }
  };

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const matchesBlood = filterBlood === 'ALL' || r.blood_group === filterBlood;
    const matchesUrgency = filterUrgency === 'ALL' || r.urgency_level === filterUrgency;
    const isLive = r.status === 'live';
    return matchesBlood && matchesUrgency && isLive;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Sidebar - Controls & List */}
      <div className="lg:col-span-1 bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-zinc-100 text-base mb-1">Emergency Pulse Feed</h3>
            <p className="text-xs text-zinc-500">Live verified requests matching nearby donors</p>
          </div>

          {/* Filters */}
          <div className="space-y-2.5">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Filter Blood Group
              </label>
              <select
                value={filterBlood}
                onChange={(e) => setFilterBlood(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-zinc-300 text-xs focus:outline-none focus:border-rose-500/50"
              >
                <option value="ALL">All Blood Groups</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Filter Urgency
              </label>
              <select
                value={filterUrgency}
                onChange={(e) => setFilterUrgency(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-zinc-300 text-xs focus:outline-none focus:border-rose-500/50"
              >
                <option value="ALL">All Urgencies</option>
                <option value="critical">Critical (&lt; 6h)</option>
                <option value="urgent">Urgent (&lt; 24h)</option>
                <option value="planned">Planned (&lt; 72h)</option>
              </select>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-3">
            <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Active Verified Requests ({filteredRequests.length})
            </h4>

            {filteredRequests.length === 0 ? (
              <p className="text-xs text-zinc-600 italic py-2">No active requests matching filters</p>
            ) : (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {filteredRequests.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => setActiveRequest(r)}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${
                      activeRequest?.id === r.id
                        ? 'bg-rose-950/20 border-rose-800'
                        : 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-xs text-zinc-200 truncate w-2/3">{r.hospital_name}</span>
                      <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                        r.urgency_level === 'critical' ? 'bg-rose-950 text-rose-400 border border-rose-800/60' :
                        r.urgency_level === 'urgent' ? 'bg-amber-950 text-amber-400 border border-amber-800/60' :
                        'bg-blue-950 text-blue-400 border border-blue-800/60'
                      }`}>
                        {r.urgency_level}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-zinc-500">Need: {r.units_needed} units</span>
                      <BloodBadge group={r.blood_group} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs text-zinc-400">
            <span>Demo Mode View:</span>
            <span className="font-bold text-zinc-200 capitalize">{userRole} view</span>
          </div>
          <button
            onClick={() => setUserRole(prev => prev === 'donor' ? 'requester' : 'donor')}
            className="w-full bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-2 rounded-xl text-xs transition duration-200"
          >
            Toggle Role View
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="lg:col-span-3 bg-zinc-950 relative z-10">
        <MapContainer
          center={mapCenter}
          zoom={14}
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {/* Target Active Request change view */}
          {activeRequest && (
            <ChangeView center={[activeRequest.lat, activeRequest.lng]} />
          )}

          {/* Render request markers */}
          {filteredRequests.map((r) => {
            const hasPledged = localPledges[r.id];
            
            return (
              <Marker
                key={r.id}
                position={[r.lat, r.lng]}
                icon={icons[r.urgency_level as 'critical' | 'urgent' | 'planned'] || icons.planned}
              >
                <Popup className="custom-leaflet-popup">
                  <div className="p-3 bg-zinc-950 text-zinc-200 rounded-xl space-y-2 border border-zinc-800 min-w-[200px]">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-zinc-100">{r.hospital_name}</h4>
                        <p className="text-[10px] text-zinc-500 uppercase font-semibold mt-0.5">{r.urgency_level} urgent</p>
                      </div>
                      <BloodBadge group={r.blood_group} size="sm" />
                    </div>

                    <div className="border-t border-zinc-800 pt-2 text-xs font-mono space-y-1">
                      <div className="flex justify-between">
                        <span>Units Required:</span>
                        <span className="text-zinc-300 font-bold">{r.units_needed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Verification Gates:</span>
                        <span className="text-emerald-400">PASSED ✓</span>
                      </div>
                    </div>

                    {userRole === 'donor' && (
                      <button
                        onClick={() => handlePledge(r.id, 'donor_rahul_002')}
                        disabled={hasPledged}
                        className={`w-full text-xs font-bold py-2 rounded-lg transition duration-200 ${
                          hasPledged
                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                            : 'bg-rose-600 hover:bg-rose-500 text-white shadow-md'
                        }`}
                      >
                        {hasPledged ? 'Pledged En Route ✓' : 'One-Tap Pledge Match'}
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Render donor coordinates (Bipradip and Rahul) */}
          {localDonors.map((d) => {
            const donorLat = d.id === 'donor_bipradip_001' ? 22.5835 : 22.5765;
            const donorLng = d.id === 'donor_bipradip_001' ? 88.4891 : 88.4715;

            return (
              <Marker
                key={d.id}
                position={[donorLat, donorLng]}
                icon={icons.donor}
              >
                <Popup>
                  <div className="p-3 bg-zinc-950 text-zinc-200 rounded-xl space-y-2 border border-zinc-800">
                    <div className="flex justify-between items-center space-x-3">
                      <div>
                        <h4 className="font-bold text-xs text-zinc-100">{d.full_name}</h4>
                        <p className="text-[9px] text-zinc-500 uppercase mt-0.5">Verified Active Donor</p>
                      </div>
                      <BloodBadge group={d.blood_group} size="sm" />
                    </div>
                    <div className="text-[10px] text-zinc-500 border-t border-zinc-800 pt-1">
                      First responder, 90-day cooloff satisfied.
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
