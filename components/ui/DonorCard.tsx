// components/ui/DonorCard.tsx
import React from 'react';
import { Shield, Zap, Award } from 'lucide-react';
import { Donor } from '../../types';
import BloodBadge from './BloodBadge';

interface DonorCardProps {
  donor: Donor;
  distance?: number;
  onPledgeClick?: () => void;
  isPledged?: boolean;
}

export function DonorCard({ donor, distance, onPledgeClick, isPledged = false }: DonorCardProps) {
  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case 'lightning_donor':
        return <Zap className="w-3.5 h-3.5 text-amber-400" title="Lightning Donor" />;
      case 'first_responder':
        return <Shield className="w-3.5 h-3.5 text-blue-400" title="First Responder" />;
      default:
        return <Award className="w-3.5 h-3.5 text-emerald-400" title="Donor Badge" />;
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-lg hover:border-zinc-700 transition duration-200">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-bold text-zinc-100 text-base">{donor.full_name}</h4>
          {distance !== undefined && (
            <p className="text-xs text-zinc-500 mt-0.5">{distance.toFixed(1)} km away</p>
          )}
        </div>
        <BloodBadge group={donor.blood_group} size="sm" />
      </div>

      {/* Gamification Badges */}
      {donor.badges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {donor.badges.map((badge) => (
            <div key={badge} className="flex items-center space-x-1 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800 text-[10px] text-zinc-400 font-medium">
              {getBadgeIcon(badge)}
              <span>{badge.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Donation Stats */}
      <div className="flex justify-between items-center mt-4 pt-3 border-t border-zinc-800/60">
        <div className="text-xs text-zinc-500">
          Total Donations: <span className="text-zinc-300 font-semibold">{donor.total_donations}</span>
        </div>

        {onPledgeClick && (
          <button
            onClick={onPledgeClick}
            disabled={isPledged}
            className={`text-xs px-3 py-1.5 rounded-lg font-bold transition duration-200 ${
              isPledged
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                : 'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-950/20'
            }`}
          >
            {isPledged ? 'Pledged' : 'Pledge Match'}
          </button>
        )}
      </div>
    </div>
  );
}
export default DonorCard;
