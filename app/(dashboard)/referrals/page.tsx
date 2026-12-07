'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Copy, Check, Gift, ShieldCheck, ArrowUpRight } from 'lucide-react';

interface EntitlementFeature {
  featureKey: string;
  enabled: boolean;
  limitValue: number | null;
  usageCount: number;
}

interface EntitlementsData {
  planSlug: string;
  planName: string;
  status: string;
  period: string;
  features: EntitlementFeature[];
}

interface ReferralRecord {
  id: string;
  referralCode: string;
  status: string;
  rewardAmountMinor: number;
  currency: string;
  discountApplied?: boolean;
  createdAt: string;
}

export default function ReferralsAndUsagePage() {
  const [entitlements, setEntitlements] = useState<EntitlementsData | null>(null);
  const [referralCode, setReferralCode] = useState<string>('');
  const [availableDiscountPercent, setAvailableDiscountPercent] = useState<number>(0);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [applyCode, setApplyCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [entRes, refRes] = await Promise.all([
        apiClient.get('/plans/entitlements'),
        apiClient.get('/referrals'),
      ]);
      setEntitlements(entRes.data);
      setReferralCode(refRes.data?.referralCode || '');
      setAvailableDiscountPercent(refRes.data?.availableDiscountPercent || 0);
      setReferrals(refRes.data?.referrals || []);
    } catch {}
  };

  useEffect(() => {
    void loadData();
  }, []);

  const copyCode = () => {
    if (!referralCode) return;
    void navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubscribe = async (planSlug: string) => {
    setMessage(null);
    try {
      const res = await apiClient.post('/plans/subscribe', { planSlug });
      setEntitlements(res.data?.entitlements);
      setMessage(`Switched store plan to ${planSlug.toUpperCase()}.`);
    } catch (err: any) {
      setMessage(err?.response?.data?.error || 'Failed to update plan');
    }
  };

  const handleApplyReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyCode.trim()) return;
    setMessage(null);
    try {
      await apiClient.post('/referrals/apply', { referralCode: applyCode.trim() });
      setApplyCode('');
      setMessage('Referral code applied.');
      void loadData();
    } catch (err: any) {
      setMessage(err?.response?.data?.error || 'Could not apply referral code');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Plan Entitlements &amp; Referrals</h1>
          <p className="text-sm text-zinc-500">Manage your active plan limits, usage metering, and merchant referral rewards</p>
        </div>
        {entitlements && (
          <div className="flex items-center gap-2">
            {(['free', 'growth', 'business'] as const).map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => void handleSubscribe(slug)}
                disabled={entitlements.planSlug === slug}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  entitlements.planSlug === slug
                    ? 'bg-indigo-600 text-white'
                    : 'border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                {entitlements.planSlug === slug ? `${slug} (Active)` : `Switch to ${slug}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {message && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-800 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-200">
          {message}
        </div>
      )}

      {/* Entitlements Matrix */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <ShieldCheck className="h-4 w-4 text-indigo-500" />
          Active Plan: {entitlements?.planName || 'Free'} ({entitlements?.period})
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(entitlements?.features || []).map((f) => (
            <div key={f.featureKey} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-xs font-medium capitalize text-zinc-700 dark:text-zinc-300">
                {f.featureKey.replace(/_/g, ' ')}
              </p>
              <p className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {!f.enabled ? 'Locked' : f.limitValue === null ? 'Unlimited' : `${f.usageCount} / ${f.limitValue}`}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Referral Program */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Gift className="h-4 w-4 text-emerald-500" />
            Your Merchant Referral Code
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Share this code with new merchants. Rewards unlock once their store publishes and upgrades.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <input
              readOnly
              value={referralCode}
              className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <form onSubmit={handleApplyReferral} className="mt-5 flex items-center gap-2">
            <input
              value={applyCode}
              onChange={(e) => setApplyCode(e.target.value)}
              placeholder="Have a referral code? Enter here"
              className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Apply <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Referred Merchants</h3>
            {availableDiscountPercent > 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {availableDiscountPercent}% Off Next Billing Cycle Unlocked
              </span>
            )}
          </div>
          {referrals.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500">No referred merchants yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {referrals.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg border border-zinc-100 p-2.5 text-xs dark:border-zinc-800">
                  <span className="font-mono text-zinc-700 dark:text-zinc-300">{r.referralCode}</span>
                  <div className="flex items-center gap-2">
                    {r.status === 'REWARDED' && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {r.discountApplied ? '10% Discount Redeemed' : '10% Off Next Cycle'}
                      </span>
                    )}
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 rounded-lg border border-zinc-200/80 bg-zinc-50 px-3 py-2.5 text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-400">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">How referral status works:</span>{' '}
            <span className="font-medium text-zinc-700 dark:text-zinc-300">PENDING</span> while the referred store is still on a free/starter plan and not live yet;{' '}
            <span className="font-medium text-zinc-700 dark:text-zinc-300">APPROVED</span> once their store goes live;{' '}
            <span className="font-medium text-emerald-700 dark:text-emerald-400">REWARDED</span> once they upgrade to a paid plan (unlocking <span className="font-semibold">10% off</span> your next billing cycle).
          </div>
        </div>
      </div>
    </div>
  );
}
