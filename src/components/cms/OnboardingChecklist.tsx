'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import apiClient from '@/src/lib/axios';
import { CheckCircle2, Circle, Rocket, ArrowRight, Clock } from 'lucide-react';

interface OnboardingStep {
  key: string;
  label: string;
  completed: boolean;
  href: string;
}

interface OnboardingState {
  storeId: string;
  status: string;
  completedCount: number;
  totalSteps: number;
  progressPercent: number;
  timeToFirstValueMinutes: number | null;
  steps: OnboardingStep[];
}

export const OnboardingChecklist: React.FC = () => {
  const [data, setData] = useState<OnboardingState | null>(null);

  useEffect(() => {
    apiClient
      .get('/stores/onboarding')
      .then((res) => setData(res.data))
      .catch(() => {});
  }, []);

  if (!data || data.progressPercent === 100) return null;

  return (
    <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-5 dark:border-indigo-900/50 dark:from-indigo-950/30 dark:to-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Store Launch Checklist ({data.completedCount}/{data.totalSteps} completed)
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
              <span>Complete these steps to publish your store and reach first value</span>
              {data.timeToFirstValueMinutes !== null && (
                <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                  <Clock className="h-3 w-3" /> {data.timeToFirstValueMinutes}m to launch
                </span>
              )}
            </p>
          </div>
        </div>
        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
          {data.progressPercent}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-950">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${data.progressPercent}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.steps.map((step) => (
          <Link
            key={step.key}
            href={step.href}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
              step.completed
                ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {step.completed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-zinc-400 shrink-0" />
              )}
              {step.label}
            </span>
            {!step.completed && <ArrowRight className="h-3.5 w-3.5 text-zinc-400 shrink-0" />}
          </Link>
        ))}
      </div>
    </div>
  );
};
