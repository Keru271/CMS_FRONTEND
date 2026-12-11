'use client';

import React, { useEffect, useState } from 'react';
import { Megaphone, Eye, Save, RefreshCw } from 'lucide-react';
import { ThemeConfigData } from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import { SwipeToast } from '@/src/components/ui/SwipeToast';

const BANNER_FORMATS = [
  { id: 'MODAL', label: 'Entrance Modal', desc: 'Prominent popup dialog on visit' },
  { id: 'BANNER', label: 'Top Banner Bar', desc: 'Sticky announcement bar at top' },
  { id: 'BOTH', label: 'Banner & Modal', desc: 'Display both formats together' },
] as const;

const BANNER_THEMES = [
  { id: 'indigo', name: 'Royal Indigo', color: '#6366f1', hex: '#4f46e5' },
  { id: 'emerald', name: 'Emerald Forest', color: '#10b981', hex: '#059669' },
  { id: 'amber', name: 'Warm Amber', color: '#f59e0b', hex: '#d97706' },
  { id: 'rose', name: 'Vibrant Rose', color: '#f43f5e', hex: '#e11d48' },
  { id: 'dark', name: 'Midnight Dark', color: '#0f172a', hex: '#0f172a' },
] as const;

export const NotificationBannerStudio: React.FC = () => {
  const [themeConfig, setThemeConfig] = useState<ThemeConfigData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadTheme = async () => {
    setIsLoading(true);
    try {
      const data = await cmsService.getStoreTheme();
      setThemeConfig(data);
    } catch (err) {
      console.error('Failed to load notification banner settings:', err);
      setToast({ text: 'Failed to load notification banner settings.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  const handleConfigChange = (key: keyof ThemeConfigData, value: any) => {
    setThemeConfig((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async () => {
    if (!themeConfig) return;
    setIsSaving(true);
    try {
      const updated = await cmsService.updateStoreTheme(themeConfig);
      setThemeConfig(updated);
      setToast({ text: 'Notification banner saved & published to storefront!', type: 'success' });
    } catch (err: any) {
      setToast({
        text: err?.response?.data?.message || 'Failed to save notification banner.',
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const accentHex =
    BANNER_THEMES.find((t) => t.id === (themeConfig?.notificationBannerTheme || 'indigo'))?.hex ||
    '#4f46e5';

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-4">
        <div className="h-24 rounded-3xl bg-slate-100 dark:bg-accent/40 animate-pulse" />
        <div className="h-96 rounded-3xl bg-slate-100 dark:bg-accent/40 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 pb-16">
      {toast && (
        <SwipeToast
          open={!!toast}
          type={toast.type}
          title={toast.type === 'success' ? 'Saved' : 'Error'}
          description={toast.text}
          onClose={() => setToast(null)}
          duration={4000}
        />
      )}

      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-foreground">
              Notification Banner & Announcement
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Configure sticky top announcement bars and entrance popup modals for your storefront.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || !themeConfig}
          className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? 'Publishing...' : 'Save & Publish Banner'}</span>
        </button>
      </div>

      {themeConfig && (
        <div className="space-y-6">
          {/* Master Activation & Configuration Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-foreground">
                  Storefront Notification & Announcement
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Display popup entrance modals or sticky top banners to storefront visitors.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(themeConfig.notificationBannerEnabled)}
                  onChange={(e) =>
                    handleConfigChange('notificationBannerEnabled', e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>

            {/* Display Format Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-border">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Display Format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {BANNER_FORMATS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => handleConfigChange('notificationBannerType', fmt.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      (themeConfig.notificationBannerType || 'MODAL') === fmt.id
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-border hover:border-slate-300 bg-slate-50/50 dark:bg-accent/30 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="block text-xs font-black">{fmt.label}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {fmt.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Theme Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Visual Theme Accent
              </label>
              <div className="flex flex-wrap gap-2.5">
                {BANNER_THEMES.map((thm) => {
                  const isSel = (themeConfig.notificationBannerTheme || 'indigo') === thm.id;
                  return (
                    <button
                      key={thm.id}
                      type="button"
                      onClick={() => handleConfigChange('notificationBannerTheme', thm.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        isSel
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500'
                          : 'border-slate-200 dark:border-border hover:bg-slate-50 dark:hover:bg-accent text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: thm.color }}
                      />
                      <span>{thm.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-border">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Badge Tag / Pill
                </label>
                <input
                  type="text"
                  value={themeConfig.notificationBannerBadge || ''}
                  onChange={(e) => handleConfigChange('notificationBannerBadge', e.target.value)}
                  placeholder="e.g. Special Offer, Limited Time, News"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Notification Title
                </label>
                <input
                  type="text"
                  value={themeConfig.notificationBannerTitle || ''}
                  onChange={(e) => handleConfigChange('notificationBannerTitle', e.target.value)}
                  placeholder="e.g. Special Spring Sale is Live!"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Message Content
              </label>
              <textarea
                rows={3}
                value={themeConfig.notificationBannerMessage || ''}
                onChange={(e) => handleConfigChange('notificationBannerMessage', e.target.value)}
                placeholder="e.g. Enjoy up to 25% off all catalog items with code SPRING25 at checkout. Free shipping on orders over ₹999."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  CTA Button Text (Optional)
                </label>
                <input
                  type="text"
                  value={themeConfig.notificationBannerButtonText || ''}
                  onChange={(e) => handleConfigChange('notificationBannerButtonText', e.target.value)}
                  placeholder="e.g. Shop Now, Claim Offer"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  CTA Button Link / URL
                </label>
                <input
                  type="text"
                  value={themeConfig.notificationBannerButtonLink || ''}
                  onChange={(e) => handleConfigChange('notificationBannerButtonLink', e.target.value)}
                  placeholder="e.g. /products, /categories/sale, https://..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* Live Simulation Card */}
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-accent/40 border border-slate-200/80 dark:border-border space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-indigo-600" />
                <span>Interactive Storefront Preview</span>
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-accent text-slate-700 dark:text-slate-300">
                {themeConfig.notificationBannerEnabled ? 'Active in Storefront' : 'Currently Hidden'}
              </span>
            </div>

            {['BANNER', 'BOTH'].includes(themeConfig.notificationBannerType || 'MODAL') && (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-border shadow-xs">
                <div className="bg-slate-900 text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
                  Top Announcement Bar Preview
                </div>
                <div
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-white text-xs font-medium"
                  style={{ backgroundColor: accentHex }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {themeConfig.notificationBannerBadge && (
                      <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-wide">
                        {themeConfig.notificationBannerBadge}
                      </span>
                    )}
                    <span className="font-bold truncate">
                      {themeConfig.notificationBannerTitle || 'Store Announcement'}
                    </span>
                    {themeConfig.notificationBannerMessage && (
                      <span className="text-white/80 text-[11px] hidden sm:inline truncate">
                        — {themeConfig.notificationBannerMessage}
                      </span>
                    )}
                  </div>
                  {themeConfig.notificationBannerButtonText && (
                    <span className="px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-bold shrink-0">
                      {themeConfig.notificationBannerButtonText}
                    </span>
                  )}
                </div>
              </div>
            )}

            {['MODAL', 'BOTH'].includes(themeConfig.notificationBannerType || 'MODAL') && (
              <div className="rounded-2xl border border-slate-200 dark:border-border bg-white dark:bg-card p-5 shadow-sm space-y-3 max-w-md mx-auto text-center">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Entrance Popup Modal Preview
                </div>
                {themeConfig.notificationBannerBadge && (
                  <div className="inline-block px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    {themeConfig.notificationBannerBadge}
                  </div>
                )}
                <h4 className="text-base font-black text-slate-900 dark:text-foreground">
                  {themeConfig.notificationBannerTitle || 'Exclusive Offer for You'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {themeConfig.notificationBannerMessage ||
                    'Welcome to our store! Discover our curated collections and enjoy complimentary delivery on all qualifying purchases today.'}
                </p>
                <div className="pt-2 flex items-center justify-center gap-2">
                  {themeConfig.notificationBannerButtonText && (
                    <div
                      className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-xs"
                      style={{ backgroundColor: accentHex }}
                    >
                      {themeConfig.notificationBannerButtonText}
                    </div>
                  )}
                  <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-border text-xs font-bold text-slate-500">
                    Dismiss
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
