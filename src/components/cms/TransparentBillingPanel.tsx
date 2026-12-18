'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import { Receipt, ShieldCheck, AlertTriangle, Download } from 'lucide-react';

export function TransparentBillingPanel() {
  const [overview, setOverview] = useState<any>(null);
  const [usage, setUsage] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);

  const [previewError, setPreviewError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [ov, us, it] = await Promise.all([
        v1Api.getBillingOverview(),
        v1Api.getBillingUsage(),
        v1Api.getBillingItems(),
      ]);
      setOverview(ov.data);
      setUsage(us.data?.usage || []);
      setItems(it.data?.items || []);
    } catch {}
  };

  useEffect(() => {
    load();
  }, []);

  const handlePreviewPlan = async (targetPlan: string) => {
    setPreviewError(null);
    try {
      const res = await v1Api.previewPlanChange(targetPlan);
      setPreview(res.data);
    } catch (err: any) {
      setPreviewError(err?.response?.data?.error?.message || 'Failed to preview plan change');
    }
  };

  const handleConfirmPlan = async (targetPlan: string, expectedAmount?: number) => {
    setPreviewError(null);
    try {
      await v1Api.confirmPlanChange(targetPlan, 'MONTHLY', expectedAmount);
      setPreview(null);
      await load();
    } catch (err: any) {
      setPreviewError(err?.response?.data?.error?.message || 'Failed to change plan');
    }
  };

  if (!overview) return null;

  return (
    <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-indigo-600" />
            Transparent Cost & Charge Breakdown
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {overview.upcomingEstimate?.notes}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          0% Platform Transaction Fee
        </span>
      </div>

      {/* Upcoming Renewal Estimate & Usage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming Renewal Estimate</div>
          <div className="text-2xl font-bold text-slate-900">
            {overview.currency} {overview.upcomingEstimate?.estimatedTotal ?? 0}
          </div>
          <div className="text-xs text-slate-600">
            Subtotal: {overview.upcomingEstimate?.subscriptionAmount ?? 0} • Tax ({overview.upcomingEstimate?.taxRatePercent ?? 0}%): {overview.upcomingEstimate?.taxAmount ?? 0}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            {(overview.availablePlans?.length
              ? overview.availablePlans.map((p: any) => p.code)
              : ['FREE', 'PRO', 'TEAM']
            ).map((code: string) => (
              <button
                key={code}
                onClick={() => handlePreviewPlan(code)}
                className="px-2.5 py-1 text-xs font-medium border border-slate-300 bg-white rounded-md hover:bg-slate-100"
              >
                Preview {code}
              </button>
            ))}
          </div>
          {previewError && (
            <div className="text-xs text-rose-600 font-medium">{previewError}</div>
          )}
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Plan Usage & Limits</div>
          {usage.map((u) => (
            <div key={u.metric} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">{u.label}</span>
                <span className="text-slate-600">{u.used} / {u.limit ?? 'Unlimited'}</span>
              </div>
              {u.limit && (
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${u.nearLimit ? 'bg-amber-500' : 'bg-indigo-600'}`}
                    style={{ width: `${u.percent}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {preview && (
        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50 space-y-2 text-sm">
          <div className="font-semibold text-indigo-950">
            Plan Change Preview: {preview.currentPlan} → {preview.targetPlan}
          </div>
          <div className="text-xs text-indigo-900">
            New recurring price: {preview.currency} {preview.newRecurringPrice} • Prorated charge today: {preview.currency} {preview.proratedChargeNow}
          </div>
          {preview.downgradeWarnings?.length > 0 && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-1">
              <div className="font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Downgrade Impact Warnings:
              </div>
              {preview.downgradeWarnings.map((w: string, i: number) => (
                <div key={i}>• {w}</div>
              ))}
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => handleConfirmPlan(preview.targetPlan, preview.estimatedTotal)}
              className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg"
            >
              Confirm Plan Change
            </button>
            <button
              onClick={() => setPreview(null)}
              className="px-3 py-1.5 border border-slate-300 bg-white text-xs font-medium rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Line-Item Charges: Platform vs Third-Party */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Line-Item Charges (Platform vs. Third-Party)</h3>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify({ overview, items }, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `miordr-billing-statement-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Download Statement
          </button>
        </div>
        {items.length === 0 ? (
          <p className="text-xs text-slate-400">No line-item charges recorded in this billing period yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {items.map((item) => (
              <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-slate-900">{item.description}</div>
                  <div className="text-slate-500">
                    Provider: <span className="font-semibold">{item.provider}</span> ({item.isThirdParty ? 'Third-party' : 'miordr'})
                  </div>
                </div>
                <div className="font-semibold text-slate-900">
                  {item.currency} {item.amount}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
