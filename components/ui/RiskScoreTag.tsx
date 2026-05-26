// components/ui/RiskScoreTag.tsx
import React from 'react';

interface RiskScoreTagProps {
  score: number;
}

export function RiskScoreTag({ score }: RiskScoreTagProps) {
  const getColor = (s: number) => {
    if (s <= 30) return 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/60';
    if (s <= 60) return 'bg-amber-950/40 text-amber-400 border border-amber-800/60';
    return 'bg-rose-950/40 text-rose-400 border border-rose-800/60 animate-pulse';
  };

  const getLabel = (s: number) => {
    if (s <= 30) return 'Low Risk';
    if (s <= 60) return 'Review Queue';
    return 'High Risk';
  };

  return (
    <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider ${getColor(score)}`}>
      <span className="font-bold text-sm mr-0.5">{score}</span>
      <span>•</span>
      <span>{getLabel(score)}</span>
    </span>
  );
}
export default RiskScoreTag;
