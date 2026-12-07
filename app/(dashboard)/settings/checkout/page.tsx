'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/src/lib/axios';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Globe,
  Code2,
  ShieldCheck,
  Save,
  AlertTriangle,
  BarChart3,
  Loader2,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';

interface CheckoutSettingsData {
  id?: string;
  storeId: string;
  checkoutEnabled: boolean;
  checkoutMode: 'HOSTED' | 'HEADLESS';
  checkoutDomain: string | null;
  allowGuestCheckout: boolean;
  requirePhone: boolean;
  allowCod: boolean;
  allowCoupons: boolean;
  requireShippingAddress: boolean;
  requireBillingAddress: boolean;
  settings: {
    sessionTtlMinutes?: number;
    reserveInventory?: boolean;
    thankYouMessage?: string;
    supportEmail?: string;
    brandAccentColor?: string;
  };
  storeSummary?: {
    id: string;
    name: string;
    slug: string;
    currency: string;
    paymentRazorpayActive?: boolean;
    paymentStripeActive?: boolean;
    paymentCodActive?: boolean;
  };
}

interface CheckoutAnalyticsData {
  totalSessions: number;
  completedSessions: number;
  expiredSessions: number;
  conversionRate: number;
  hostedCount: number;
  headlessCount: number;
  funnel: Array<{ event: string; count: number }>;
}

