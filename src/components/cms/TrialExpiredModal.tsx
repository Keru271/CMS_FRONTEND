'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Clock, CreditCard, LogOut, Package, Sparkles, ArrowRight } from 'lucide-react';
import { useCMSContext } from '@/src/context/CMSContext';

interface TrialExpiredModalProps {
  trialEndsAt?: string | null;
  onRefresh?: () => void;
}

export const TrialExpiredModal: React.FC<TrialExpiredModalProps> = ({
  trialEndsAt,
  onRefresh,
}) => {
  const router = useRouter();
  const { merchantData, handleLogout } = useCMSContext();
  const storeName = merchantData?.store?.storeName || 'Your Store';

  const formattedEndDate = trialEndsAt
    ? new Date(trialEndsAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] shadow-2xl overflow-hidden">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50">
              Trial Expired
            </span>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Your 1-Month Free Trial Has Ended
            </h2>

            <p className="text-sm text-slate-600 dark:text-[#98989D] leading-relaxed max-w-md">
              The 1-month free trial for <strong className="text-slate-900 dark:text-white">{storeName}</strong>
              {formattedEndDate ? ` ended on ${formattedEndDate}` : ' has expired'}.
              Subscribe to the Starter plan to restore dashboard access.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#141416] border border-slate-200 dark:border-[#2C2C2E] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-[#00E5FF]" />
                <span>Starter Plan</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">₹600</span>
                <span className="text-xs text-slate-500 dark:text-[#98989D]"> / month</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#98989D]">
              <Package className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Includes up to <strong className="text-slate-900 dark:text-white">50 products</strong> and full dashboard access</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => router.push('/billing')}
              className="w-full py-3 px-4 rounded-xl bg-sky-600 dark:bg-[#00E5FF] text-white dark:text-[#121212] font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-90 transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Go to Billing &amp; Subscribe (₹600/mo)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-[#2C2C2E] text-slate-700 dark:text-[#D1D1D6] hover:bg-slate-50 dark:hover:bg-[#2C2C2E]/50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Check Payment Status
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-[#2C2C2E] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
