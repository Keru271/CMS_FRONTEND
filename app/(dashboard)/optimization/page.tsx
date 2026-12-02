'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Sparkles, FlaskConical, RefreshCw, Check } from 'lucide-react';

interface Insight {
  id: string;
  insightType: string;
  severity: string;
  title: string;
  supportingMetric: string;
  recommendation: string;
  confidence: number;
  status: string;
}

interface Experiment {
  id: string;
  name: string;
  targetKey: string;
  status: string;
  stats: Record<string, { exposures: number; conversions: number; conversionRate: number }>;
}

export default function OptimizationPage() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [expName, setExpName] = useState('Checkout CTA Copy Test');
  const [targetKey, setTargetKey] = useState('checkout_cta');
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [insRes, expRes] = await Promise.all([
        apiClient.get('/optimization/insights'),
        apiClient.get('/optimization/experiments'),
      ]);
      setInsights(insRes.data?.insights || []);
      setExperiments(expRes.data?.experiments || []);
    } catch {}
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const generateInsights = async () => {
    await apiClient.post('/optimization/insights/generate');
    void loadAll();
  };

  const markActed = async (id: string) => {
    await apiClient.patch(`/optimization/insights/${id}`, { status: 'ACTED_UPON' });
    void loadAll();
  };

  const createExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/optimization/experiments', {
        name: expName,
        targetKey,
        variants: ['control', 'variant_a'],
      });
      void loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to create experiment');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Conversion Insights &amp; A/B Experiments
          </h1>
          <p className="text-sm text-zinc-500">
            Evidence-backed conversion diagnostics and controlled storefront experiments
          </p>
        </div>
        <button
          type="button"
          onClick={() => void generateInsights()}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Run Funnel Diagnostic
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          {error}
        </div>
      )}

      {/* Insights */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Sparkles className="h-4 w-4 text-amber-500" />
          Deterministic Conversion Insights
        </h2>
        <div className="mt-4 space-y-3">
          {insights.map((ins) => (
            <div key={ins.id} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {ins.severity} • {Math.round(ins.confidence * 100)}% confidence
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {ins.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500">{ins.supportingMetric}</p>
                  <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">{ins.recommendation}</p>
                </div>
                {ins.status !== 'ACTED_UPON' && (
                  <button
                    type="button"
                    onClick={() => void markActed(ins.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-500" /> Mark Done
                  </button>
                )}
              </div>
            </div>
          ))}
          {insights.length === 0 && (
            <p className="text-xs text-zinc-500">Click &quot;Run Funnel Diagnostic&quot; to analyze recent storefront metrics.</p>
          )}
        </div>
      </div>

      {/* A/B Experiments */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <FlaskConical className="h-4 w-4 text-indigo-500" />
          A/B Experiments
        </h2>
        <form onSubmit={createExperiment} className="mt-4 flex flex-wrap gap-2">
          <input
            value={expName}
            onChange={(e) => setExpName(e.target.value)}
            placeholder="Experiment name"
            className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
          <input
            value={targetKey}
            onChange={(e) => setTargetKey(e.target.value)}
            placeholder="Target key"
            className="w-44 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-900"
          >
            Launch Test
          </button>
        </form>

        <div className="mt-4 space-y-3">
          {experiments.map((exp) => (
            <div key={exp.id} className="rounded-lg border border-zinc-200 p-3 text-xs dark:border-zinc-800">
              <div className="flex items-center justify-between font-semibold text-zinc-900 dark:text-zinc-100">
                <span>{exp.name} ({exp.targetKey})</span>
                <span className="text-emerald-600">{exp.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