export default function CheckoutSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const [form, setForm] = useState<CheckoutSettingsData>({
    storeId: '',
    checkoutEnabled: true,
    checkoutMode: 'HOSTED',
    checkoutDomain: '',
    allowGuestCheckout: true,
    requirePhone: true,
    allowCod: true,
    allowCoupons: true,
    requireShippingAddress: true,
    requireBillingAddress: false,
    settings: {
      sessionTtlMinutes: 60,
      reserveInventory: true,
      thankYouMessage: 'Thank you for your order! We are preparing it for dispatch.',
      supportEmail: '',
      brandAccentColor: '#0F172A',
    },
  });

  const [analytics, setAnalytics] = useState<CheckoutAnalyticsData | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [settingsRes, analyticsRes] = await Promise.all([
          apiClient.get('/checkout-settings'),
          apiClient.get('/checkout-settings/analytics').catch(() => null),
        ]);

        if (mounted && settingsRes.data?.data) {
          const d = settingsRes.data.data;
          setForm({
            ...d,
            checkoutDomain: d.checkoutDomain || '',
            settings: {
              sessionTtlMinutes: 60,
              reserveInventory: true,
              thankYouMessage: 'Thank you for your order! We are preparing it for dispatch.',
              supportEmail: '',
              brandAccentColor: '#0F172A',
              ...(d.settings || {}),
            },
          });
        }
        if (mounted && analyticsRes?.data?.data) {
          setAnalytics(analyticsRes.data.data);
        }
      } catch (err: any) {
        if (mounted) {
          setErrorMsg(err?.response?.data?.error?.message || 'Failed to load checkout settings.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSavedBanner(false);
    try {
      const payload = {
        checkoutEnabled: form.checkoutEnabled,
        checkoutMode: form.checkoutMode,
        checkoutDomain: form.checkoutDomain?.trim() || null,
        allowGuestCheckout: form.allowGuestCheckout,
        requirePhone: form.requirePhone,
        allowCod: form.allowCod,
        allowCoupons: form.allowCoupons,
        requireShippingAddress: form.requireShippingAddress,
        requireBillingAddress: form.requireBillingAddress,
        settings: {
          sessionTtlMinutes: Number(form.settings.sessionTtlMinutes) || 60,
          reserveInventory: Boolean(form.settings.reserveInventory),
          thankYouMessage: form.settings.thankYouMessage || '',
          supportEmail: form.settings.supportEmail || '',
          brandAccentColor: form.settings.brandAccentColor || '#0F172A',
        },
      };
      const res = await apiClient.put('/checkout-settings', payload);
      if (res.data?.data) {
        setForm((prev) => ({
          ...prev,
          ...res.data.data,
          checkoutDomain: res.data.data.checkoutDomain || '',
        }));
      }
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error?.message || 'Failed to save checkout settings.');
    } finally {
      setSaving(false);
    }
  };

  const headlessSnippet = `// Create a Storefront Checkout Session
const res = await fetch('http://localhost:5001/api/v1/storefront/checkout-sessions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-store-id': '${form.storeId || 'YOUR_STORE_ID'}'
  },
  body: JSON.stringify({ cart_id: 'YOUR_CART_TOKEN' })
});
const { data } = await res.json();
// data.checkout_token -> Use in Storefront Checkout APIs`;

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(headlessSnippet);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-slate-900" />
          <span>Loading Unified Checkout configuration...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <button
            type="button"
            onClick={() => router.push('/settings')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Settings</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <CreditCard className="w-7 h-7 text-slate-900" />
            <span>Unified Checkout Settings</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure miordr&apos;s centralized, template-independent checkout experience or enable Headless Storefront APIs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
              form.checkoutEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {form.checkoutEnabled ? 'Checkout Active' : 'Checkout Disabled'}
          </span>
          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-[#00E5FF]">
            {form.checkoutMode} MODE
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {savedBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Checkout settings saved and applied immediately across all storefronts.</span>
        </div>
      )}

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Checkout Sessions
            </span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.totalSessions}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Completed Orders
            </span>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{analytics.completedSessions}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Conversion Rate
            </span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.conversionRate}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Hosted / Headless
            </span>
            <p className="text-lg font-bold text-slate-900 mt-1.5">
              {analytics.hostedCount} <span className="text-slate-400 text-sm">/</span> {analytics.headlessCount}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Global Enable/Disable */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-slate-900" />
                <span>Checkout Availability</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Control whether customers can initiate new checkout sessions. Disabling checkout blocks new attempts without deleting carts or existing orders.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={form.checkoutEnabled}
                onChange={(e) => setForm({ ...form, checkoutEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900" />
            </label>
          </div>
        </div>

        {/* Checkout Experience Mode */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-slate-900" />
              <span>Checkout Experience Mode</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Choose between miordr&apos;s centralized Hosted Checkout UI or a custom Headless frontend powered by Storefront APIs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setForm({ ...form, checkoutMode: 'HOSTED' })}
              className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                form.checkoutMode === 'HOSTED'
                  ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-2 font-bold text-sm text-slate-900">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  miordr Hosted Checkout
                </span>
                {form.checkoutMode === 'HOSTED' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-[#00E5FF]">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                All storefront templates redirect customers to miordr&apos;s centralized Checkout Summary & Payment application. Zero template duplication.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setForm({ ...form, checkoutMode: 'HEADLESS' })}
              className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                form.checkoutMode === 'HEADLESS'
                  ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-2 font-bold text-sm text-slate-900">
                  <Code2 className="w-4 h-4 text-emerald-600" />
                  Custom Frontend (Headless)
                </span>
                {form.checkoutMode === 'HEADLESS' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-[#00E5FF]">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hosted checkout UI is disabled. Build your own checkout UI using versioned Storefront APIs while miordr handles pricing, payments, and orders.
              </p>
            </button>
          </div>

          {form.checkoutMode === 'HOSTED' && (
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Custom Hosted Checkout Domain (Optional)
              </label>
              <input
                type="text"
                value={form.checkoutDomain || ''}
                onChange={(e) => setForm({ ...form, checkoutDomain: e.target.value })}
                placeholder="e.g. https://checkout.yourstore.com (defaults to miordr checkout)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              />
            </div>
          )}

          {form.checkoutMode === 'HEADLESS' && (
            <div className="p-4 rounded-xl bg-slate-900 text-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00E5FF] flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5" />
                  Storefront Checkout API Quickstart
                </span>
                <button
                  type="button"
                  onClick={copySnippet}
                  className="text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="text-[11px] font-mono overflow-x-auto text-slate-300 leading-relaxed">
                {headlessSnippet}
              </pre>
            </div>
          )}
        </div>

        {/* Customer & Checkout Rules */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Customer, Address & Payment Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                key: 'allowGuestCheckout' as const,
                label: 'Allow Guest Checkout',
                desc: 'Customers can place orders without creating an account.',
              },
              {
                key: 'requirePhone' as const,
                label: 'Require Phone Number',
                desc: 'Mandatory phone number for delivery & OTP updates.',
              },
              {
                key: 'allowCod' as const,
                label: 'Allow Cash on Delivery (COD)',
                desc: 'Enable COD as an eligible payment method at checkout.',
              },
              {
                key: 'allowCoupons' as const,
                label: 'Allow Coupon Codes',
                desc: 'Show coupon input and allow promotional discounts.',
              },
              {
                key: 'requireShippingAddress' as const,
                label: 'Require Shipping Address',
                desc: 'Capture full delivery address before payment.',
              },
              {
                key: 'requireBillingAddress' as const,
                label: 'Require Separate Billing Address',
                desc: 'Require billing address validation (can match shipping).',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 p-4 rounded-xl border border-slate-200 hover:bg-slate-50/60 cursor-pointer"
              >
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">{item.label}</span>
                  <span className="text-xs text-slate-500">{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(form[item.key])}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Session & Inventory Policy */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-slate-900" />
            <span>Session & Inventory Preferences</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Checkout Session Expiration (Minutes)
              </label>
              <input
                type="number"
                min={10}
                max={1440}
                value={form.settings.sessionTtlMinutes ?? 60}
                onChange={(e) =>
                  setForm({
                    ...form,
                    settings: { ...form.settings, sessionTtlMinutes: Number(e.target.value) },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Checkout Support Email
              </label>
              <input
                type="email"
                value={form.settings.supportEmail || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    settings: { ...form.settings, supportEmail: e.target.value },
                  })
                }
                placeholder="support@yourstore.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Order Confirmation Message
              </label>
              <input
                type="text"
                value={form.settings.thankYouMessage || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    settings: { ...form.settings, thankYouMessage: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <a
            href={process.env.NEXT_PUBLIC_CHECKOUT_URL || 'http://localhost:3003'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Centralized Checkout App</span>
          </a>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-black text-[#00E5FF] text-sm font-bold shadow-sm flex items-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Checkout Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
