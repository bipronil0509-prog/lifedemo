// components/ui/GateIndicator.tsx
import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck, Loader2 } from 'lucide-react';

interface GateIndicatorProps {
  gate1: boolean;
  gate2: boolean;
  gate3: boolean;
  currentStep: number;
}

export function GateIndicator({ gate1, gate2, gate3, currentStep }: GateIndicatorProps) {
  const steps = [
    { name: 'Identity (Aadhaar)', passed: gate1, num: 1 },
    { name: 'Document Scan', passed: gate2, num: 2 },
    { name: 'AI Trafficking Shield', passed: gate3, num: 3 }
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-8 bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
      {steps.map((step) => {
        const isActive = currentStep === step.num;
        const isCompleted = step.passed;
        const isFailed = !step.passed && currentStep > step.num;

        return (
          <div key={step.num} className="flex items-center space-x-3">
            <div className="relative">
              {isCompleted ? (
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
              ) : isFailed ? (
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              ) : isActive ? (
                <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-rose-500 bg-rose-950/20 text-rose-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : (
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-zinc-700 bg-zinc-900 text-zinc-500 font-medium text-sm">
                  {step.num}
                </div>
              )}
            </div>

            <div>
              <p className={`text-sm font-semibold ${isActive ? 'text-rose-400' : isCompleted ? 'text-zinc-300' : 'text-zinc-500'}`}>
                Gate {step.num}
              </p>
              <p className="text-xs text-zinc-500">{step.name}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default GateIndicator;
