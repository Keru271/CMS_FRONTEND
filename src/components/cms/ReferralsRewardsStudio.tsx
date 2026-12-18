'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Copy, Check, Gift, ArrowUpRight } from 'lucide-react';

interface ReferralRecord {
  id: string;
  referralCode: string;
  status: string;
  rewardAmountMinor: number;
  currency: string;
  discountApplied?: boolean;
  createdAt: string;
}

/**
 * Merchant referral code sharing, redemption, and referred merchant rewards view
 * rendered inside the Settings "Referrals and Rewards" tab.
 */
export const ReferralsRewardsStudio: React.FC = () => {
  const [referralCode, setReferralCode] = useState<string>('');
  const [availableDiscountPercent, setAvailableDiscountPercent] = useState<number>(0);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [applyCode, setApplyCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadReferrals = async () => {
    try {
      const refRes = await apiClient.get('/referrals');
      setReferralCode(refRes.data?.referralCode || '');
      setAvailableDiscountPercent(refRes.data?.availableDiscountPercent || 0);
      setReferrals(refRes.data?.referrals || []);
    } catch {
      // Preserve existing state on transient errors
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiClient
      .get('/referrals')
      .then((refRes) => {
        if (!active) return;
        setReferralCode(refRes.data?.referralCode || '');
        setAvailableDiscountPercent(refRes.data?.availableDiscountPercent || 0);
        setReferrals(refRes.data?.referrals || []);
      })
      .catch(() => {
        // Preserve existing state on transient errors
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const copyCode = async () => {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to copy referral code.' });
    }
  };

  const handleApplyReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyCode.trim() || isApplying) return;
    setFeedback(null);
    setIsApplying(true);
    try {
      await apiClient.post('/referrals/apply', { referralCode: applyCode.trim() });
      setApplyCode('');
      setFeedback({ type: 'success', text: 'Referral code applied.' });
      await loadReferrals();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { error?: string } } };
      setFeedback({
        type: 'error',
        text: apiErr?.response?.data?.error || 'Could not apply referral code',
      });
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Your Merchant Referral Code (Share & Apply) */}
        <div className="rounded-2xl md:rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Gift className="h-4 w-4 text-emerald-600" />
            <span>Your Merchant Referral Code</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Share this code with new merchants. Rewards unlock once their store publishes and upgrades.
          </p>

          <div className="mt-4 flex items-center gap-2">
            <input
              readOnly
              value={isLoading && !referralCode ? 'Loading...' : referralCode}
              aria-label="Your Merchant Referral Code"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void copyCode()}
              disabled={!referralCode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-black disabled:opacity-50 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#00E5FF]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <form onSubmit={handleApplyReferral} className="mt-5 flex items-center gap-2">
            <input
              value={applyCode}
              onChange={(e) => setApplyCode(e.target.value)}
              placeholder="Have a referral code? Enter here"
              aria-label="Apply referral code"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isApplying || !applyCode.trim()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
            >
              <span>{isApplying ? 'Applying...' : 'Apply'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Referred Merchants & Rewards */}
        <div className="rounded-2xl md:rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Referred Merchants &amp; Rewards</h3>
            {availableDiscountPercent > 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                {availableDiscountPercent}% Off Next Billing Cycle Unlocked
              </span>
            )}
          </div>

          {isLoading ? (
            <p className="mt-3 text-xs text-slate-500">Loading referrals...</p>
          ) : referrals.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No referred merchants yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {referrals.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-xs"
                >
                  <span className="font-mono font-medium text-slate-700">{r.referralCode}</span>
                  <div className="flex items-center gap-2">
                    {r.status === 'REWARDED' && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200/70">
                        {r.discountApplied ? '10% Discount Redeemed' : '10% Off Next Cycle'}
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">How referral status works:</span>{' '}
            <span className="font-medium text-slate-700">PENDING</span> while the referred store is still on a free/starter plan and not live yet;{' '}
            <span className="font-medium text-slate-700">APPROVED</span> once their store goes live;{' '}
            <span className="font-medium text-emerald-700">REWARDED</span> once they upgrade to a paid plan (unlocking{' '}
            <span className="font-semibold">10% off</span> your next billing cycle).
          </div>
        </div>
      </div>
    </div>
  );
};
