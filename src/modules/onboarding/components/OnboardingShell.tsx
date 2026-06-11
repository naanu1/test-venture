'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { VS_LOGO_URL } from '@/lib/auth/clerkAppearance';

export type OnboardingStep = {
  id: string;
  label: string;
  sub: string;
};

export function OnboardingShell({
  steps,
  currentStep,
  stepLabel,
  children,
  confirmation,
}: {
  steps: OnboardingStep[];
  currentStep: number;
  stepLabel?: string;
  children?: React.ReactNode;
  confirmation?: React.ReactNode;
}) {
  if (confirmation) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-6">
        <div className="w-full max-w-lg">{confirmation}</div>
      </div>
    );
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen flex onboarding-shell">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-[280px] xl:w-[300px] flex-col bg-[#0B1F14] text-white flex-shrink-0">
        <div className="px-7 pt-8 pb-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center p-1.5 flex-shrink-0">
            <img src={VS_LOGO_URL} alt="" className="w-full h-full object-contain" />
          </div>
          <span className="font-semibold text-[15px] tracking-tight">Venture School</span>
        </div>

        <p className="px-7 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-4">
          Application steps
        </p>

        <nav className="flex-1 px-4 space-y-1">
          {steps.map((s, i) => {
            const done = i < currentStep;
            const active = i === currentStep;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors ${
                  active ? 'bg-[hsl(var(--primary))]/15' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold border-2 ${
                    done
                      ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                      : active
                        ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                        : 'border-white/25 text-white/40 bg-transparent'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" strokeWidth={3} /> : i + 1}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold leading-tight ${active || done ? 'text-white' : 'text-white/45'}`}>
                    {s.label}
                  </p>
                  <p className={`text-xs mt-0.5 ${active ? 'text-[hsl(var(--primary))]/90' : 'text-white/30'}`}>{s.sub}</p>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="px-7 py-8 border-t border-white/10">
          <p className="text-xs text-white/50 mb-2">
            Step {currentStep + 1} of {steps.length}
          </p>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[hsl(var(--primary))] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen bg-[#F3F4F6]">
        {/* Mobile step header */}
        <div className="lg:hidden bg-[#0B1F14] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={VS_LOGO_URL} alt="" className="w-7 h-7 rounded-full" />
            <span className="text-white text-sm font-semibold">Venture School</span>
          </div>
          <span className="text-xs text-[hsl(var(--primary))] font-medium">
            Step {currentStep + 1}/{steps.length}
          </span>
        </div>

        {/* Top bar */}
        <div className="bg-white border-b border-gray-200/80 px-6 lg:px-10 py-3 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400">
            {stepLabel || steps[currentStep]?.label}
          </p>
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i <= currentStep ? 'bg-[hsl(var(--primary))]' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm px-6 sm:px-8 py-8 sm:py-10">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
