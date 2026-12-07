'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import { Filter, Users, Lightbulb, Plus } from 'lucide-react';

export function FunnelAnalyticsPanel() {
  const [overview, setOverview] = useState<any>(null);
  const [funnel, setFunnel] = useState<any[]>([]);
  const [segments, setSegments] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [segName, setSegName] = useState('');

  const load = async () => {
    try {
      const [ov, fn, sg, ins] = await Promise.all([
        v1Api.getAnalyticsOverview(30),
        v1Api.getAnalyticsFunnel(30),
        v1Api.listSegments(),
        v1Api.getAnalyticsInsights(),
      ]);
      setOverview(ov.data);
      setFunnel(fn.data?.steps || []);
      setSegments(sg.data?.segments || []);
      setInsights(ins.data?.insights || []);
    } catch {}
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateSegment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!segName.trim()) return;
    await v1Api.createSegment({ name: segName, definition: { type: 'custom' } });
    setSegName('');
    load();
  };

  return (
    <div className="space-y-6">
      {/* Overview KPIs */}
      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">Net Sales (30d)</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{overview.currency} {overview.metrics?.netSales ?? 0}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">Orders (Excl. Imported)</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{overview.metrics?.orders ?? 0}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">Conversion Rate</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{overview.metrics?.conversionRatePercent ?? 0}%</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">Returning Customer Rate</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{overview.metrics?.returningCustomerRatePercent ?? 0}%</div>
          </div>
        </div>
      )}

      {/* 7-Step Funnel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-600" />
          7-Step Conversion Funnel (Last 30 Days)
        </h3>
        <div className="space-y-2">
          {funnel.map((s) => (
            <div key={s.step} className="p-2.5 bg-slate-50 rounded-lg flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-slate-800">{s.step}</span>
              <div className="flex items-center gap-4">
                <span className="font-semibold">{s.count} events</span>
                <span className="text-emerald-700">{s.stepConversionPercent}% conv</span>
                <span className="text-rose-600">{s.dropOffPercent}% drop-off</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Segments & Actionable Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Customer Segments ({segments.length})
          </h3>
          <form onSubmit={handleCreateSegment} className="flex gap-2">
            <input
              type="text"
              placeholder="New segment (e.g. High-Value Repeat)"
              value={segName}
              onChange={(e) => setSegName(e.target.value)}
              className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
            />
            <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
          <div className="space-y-1.5">
            {segments.map((seg) => (
              <div key={seg.id} className="p-2 bg-slate-50 rounded text-xs flex justify-between">
                <span className="font-medium">{seg.name}</span>
                <span className="text-slate-500">{seg.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Evidence-Backed Insights
          </h3>
          {insights.length === 0 ? (
            <p className="text-xs text-slate-400">No anomalies or actionable insights flagged right now.</p>
          ) : (
            insights.map((ins) => (
              <div key={ins.id} className="p-3 border border-slate-200 rounded-lg text-xs space-y-1">
                <div className="font-semibold text-slate-900">{ins.title}</div>
                <div className="text-slate-600">{ins.supportingMetric} • {ins.dataPeriod}</div>
                <div className="text-amber-700">{ins.confidenceWarning}</div>
                <div className="text-indigo-700 font-medium">Suggested: {ins.suggestedAction}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
