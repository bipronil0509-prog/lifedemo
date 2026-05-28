// app/(admin)/mod-queue/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Heart, User, Clock, AlertTriangle, ShieldAlert, Award, FileText, Check, X } from 'lucide-react';
import RiskScoreTag from '../../../components/ui/RiskScoreTag';
import BloodBadge from '../../../components/ui/BloodBadge';

export default function ModQueuePage() {
  const router = useRouter();
  const [flaggedRequests, setFlaggedRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Populate mock flagged requests
    setFlaggedRequests([
      {
        id: 'req_flag_901',
        requester_name: 'Amit Shaw',
        phone: '+919999000011',
        blood_group: 'O-',
        units_needed: 6,
        urgency_level: 'critical',
        hospital_name: 'Tata Medical Center',
        doc_url: 'https://res.cloudinary.com/lifelink/image/upload/v1/fake_prescription.jpg',
        risk_score: 85,
        red_flags: ['BULK_UNITS_REQUESTED', 'IDENTITY_FARMING_SUSPECT'],
        created_at: new Date(Date.now() - 300000).toISOString() // 5m ago
      },
      {
        id: 'req_flag_902',
        requester_name: 'Rajesh Roy',
        phone: '+919830012345',
        blood_group: 'AB+',
        units_needed: 1,
        urgency_level: 'critical',
        hospital_name: 'Fake Clinic salt lake',
        doc_url: 'https://res.cloudinary.com/lifelink/image/upload/v1/anomaly.jpg',
        risk_score: 68,
        red_flags: ['GEOGRAPHIC_ANOMALY'],
        created_at: new Date(Date.now() - 600000).toISOString() // 10m ago
      }
    ]);
    setLoading(false);
  }, []);

  const handleApprove = (id: string) => {
    setFlaggedRequests(prev => prev.filter(r => r.id !== id));
    alert(`Request ${id} approved! Emergency Pulse dispatched to local donors.`);
  };

  const handleReject = (id: string) => {
    setFlaggedRequests(prev => prev.filter(r => r.id !== id));
    alert(`Request ${id} rejected and blacklisted from feed.`);
  };

  return (
    <div className="space-y-6 py-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center">
            <ShieldCheck className="w-6 h-6 text-rose-500 mr-2" />
            AI Shield Moderation Queue
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Review flagged anomalies and co-sign or reject critical requests</p>
        </div>

        <div className="flex items-center space-x-2.5 bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl self-start">
          <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-zinc-200 block">Moderator Dashboard</span>
            <span className="text-[9px] font-mono text-zinc-500">Security Gate: Active</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading moderator records...</div>
      ) : flaggedRequests.length === 0 ? (
        <div className="text-center py-12 bg-zinc-900/40 border border-zinc-800 rounded-2xl">
          <p className="text-zinc-500 text-sm">All clear! No pending flagged requests in queue.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {flaggedRequests.map((req) => (
            <div key={req.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-lg hover:border-zinc-700 transition">
              {/* Top Details */}
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-zinc-200">{req.requester_name}</h3>
                  <p className="text-xs text-zinc-500">{req.phone}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <BloodBadge group={req.blood_group} size="sm" />
                  <RiskScoreTag score={req.risk_score} />
                </div>
              </div>

              {/* Hospital Location */}
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/60 grid grid-cols-2 gap-2 text-xs font-mono text-zinc-400">
                <div>Hospital:</div>
                <div className="text-zinc-200 font-semibold truncate">{req.hospital_name}</div>
                <div>Units Needed:</div>
                <div className="text-zinc-200 font-bold">{req.units_needed} units</div>
                <div>Urgency:</div>
                <div className="text-rose-400 font-bold uppercase">{req.urgency_level}</div>
              </div>

              {/* Red Flags List */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">AI Flags Triggered</h4>
                <div className="flex flex-wrap gap-1.5">
                  {req.red_flags.map((flag: string) => (
                    <span key={flag} className="bg-rose-950/40 border border-rose-900/50 text-[10px] text-rose-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {flag.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>

              {/* Hospital Document */}
              <div className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <div className="flex items-center space-x-2 text-xs text-zinc-400">
                  <FileText className="w-4 h-4 text-rose-500" />
                  <span>Hospital_Letter.jpg</span>
                </div>
                <a
                  href={req.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold px-3 py-1.5 rounded-lg transition"
                >
                  View Attachment
                </a>
              </div>

              {/* Actions */}
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => handleReject(req.id)}
                  className="w-1/2 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-rose-500 font-bold py-2.5 rounded-xl text-xs transition duration-200 flex items-center justify-center space-x-1"
                >
                  <X className="w-4 h-4" />
                  <span>Reject Request</span>
                </button>
                <button
                  onClick={() => handleApprove(req.id)}
                  className="w-1/2 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl text-xs transition duration-200 flex items-center justify-center space-x-1 shadow-md shadow-rose-950/20"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve & Dispatch</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
