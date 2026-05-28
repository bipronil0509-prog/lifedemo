// components/tracker/LiveTracker.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, MapPin, Shield, CheckCircle2, Clock, Navigation, AlertTriangle } from 'lucide-react';
import { useRealtime, triggerMockRealtimeUpdate } from '../../hooks/useRealtime';
import { Pledge, ChatMessage } from '../../types';

interface LiveTrackerProps {
  requestId: string;
}

export function LiveTracker({ requestId }: LiveTrackerProps) {
  const [pledge, setPledge] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [donorEta, setDonorEta] = useState(15);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to realtime pledges for this request
  const { data: realtimePledges } = useRealtime<any>('pledges', {
    column: 'request_id',
    value: requestId
  });

  // Subscribe to realtime chat messages
  const { data: realtimeChats } = useRealtime<any>('chat_messages', {
    column: 'request_id',
    value: requestId
  });

  // Load initial data or mock values
  useEffect(() => {
    // Check if we have mock pledges in local session
    setPledge({
      id: 'mock_pledge_99',
      donor_id: 'donor_rahul_002',
      donor_name: 'Rahul',
      status: 'en_route',
      eta_minutes: 15
    });

    setMessages([
      { id: 'msg1', sender_id: 'donor_rahul_002', content: 'Hey Siddharth, I just pledged for your request. I am leaving Salt Lake now.', created_at: new Date(Date.now() - 60000).toISOString() }
    ]);
  }, [requestId]);

  // Synchronize realtime pledge updates
  useEffect(() => {
    if (realtimePledges.length > 0) {
      const activePledge = realtimePledges[0];
      setPledge(activePledge);
      if (activePledge.eta_minutes) {
        setDonorEta(activePledge.eta_minutes);
      }
    }
  }, [realtimePledges]);

  // Synchronize realtime chat updates
  useEffect(() => {
    if (realtimeChats.length > 0) {
      setMessages((prev) => {
        const ids = new Set(prev.map(m => m.id));
        const filteredNew = realtimeChats.filter(m => !ids.has(m.id));
        return [...prev, ...filteredNew];
      });
    }
  }, [realtimeChats]);

  // Auto-scroll chat window
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Premium feature: Simulate donor movement for Hackathon demonstration!
  // Decrement ETA and mock moving distance
  useEffect(() => {
    if (pledge && donorEta > 0) {
      const interval = setInterval(() => {
        setDonorEta((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setPledge((p: any) => ({ ...p, status: 'completed' }));
            return 0;
          }
          return prev - 1;
        });
      }, 7000); // 7 seconds equals 1 minute ETA decrement for fast demo on stage!
      return () => clearInterval(interval);
    }
  }, [pledge, donorEta]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');

    // Check if the chat message looks suspicious (mock AI screen)
    const isSuspicious = text.toLowerCase().includes('money') || text.toLowerCase().includes('sell') || text.toLowerCase().includes('cash');

    const newMessage = {
      id: `msg_${Math.random()}`,
      request_id: requestId,
      sender_id: 'requester_siddharth',
      sender_name: 'Siddharth (You)',
      content: text,
      flagged_by_ai: isSuspicious,
      created_at: new Date().toISOString()
    };

    // Append local message and dispatch event
    setMessages((prev) => [...prev, newMessage]);
    triggerMockRealtimeUpdate('chat_messages', 'INSERT', newMessage);

    // If flagged, send automated system alert
    if (isSuspicious) {
      setTimeout(() => {
        const systemAlert = {
          id: `msg_alert_${Math.random()}`,
          request_id: requestId,
          sender_id: 'system',
          sender_name: 'AI Shield System',
          content: '⚠️ WARNING: Anonymous chat logs are screened. Asking for monetary compensation or organizing private matches outside designated medical centers is flagged for review.',
          created_at: new Date().toISOString()
        };
        setMessages((prev) => [...prev, systemAlert]);
      }, 800);
    } else {
      // Simulate donor automatic answer after a short delay
      setTimeout(() => {
        const donorReply = {
          id: `msg_reply_${Math.random()}`,
          sender_id: 'donor_rahul_002',
          sender_name: 'Rahul',
          content: 'Okay, I am moving fast. Traffic is light near the New Town main gate.',
          created_at: new Date().toISOString()
        };
        setMessages((prev) => [...prev, donorReply]);
      }, 2000);
    }
  };

  const getStepProgress = () => {
    if (!pledge) return 0;
    if (pledge.status === 'completed') return 100;
    if (donorEta <= 5) return 75;
    if (donorEta <= 10) return 40;
    return 15;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto py-4">
      {/* ETA and Map Status Section */}
      <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
        <div>
          <div className="flex justify-between items-start mb-4 border-b border-zinc-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-zinc-100 flex items-center">
                <Navigation className="w-5 h-5 text-rose-500 mr-2 animate-pulse" />
                Live Donor Dispatch Tracker
              </h2>
              <p className="text-xs text-zinc-500 mt-1">Route matching active donor to hospital site</p>
            </div>
            
            <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800 text-right">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-semibold">Active Pledge</span>
              <span className="text-xs text-rose-400 font-bold">Rahul (AB+)</span>
            </div>
          </div>

          {/* Time & Distance Details */}
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center space-x-3">
              <Clock className="w-8 h-8 text-rose-500 shrink-0" />
              <div>
                <p className="text-xs text-zinc-500">Estimated Arrival</p>
                <p className="text-xl font-bold text-zinc-100 font-mono">
                  {donorEta > 0 ? `${donorEta} mins` : 'Arrived'}
                </p>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center space-x-3">
              <MapPin className="w-8 h-8 text-rose-500 shrink-0" />
              <div>
                <p className="text-xs text-zinc-500">Estimated Distance</p>
                <p className="text-xl font-bold text-zinc-100 font-mono">
                  {donorEta > 0 ? `${(donorEta * 0.12).toFixed(2)} km` : '0.00 km'}
                </p>
              </div>
            </div>
          </div>

          {/* Linear Progress Timeline */}
          <div className="space-y-3 mt-6">
            <div className="flex justify-between text-xs text-zinc-500 font-semibold uppercase tracking-wider">
              <span>Pledged</span>
              <span>En Route</span>
              <span>Near Hospital</span>
              <span>Fulfilled</span>
            </div>
            <div className="w-full bg-zinc-950 h-3 rounded-full overflow-hidden border border-zinc-800 relative">
              <div
                className="bg-gradient-to-r from-rose-700 to-emerald-500 h-full transition-all duration-1000"
                style={{ width: `${getStepProgress()}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-zinc-600 font-mono">
              <span>0%</span>
              <span>40%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Identity confirmation */}
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed text-zinc-400">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-zinc-200 block mb-0.5">Trust Shield Active</span>
            Donors details co-signed against Aadhaar authentication records. Live donor coordinates are anonymized on map to safeguard donor privacy.
          </div>
        </div>
      </div>

      {/* Anonymous Chat Section */}
      <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col justify-between h-[450px] lg:h-auto overflow-hidden">
        {/* Chat Header */}
        <div className="bg-zinc-950 border-b border-zinc-800 p-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-zinc-100 text-sm">Anonymous Coordinator Chat</h3>
            <p className="text-[10px] text-zinc-500">Unlocks upon pledge | Location privacy enforced</p>
          </div>
          <Shield className="w-4 h-4 text-rose-500" />
        </div>

        {/* Chat Message feed */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-zinc-900/40">
          {messages.map((msg) => {
            const isSystem = msg.sender_id === 'system';
            const isMe = msg.sender_id === 'requester_siddharth';

            if (isSystem) {
              return (
                <div key={msg.id} className="p-3 bg-rose-950/20 border border-rose-900/40 rounded-xl text-[10px] text-rose-400 leading-relaxed font-mono flex items-start space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-500" />
                  <span>{msg.content}</span>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[9px] text-zinc-500 font-semibold mb-0.5 px-1">
                  {isMe ? 'Siddharth (You)' : 'Rahul (Donor)'}
                </span>
                <div className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                  isMe
                    ? 'bg-rose-600 text-white rounded-tr-none'
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Chat input form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-zinc-950 border-t border-zinc-800 flex items-center space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message anonymized..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 placeholder-zinc-600 text-xs focus:outline-none focus:border-rose-500/50"
          />
          <button
            type="submit"
            className="p-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition duration-200 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
export default LiveTracker;
