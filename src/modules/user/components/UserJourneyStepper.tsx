'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  USER_JOURNEY_STEPS,
  FOUNDER_JOURNEY_STEPS,
  type UserJourneyStage,
  type FounderJourneyStage,
  journeyStepIndex,
  founderStepIndex,
} from '@/modules/user/lib/journey';

export function UserJourneyStepper({ currentStage }: { currentStage: UserJourneyStage }) {
  const activeIdx = journeyStepIndex(currentStage);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-[hsl(var(--primary))] z-0 transition-all duration-500"
          style={{ width: activeIdx <= 0 ? '0%' : `${(activeIdx / (USER_JOURNEY_STEPS.length - 1)) * 100}%` }}
        />
        {USER_JOURNEY_STEPS.map((step, i) => {
          const done = i < activeIdx;
          const active = i === activeIdx;
          return (
            <div key={step.id} className="flex flex-col items-center z-10 flex-1 min-w-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                  done || active
                    ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                    : 'bg-white border-gray-200 text-gray-400'
                }`}
              >
                {done ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
              </div>
              <p className={`text-xs font-bold mt-2 text-center ${active ? 'text-[hsl(var(--primary))]' : done ? 'text-gray-700' : 'text-gray-400'}`}>
                {step.label}
              </p>
              <p className="text-[10px] text-gray-400 text-center hidden sm:block mt-0.5 max-w-[5rem]">{step.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FounderJourneyTimeline({ currentStage }: { currentStage: FounderJourneyStage }) {
  const activeIdx = founderStepIndex(currentStage);

  return (
    <div className="relative pt-2 pb-4">
      <div className="absolute top-[1.35rem] left-4 right-4 h-0.5 bg-gray-200" />
      <div
        className="absolute top-[1.35rem] left-4 h-0.5 bg-[hsl(var(--primary))] transition-all duration-700"
        style={{ width: activeIdx <= 0 ? '0%' : `calc(${(activeIdx / (FOUNDER_JOURNEY_STEPS.length - 1)) * 100}% - 2rem)` }}
      />
      <div className="flex justify-between relative z-10">
        {FOUNDER_JOURNEY_STEPS.map((step, i) => {
          const active = i === activeIdx;
          const done = i < activeIdx;
          return (
            <div key={step.id} className="flex flex-col items-center flex-1 min-w-0 px-1">
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                  active
                    ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))] ring-4 ring-[hsl(var(--primary))]/20'
                    : done
                      ? 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))]'
                      : 'bg-white border-gray-300'
                }`}
              >
                {done && !active && <div className="w-2 h-2 rounded-full bg-[hsl(var(--primary-foreground))]" />}
                {active && <div className="w-2.5 h-2.5 rounded-full bg-[hsl(var(--primary-foreground))]" />}
              </div>
              <p className={`text-xs font-bold mt-2 text-center ${active ? 'text-[hsl(var(--primary))]' : 'text-gray-500'}`}>
                {step.label}
              </p>
              <p className="text-[10px] text-gray-400 text-center hidden md:block">{step.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
