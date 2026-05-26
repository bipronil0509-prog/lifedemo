// components/ui/BloodBadge.tsx
import React from 'react';
import { BloodGroup } from '../../types';

interface BloodBadgeProps {
  group: BloodGroup;
  size?: 'sm' | 'md' | 'lg';
}

export function BloodBadge({ group, size = 'md' }: BloodBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-lg px-4 py-2 font-bold'
  };

  // Give O- (universal) and rare groups a unique highlight
  const rarityColors = (g: BloodGroup) => {
    switch (g) {
      case 'O-':
        return 'bg-rose-950 text-rose-400 border border-rose-800 animate-pulse';
      case 'AB-':
      case 'A-':
      case 'B-':
        return 'bg-purple-950 text-purple-400 border border-purple-800';
      default:
        return 'bg-slate-900 text-rose-400 border border-rose-900/50';
    }
  };

  return (
    <span className={`inline-flex items-center rounded-full font-semibold tracking-wider ${sizeClasses[size]} ${rarityColors(group)}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span>
      {group}
    </span>
  );
}
export default BloodBadge;
