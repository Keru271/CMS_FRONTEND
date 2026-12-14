'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { CMSProvider, useCMSContext } from '@/src/context/CMSContext';
import { cmsService } from '@/src/services/cmsService';
import { MigrationCenterStudio } from '@/src/components/cms/MigrationCenterStudio';
import { StoreSetupData, StoreTemplate } from '@/src/types';
import {
  Sparkles,
  ArrowRightLeft,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Store,
  Rocket,
  AlertCircle,
} from 'lucide-react';

const COUNTRIES = [
  { code: 'IN', name: 'India', currency: 'INR', timezone: 'Asia/Kolkata' },
  { code: 'US', name: 'United States', currency: 'USD', timezone: 'America/New_York' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', timezone: 'Europe/London' },
  { code: 'CA', name: 'Canada', currency: 'CAD', timezone: 'America/Toronto' },
  { code: 'AU', name: 'Australia', currency: 'AUD', timezone: 'Australia/Sydney' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', timezone: 'Asia/Dubai' },
  { code: 'SG', name: 'Singapore', currency: 'SGD', timezone: 'Asia/Singapore' },
];

function StoreOriginFlow() {
  const router = useRouter();
  let setMerchantData: any = null;
  try {
    const cmsCtx = useCMSContext();
    setMerchantData = cmsCtx.setMerchantData;
  } catch {}

  const [canAccess, setCanAccess] = useState<boolean | null>(null);
  const [mode, setMode] = useState<'choose' | 'migrate'>('choose');
  const [step, setStep] = useState<1 | 2>(1);
  const [templates, setTemplates] = useState<StoreTemplate[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFromAgency, setIsFromAgency] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('from') === 'agency' || sessionStorage.getItem('miordr_from_agency') === '1') {
        sessionStorage.setItem('miordr_from_agency', '1');
        setIsFromAgency(true);
      }
    }
  }, []);

  const [storeForm, setStoreForm] = useState({
    storeName: '',
    slug: '',
    tagline: '',
    agencyKey: '',
    country: 'India',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    language: 'en',
    contactEmail: '',
    contactPhone: '',
    addressCity: '',
    addressState: '',
    theme: 'funo',
  });

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        if (!token) {
          router.replace('/login');
          return;
        }

        const dbUser = await cmsService.getCurrentUser();
        if (dbUser && dbUser.onboardingCompleted === true) {
          router.replace('/dashboard');
          return;
        }

        if (isMounted) {
          if (dbUser?.email) {
            setStoreForm((prev) => ({
              ...prev,
              contactEmail: prev.contactEmail || dbUser.email,
            }));
          }
          setCanAccess(true);
        }
      } catch {
        if (isMounted) setCanAccess(true);
      }

      cmsService
        .getStoreTemplates()
        .then((data) => {
          if (!isMounted || !data?.length) return;
          setTemplates(data);
          setStoreForm((prev) => ({
            ...prev,
            theme: prev.theme || data[0].slug || 'funo',
          }));
        })
        .catch(() => {});
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleStoreNameChange = (value: string) => {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setStoreForm((prev) => ({
      ...prev,
      storeName: value,
      slug: prev.slug ? prev.slug : slug,
    }));
  };

  const handleCountryChange = (countryName: string) => {
    const found = COUNTRIES.find((c) => c.name === countryName);
    setStoreForm((prev) => ({
      ...prev,
      country: countryName,
      currency: found ? found.currency : prev.currency,
      timezone: found ? found.timezone : prev.timezone,
    }));
  };

  const handleCompleteMigrationSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeForm.storeName.trim() || !storeForm.slug.trim() || !storeForm.contactEmail.trim()) {
      setErrorMsg('Please fill in Store Name, Store URL Slug, and Contact Email.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const storePayload: StoreSetupData = {
        name: storeForm.storeName.trim(),
        slug: storeForm.slug.trim(),
        description: storeForm.tagline.trim(),
        currency: storeForm.currency,
        language: storeForm.language,
        timezone: storeForm.timezone,
        contactEmail: storeForm.contactEmail.trim(),
        contactPhone: storeForm.contactPhone.trim(),
        addressCity: storeForm.addressCity.trim(),
        addressState: storeForm.addressState.trim(),
        addressCountry: storeForm.country,
        logo: null,
        activeTemplateSlug: storeForm.theme || 'funo',
        ...(storeForm.agencyKey.trim() ? { agencyKey: storeForm.agencyKey.trim().toUpperCase() } : {}),
      } as any;

      const savedStore = await cmsService.updateStoreSetup(storePayload);
      if (storeForm.theme) {
        await cmsService.publishTemplate(storeForm.theme).catch(() => {});
      }
      await cmsService.completeOnboarding();

      const session = cmsService.getMerchantSession();
      if (session) {
        const updatedSession = {
          ...session,
          merchant: {
            ...session.merchant,
            onboardingCompleted: true,
          },
          store: {
            id: savedStore.id || session.store?.id || 'store_default',
            slug: savedStore.slug || storeForm.slug,
            storeName: savedStore.name || storeForm.storeName,
            currency: savedStore.currency || storeForm.currency,
            tagline: savedStore.description || storeForm.tagline,
            category: 'General',
            status: 'ACTIVE' as const,
            supportEmail: savedStore.contactEmail || storeForm.contactEmail,
            supportPhone: savedStore.contactPhone || storeForm.contactPhone,
          },
        };
        cmsService.saveMerchantSession(updatedSession);
        if (setMerchantData) setMerchantData(updatedSession);
      }

      router.push('/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Failed to save store details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (canAccess === null) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
          <span className="text-xs font-mono font-semibold text-zinc-600 tracking-wide animate-pulse">
            Checking Setup Status...
          </span>
        </div>
      </div>
    );
  }

  if (mode === 'choose') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-slate-900">How would you like to set up your store?</h1>
            <p className="text-sm text-slate-600">
              Choose whether you are launching a brand-new store or migrating an existing store from another platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => router.push('/onboarding')}
              className="text-left bg-white border-2 border-slate-200 hover:border-indigo-600 rounded-2xl p-6 space-y-4 transition shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">Start a New Store</h2>
                <p className="text-sm text-slate-600">
                  Launch a brand-new store from scratch with guided brand identity, regional settings, and storefront themes.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                Continue with New Store Setup
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('migrate');
                setStep(1);
              }}
              className="text-left bg-white border-2 border-slate-200 hover:border-emerald-600 rounded-2xl p-6 space-y-4 transition shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ArrowRightLeft className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">Already Exist on Another Platform</h2>
                <p className="text-sm text-slate-600">
                  Migrate products, customers, and orders from Shopify, WooCommerce, Wix, or CSV using API credentials or file upload.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                Migrate Existing Store
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Stepper Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step === 2 ? setStep(1) : setMode('choose'))}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg inline-flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <div className="flex items-center gap-3 text-sm">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium ${
                  step === 1 ? 'bg-indigo-600 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {step > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1.'}
                Step 1: Migrate Data
              </span>
              <span className="text-slate-400">→</span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium ${
                  step === 2 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                2. Step 2: Store Details
              </span>
            </div>
          </div>

          {step === 1 && (
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5 hover:bg-indigo-700"
            >
              Next: Store Details
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Step 1: Migration Center */}
        {step === 1 && <MigrationCenterStudio />}

        {/* Step 2: Necessary Store Details Form */}
        {step === 2 && (
          <form
            onSubmit={handleCompleteMigrationSetup}
            className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm"
          >
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-5 h-5 text-indigo-600" />
                Step 2: Complete Necessary Store Details
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Provide your store identity, region, currency, and contact details to launch your migrated store.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Store Name *</label>
                <input
                  type="text"
                  value={storeForm.storeName}
                  onChange={(e) => handleStoreNameChange(e.target.value)}
                  placeholder="Acme Store"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Store URL Slug *</label>
                <input
                  type="text"
                  value={storeForm.slug}
                  onChange={(e) => setStoreForm({ ...storeForm, slug: e.target.value })}
                  placeholder="acme-store"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Tagline / Description</label>
                <input
                  type="text"
                  value={storeForm.tagline}
                  onChange={(e) => setStoreForm({ ...storeForm, tagline: e.target.value })}
                  placeholder="Quality products delivered to your door"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              {isFromAgency && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Agency Partner Key</label>
                  <input
                    type="text"
                    value={storeForm.agencyKey}
                    onChange={(e) => setStoreForm({ ...storeForm, agencyKey: e.target.value.toUpperCase() })}
                    placeholder="e.g. MIORDR-AG-XXXXXX"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Built by a Miordr Agency Partner? Paste their key here (+20% agency plan pricing applies).
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
                <select
                  value={storeForm.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
                <select
                  value={storeForm.currency}
                  onChange={(e) => setStoreForm({ ...storeForm, currency: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AED">AED</option>
                  <option value="CAD">CAD</option>
                  <option value="AUD">AUD</option>
                  <option value="SGD">SGD</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Support Email *</label>
                <input
                  type="email"
                  value={storeForm.contactEmail}
                  onChange={(e) => setStoreForm({ ...storeForm, contactEmail: e.target.value })}
                  placeholder="support@yourstore.com"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Support Phone</label>
                <input
                  type="text"
                  value={storeForm.contactPhone}
                  onChange={(e) => setStoreForm({ ...storeForm, contactPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={storeForm.addressCity}
                  onChange={(e) => setStoreForm({ ...storeForm, addressCity: e.target.value })}
                  placeholder="Mumbai"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">State / Province</label>
                <input
                  type="text"
                  value={storeForm.addressState}
                  onChange={(e) => setStoreForm({ ...storeForm, addressState: e.target.value })}
                  placeholder="Maharashtra"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              {templates.length > 0 && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Storefront Theme</label>
                  <select
                    value={storeForm.theme}
                    onChange={(e) => setStoreForm({ ...storeForm, theme: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {templates.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Back to Migration
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                {isSubmitting ? 'Launching Store...' : 'Launch Migrated Store'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ChooseOnboardingPage() {
  return (
    <CMSProvider>
      <Suspense
        fallback={
          <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
          </div>
        }
      >
        <StoreOriginFlow />
      </Suspense>
    </CMSProvider>
  );
}
