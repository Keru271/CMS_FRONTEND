'use client';
import { getStorefrontUrl } from '@/src/utils/storefront';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Store,
  Check,
  Globe,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Sparkles,
  Rocket,
  Sun,
  Moon,
} from 'lucide-react';
import { MerchantOnboardingData } from '@/src/types';
import { useCMS } from '@/src/context/CMSContext';
import { useTranslation } from '@/src/context/LanguageContext';
import { useTheme } from '@/src/context/ThemeContext';
import { LiveNotificationCenter } from '@/src/components/cms/LiveNotificationCenter';

interface AdminHeaderProps {
  onSearch?: (query: string) => void;
  onOpenSpotlight?: () => void;
  onAddProduct?: () => void;
  merchantData?: MerchantOnboardingData | null;
  onLogout?: () => void;
  onToggleMobileSidebar?: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onSearch,
  onOpenSpotlight,
  onAddProduct,
  merchantData,
  onLogout,
  onToggleMobileSidebar,
}) => {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const {
    stores,
    activeStore,
    switchActiveStore,
    setIsCreateStoreModalOpen,
    storeStatus,
    setIsGoLiveModalOpen,
  } = useCMS();
  const { t, language, setLanguage, languages, currentLanguageOption } = useTranslation();

  const [isStoreMenuOpen, setIsStoreMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [storeFilterQuery, setStoreFilterQuery] = useState('');
  const [switchingStoreId, setSwitchingStoreId] = useState<string | null>(null);

  const storeMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const currentStoreName = activeStore?.name || merchantData?.store?.storeName || 'My Store';
  const currentCurrency = activeStore?.currency || merchantData?.store?.currency || 'USD';
  const liveStorefrontUrl = getStorefrontUrl(activeStore);

  const currentStage = (activeStore?.status || storeStatus || 'PENDING').toUpperCase();
  const isStoreLive = currentStage === 'ACTIVE' || currentStage === 'LIVE';

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (storeMenuRef.current && !storeMenuRef.current.contains(e.target as Node)) {
        setIsStoreMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectStore = async (storeId: string) => {
    if (activeStore?.id === storeId) {
      setIsStoreMenuOpen(false);
      return;
    }
    setSwitchingStoreId(storeId);
    try {
      await switchActiveStore(storeId);
    } finally {
      setSwitchingStoreId(null);
      setIsStoreMenuOpen(false);
    }
  };

  const filteredStores = stores.filter(
    (st) =>
      (st.name || '').toLowerCase().includes(storeFilterQuery.toLowerCase()) ||
      (st.slug || '').toLowerCase().includes(storeFilterQuery.toLowerCase()),
  );

  return (
    <header className="px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2 lg:gap-3 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md sticky top-0 z-30 border-b border-slate-200 dark:border-[#2C2C2E] min-w-0">
      {/* Left Store Selector Dropdown */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0" ref={storeMenuRef}>
        {/* Mobile Menu Drawer Toggle Button */}
        <button
          onClick={onToggleMobileSidebar}
          className="p-1.5 rounded-xl border border-slate-200 dark:border-[#2C2C2E] bg-slate-50 dark:bg-[#1E1E1E] text-slate-600 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white md:hidden transition-colors cursor-pointer shrink-0"
          aria-label="Open Navigation Drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Store Selector Pill */}
        <div className="relative shrink-0">
          <button
            onClick={() => setIsStoreMenuOpen(!isStoreMenuOpen)}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] text-slate-800 dark:text-white hover:border-sky-500 dark:hover:border-[#00E5FF]/60 transition-all text-xs font-semibold max-w-[120px] sm:max-w-[160px] md:max-w-[190px] lg:max-w-[220px] truncate cursor-pointer shadow-2xs"
          >
            <div
              className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${isStoreLive
                  ? 'bg-emerald-500 dark:bg-[#32D74B]'
                  : 'bg-amber-500'
                }`}
            />
            <span className="truncate">{currentStoreName}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 dark:text-[#98989D] shrink-0 transition-transform ${isStoreMenuOpen ? 'rotate-180 text-sky-600 dark:text-[#00E5FF]' : ''
                }`}
            />
          </button>

          {/* Store Dropdown Menu */}
          {isStoreMenuOpen && (
            <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="p-2 border-b border-slate-200 dark:border-[#2C2C2E] flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 dark:text-[#98989D] uppercase tracking-wider">
                  {t('header.select_active_store', 'Select Active Store')}
                </span>
                <button
                  onClick={() => {
                    setIsStoreMenuOpen(false);
                    setIsCreateStoreModalOpen(true);
                  }}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('header.create_store', 'Create Store')}</span>
                </button>
              </div>

              {/* Search Stores */}
              {stores.length > 3 && (
                <div className="p-2">
                  <input
                    type="text"
                    placeholder={t('header.search_stores', 'Search stores...')}
                    value={storeFilterQuery}
                    onChange={(e) => setStoreFilterQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#2C2C2E] rounded-xl px-2.5 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-[#00E5FF]"
                  />
                </div>
              )}

              {/* Stores List */}
              <div className="max-h-48 overflow-y-auto space-y-1 py-1">
                {filteredStores.map((st) => {
                  const isSelected = activeStore?.id === st.id;
                  const isSwitching = switchingStoreId === st.id;
                  const isPending = (st.status || 'PENDING').toUpperCase() === 'PENDING';
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleSelectStore(st.id)}
                      disabled={isSwitching}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer ${isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold'
                          : 'text-slate-700 dark:text-[#98989D] hover:bg-slate-50 dark:hover:bg-[#252525] hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                      <div className="truncate mr-2">
                        <div className="font-medium text-slate-900 dark:text-white truncate">{st.name}</div>
                        <div className="text-[10px] text-slate-400 dark:text-[#98989D] font-mono">/{st.slug}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${isPending
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                              : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            }`}
                        >
                          {isPending ? t('header.stage_pending', 'Pending') : t('header.stage_live', 'Live')}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Storefront Link */}
              <div className="p-2 pt-2 border-t border-slate-200 dark:border-[#2C2C2E]">
                <a
                  href={liveStorefrontUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200 dark:border-[#2C2C2E] text-xs text-slate-600 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white hover:border-sky-500 dark:hover:border-[#00E5FF] transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t('header.open_storefront', 'Open Live Storefront')}</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Store Lifecycle Stage Indicator & Action */}
        {!isStoreLive ? (
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {t('header.stage_pending', 'Pending')}
            </span>
            <button
              onClick={() => setIsGoLiveModalOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer shrink-0"
              title="Inspect Launch Readiness Checklist & Go Live"
            >
              <Rocket className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t('header.go_live', 'Go Live')}</span>
            </button>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsGoLiveModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              title="Store is LIVE. Click to inspect readiness checklist or pause."
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="hidden md:inline">{t('header.stage', 'Stage')}: </span><span>{t('header.stage_live', 'Live')}</span>
            </button>
          </div>
        )}

        {/* Maintenance Mode Status Indicator */}
        {(activeStore as any)?.maintenanceMode && (
          <button
            onClick={() => router.push('/store-setup')}
            className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[11px] font-bold cursor-pointer hover:bg-amber-500/20 transition shrink-0"
            title="Store is currently in Maintenance Mode. Click to configure."
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>{t('header.maintenance_mode', 'Maintenance Mode')}</span>
          </button>
        )}
      </div>

      {/* Right Controls & User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Apple Spotlight Search Trigger (Desktop lg+) */}
        <button
          onClick={onOpenSpotlight}
          type="button"
          className="hidden lg:flex items-center justify-between gap-2 bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] hover:border-indigo-400 dark:hover:border-indigo-500 active:scale-[0.98] rounded-xl px-2.5 sm:px-3 py-1.5 text-xs text-slate-500 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-2xs group w-32 xl:w-48 2xl:w-60 shrink-0"
          title="Search (Ctrl+F or ⌘F)"
        >
          <div className="flex items-center gap-1.5 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors shrink-0" />
            <span className="truncate text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200">
              {t('header.search_short', 'Search...')}
            </span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <kbd className="hidden xl:inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#2C2C2E] text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">
              Ctrl+F
            </kbd>
          </div>
        </button>

        {/* Spotlight Search Trigger Button (Compact < lg) */}
        <button
          onClick={onOpenSpotlight}
          type="button"
          className="lg:hidden p-1.5 rounded-xl bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] text-slate-600 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-2xs shrink-0"
          title="Search (Ctrl+F)"
          aria-label="Open Search"
        >
          <Search className="w-4 h-4 shrink-0" />
        </button>


        {/* Add Product Button (Primary Action) */}
        {onAddProduct && (
          <button
            onClick={onAddProduct}
            className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#00E5FF] dark:hover:bg-[#00b4cc] text-white dark:text-[#121212] font-bold text-xs transition-all shadow-xs cursor-pointer shrink-0"
            title={t('header.add_product', 'Add Product')}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">{t('header.add_product', 'Add Product')}</span>
          </button>
        )}

        {/* Live Store Notifications & Audio Alerts */}
        <LiveNotificationCenter />

        {/* Language Selector */}
        <div className="relative shrink-0" ref={langMenuRef}>
          <button
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="p-1.5 sm:px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] text-slate-700 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white transition-all text-xs font-medium flex items-center gap-1 cursor-pointer shadow-2xs"
            title={t('header.language', 'Language')}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span className="hidden 2xl:inline uppercase text-[11px] font-bold">
              {currentLanguageOption?.code || 'EN'}
            </span>
          </button>

          {isLangMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-slate-500 dark:text-[#98989D] tracking-wider border-b border-slate-200 dark:border-[#2C2C2E]">
                {t('header.language', 'Language')}
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5 py-1">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code as any);
                      setIsLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between cursor-pointer ${language === lang.code
                        ? 'bg-sky-50 dark:bg-[#00E5FF]/10 text-sky-600 dark:text-[#00E5FF] font-bold'
                        : 'text-slate-700 dark:text-[#98989D] hover:bg-slate-50 dark:hover:bg-[#252525] hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    <span>{lang.nativeName || lang.name}</span>
                    {language === lang.code && <Check className="w-3.5 h-3.5 text-sky-600 dark:text-[#00E5FF]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme Mode Toggle (Light / Dark) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 sm:px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] text-slate-700 dark:text-[#98989D] hover:text-slate-900 dark:hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
          title={isDark ? t('header.light_mode', 'Light') : t('header.dark_mode', 'Dark')}
          aria-label="Toggle Theme Mode"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="hidden 2xl:inline text-[11px] font-semibold">{t('header.light_mode', 'Light')}</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-sky-600 dark:text-[#00E5FF] shrink-0" />
              <span className="hidden 2xl:inline text-[11px] font-semibold">{t('header.dark_mode', 'Dark')}</span>
            </>
          )}
        </button>

        {/* User Profile Menu */}
        <div className="relative shrink-0" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 p-1 sm:px-2 sm:py-1 rounded-xl bg-slate-50 dark:bg-[#1E1E1E] border border-slate-300 dark:border-[#2C2C2E] text-slate-800 dark:text-white hover:border-slate-500 dark:hover:border-[#00E5FF]/60 transition-all cursor-pointer shadow-2xs"
          >
            <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#00E5FF]/20 border border-slate-300 dark:border-[#00E5FF]/40 text-slate-800 dark:text-[#00E5FF] flex items-center justify-center font-mono font-bold text-xs shrink-0">
              {(merchantData?.merchant?.firstName || 'M')[0].toUpperCase()}
            </div>
            <span className="hidden xl:inline text-xs font-semibold max-w-[90px] truncate">
              {merchantData?.merchant?.firstName || 'Merchant'}
            </span>
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="p-2 border-b border-slate-200 dark:border-[#2C2C2E]">
                <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                  {merchantData?.merchant
                    ? `${merchantData.merchant.firstName || ''} ${merchantData.merchant.lastName || ''}`.trim() || 'Store Owner'
                    : 'Store Owner'}
                </div>
                <div className="text-xs text-slate-500 dark:text-[#98989D] truncate">
                  {merchantData?.merchant?.email || 'owner@store.com'}
                </div>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-[#00E5FF]/10 text-slate-800 dark:text-[#00E5FF] border border-slate-200 dark:border-[#00E5FF]/30">
                  {merchantData?.merchant?.role || 'OWNER'}
                </span>
              </div>

              <div className="space-y-1 py-1.5">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push('/settings');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-[#98989D] hover:bg-slate-50 dark:hover:bg-[#252525] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {t('header.store_settings', 'Store Settings')}
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push('/billing');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-[#98989D] hover:bg-slate-50 dark:hover:bg-[#252525] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {t('header.subscription_plan', 'Subscription & Plan')}
                </button>
              </div>

              {onLogout && (
                <div className="pt-1 border-t border-slate-200 dark:border-[#2C2C2E]">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-600 dark:text-[#FF453A] hover:bg-rose-50 dark:hover:bg-[#3A1C1C] transition-colors flex items-center gap-2 cursor-pointer font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('nav.logout', 'Sign Out')}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

