'use client';

import React, { useEffect, useState } from 'react';
import {
  Store,
  RefreshCw,
  CheckCircle2,
  Package,
  ShoppingBag,
  Plus,
  Link2,
  Unlink,
  ArrowDownToLine,
  Loader2,
  X,
  Activity,
  AlertTriangle,
  Search,
  BarChart3,
  Settings2,
  RotateCcw,
  ShieldCheck,
  Clock,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { useCMSContext } from '@/src/context/CMSContext';
import { getCurrencySymbol } from '@/src/lib/currency';

interface ConfigField {
  key: string;
  label: string;
  type: string;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  defaultValue?: string;
}

interface CatalogApp {
  id: string;
  slug: string;
  name: string;
  description: string;
  developer: string;
  icon: string;
  badge?: string;
  configFields: ConfigField[];
}

interface ChannelConnectionItem {
  id: string;
  slug: string;
  appSlug: string;
  accountLabel: string;
  baseName: string;
  icon: string;
  description: string;
  configFields: ConfigField[];
  sellerId: string;
  status: string;
  isConnected: boolean;
  sandboxMode: boolean;
  credentials: Record<string, any>;
  autoSyncInventory: boolean;
  autoImportOrders: boolean;
  stockBuffer: number;
  maxStockPercent: number;
  priceMarkupPercent: number;
  fulfillmentMode: 'MERCHANT' | 'MARKETPLACE';
  lastTestedAt?: string | null;
  lastTestStatus?: string | null;
  lastError?: string | null;
  lastSyncedAt?: string | null;
  syncedProductIds: string[];
  syncedSkuCount: number;
  errorSkuCount: number;
  importedOrdersCount: number;
}

type HubTab = 'channels' | 'catalog' | 'orders' | 'analytics' | 'logs';

export const MarketplaceChannelsHub: React.FC = () => {
  const { currency, currencySymbol } = useCMSContext();
  const sym = currencySymbol || getCurrencySymbol(currency || 'INR');
  const [activeTab, setActiveTab] = useState<HubTab>('channels');
  const [catalog, setCatalog] = useState<CatalogApp[]>([]);
  const [connections, setConnections] = useState<ChannelConnectionItem[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 15, totalProducts: 0, totalPages: 1 });
  const [channelOrders, setChannelOrders] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [syncJobs, setSyncJobs] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    connectedCount: 0,
    totalProducts: 0,
    channelOrdersCount: 0,
    syncedSkuTotal: 0,
    errorSkuTotal: 0,
    pendingJobsCount: 0,
  });

  // Catalog Filters
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [filterConnId, setFilterConnId] = useState('');
  const [filterSyncStatus, setFilterSyncStatus] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Connect / Edit Account Modal
  const [modalApp, setModalApp] = useState<{
    connectionId?: string;
    slug: string;
    baseName: string;
    icon: string;
    configFields: ConfigField[];
  } | null>(null);
  const [accountLabel, setAccountLabel] = useState('');
  const [credForm, setCredForm] = useState<Record<string, any>>({});
  const [sandboxMode, setSandboxMode] = useState(true);
  const [autoSyncInventory, setAutoSyncInventory] = useState(true);
  const [autoImportOrders, setAutoImportOrders] = useState(true);
  const [stockBuffer, setStockBuffer] = useState(0);
  const [maxStockPercent, setMaxStockPercent] = useState(100);
  const [priceMarkupPercent, setPriceMarkupPercent] = useState(0);
  const [fulfillmentMode, setFulfillmentMode] = useState<'MERCHANT' | 'MARKETPLACE'>('MERCHANT');
  const [savingConnect, setSavingConnect] = useState(false);

  // Per-Product SKU & Price Mapping Modal
  const [mappingModal, setMappingModal] = useState<{
    connection: ChannelConnectionItem;
    product: any;
  } | null>(null);
  const [mapListingId, setMapListingId] = useState('');
  const [mapSku, setMapSku] = useState('');
  const [mapPrice, setMapPrice] = useState('');
  const [mapFulfillment, setMapFulfillment] = useState<'MERCHANT' | 'MARKETPLACE'>('MERCHANT');
  const [mapPublished, setMapPublished] = useState(true);
  const [savingMapping, setSavingMapping] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = async (overridePage?: number) => {
    setLoading(true);
    try {
      const res = await cmsService.getChannelsOverview({
        search: search || undefined,
        page: overridePage ?? page,
        pageSize: 15,
        connectionId: filterConnId || undefined,
        syncStatus: filterSyncStatus !== 'ALL' ? filterSyncStatus : undefined,
      });
      setCatalog(res.catalog || []);
      setConnections(res.connections || []);
      setProducts(res.products || []);
      setPagination(res.pagination || { page: 1, pageSize: 15, totalProducts: 0, totalPages: 1 });
      setChannelOrders(res.channelOrders || []);
      setAnalytics(res.analytics || []);
      setSyncJobs(res.syncJobs || []);
      setLogs(res.logs || []);
      setStats(
        res.stats || {
          connectedCount: 0,
          totalProducts: 0,
          channelOrdersCount: 0,
          syncedSkuTotal: 0,
          errorSkuTotal: 0,
          pendingJobsCount: 0,
        }
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to load marketplace channels', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [page, filterConnId, filterSyncStatus]);

  const openNewConnectModal = (app: CatalogApp) => {
    setModalApp({
      slug: app.slug,
      baseName: app.name,
      icon: app.icon,
      configFields: app.configFields || [],
    });
    setAccountLabel(`${app.name}`);
    const initial: Record<string, any> = {};
    (app.configFields || []).forEach((f) => {
      initial[f.key] = f.defaultValue ?? '';
    });
    setCredForm(initial);
    setSandboxMode(true);
    setAutoSyncInventory(true);
    setAutoImportOrders(true);
    setStockBuffer(0);
    setMaxStockPercent(100);
    setPriceMarkupPercent(0);
    setFulfillmentMode('MERCHANT');
  };

  const openEditConnectionModal = (conn: ChannelConnectionItem) => {
    setModalApp({
      connectionId: conn.id,
      slug: conn.appSlug,
      baseName: conn.baseName,
      icon: conn.icon,
      configFields: conn.configFields || [],
    });
    setAccountLabel(conn.accountLabel);
    const initial: Record<string, any> = {};
    (conn.configFields || []).forEach((f) => {
      initial[f.key] = conn.credentials?.[f.key] ?? f.defaultValue ?? '';
    });
    setCredForm(initial);
    setSandboxMode(conn.sandboxMode ?? true);
    setAutoSyncInventory(conn.autoSyncInventory ?? true);
    setAutoImportOrders(conn.autoImportOrders ?? true);
    setStockBuffer(conn.stockBuffer ?? 0);
    setMaxStockPercent(conn.maxStockPercent ?? 100);
    setPriceMarkupPercent(conn.priceMarkupPercent ?? 0);
    setFulfillmentMode(conn.fulfillmentMode || 'MERCHANT');
  };

  const handleSaveConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalApp) return;
    setSavingConnect(true);
    try {
      const res = await cmsService.connectChannel({
        connectionId: modalApp.connectionId,
        slug: modalApp.slug,
        accountLabel,
        credentials: credForm,
        sandboxMode,
        autoSyncInventory,
        autoImportOrders,
        stockBuffer,
        maxStockPercent,
        priceMarkupPercent,
        fulfillmentMode,
      });
      showToast(res.message || 'Channel connected!');
      setModalApp(null);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to connect channel', 'error');
    } finally {
      setSavingConnect(false);
    }
  };

  const handleTestConnection = async (conn: ChannelConnectionItem) => {
    setBusyId(conn.id);
    try {
      const res = await cmsService.testChannelConnection(conn.id);
      showToast(res.message, res.success ? 'success' : 'error');
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Connection test failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDisconnect = async (conn: ChannelConnectionItem) => {
    if (!confirm(`Disconnect ${conn.accountLabel}?`)) return;
    setBusyId(conn.id);
    try {
      const res = await cmsService.disconnectChannelConnection(conn.id);
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.message || 'Failed to disconnect', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncCatalog = async (connectionId: string, productIds?: string[]) => {
    setBusyId(connectionId);
    try {
      const res = await cmsService.syncConnectionCatalog(connectionId, productIds);
      showToast(res.message, res.success ? 'success' : 'error');
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Catalog sync failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleImportOrders = async (connectionId: string) => {
    setBusyId(connectionId);
    try {
      const res = await cmsService.importConnectionOrders(connectionId);
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Order import failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openMappingEditor = (conn: ChannelConnectionItem, product: any) => {
    const existing = (product.mappings || []).find((m: any) => m.connectionId === conn.id);
    setMappingModal({ connection: conn, product });
    setMapListingId(existing?.externalListingId || '');
    setMapSku(existing?.externalSku || product.sku || '');
    setMapPrice(
      existing?.channelPrice !== undefined && existing?.channelPrice !== null
        ? String(existing.channelPrice)
        : ''
    );
    setMapFulfillment(existing?.fulfillmentType || conn.fulfillmentMode || 'MERCHANT');
    setMapPublished(existing?.isPublished ?? true);
  };

  const applyCatalogSearch = () => {
    if (page === 1) {
      loadOverview(1);
    } else {
      setPage(1);
    }
  };

  const handleSaveMapping = async (e: React.FormEvent, syncNow: boolean) => {
    e.preventDefault();
    if (!mappingModal) return;
    setSavingMapping(true);
    try {
      const res = await cmsService.updateChannelProductMapping(
        mappingModal.connection.id,
        mappingModal.product.id,
        {
          externalListingId: mapListingId,
          externalSku: mapSku,
          channelPrice: mapPrice ? Number(mapPrice) : null,
          fulfillmentType: mapFulfillment,
          isPublished: mapPublished,
          syncNow,
        }
      );
      showToast(res.message || 'Mapping updated.');
      setMappingModal(null);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to save mapping', 'error');
    } finally {
      setSavingMapping(false);
    }
  };

  const handleReturnOrder = async (order: any, type: 'CANCEL' | 'RTO_RETURN') => {
    if (!order.channelConnectionId) return;
    setBusyId(order.id);
    try {
      const res = await cmsService.returnChannelOrder(order.channelConnectionId, order.id, {
        type,
        restock: true,
      });
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Return sync failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setBusyId(jobId);
    try {
      const res = await cmsService.retryChannelSyncJob(jobId);
      showToast(res.message, res.success ? 'success' : 'error');
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Retry failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const activeConnections = connections.filter((c) => c.isConnected);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-bold text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <Store className="w-6 h-6 text-indigo-600" />
            <span>Omnichannel Selling Platforms</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Connect multiple seller accounts across Amazon, Flipkart, Meesho, and external marketplaces with real-time stock buffers, SKU/price mapping, SLA orders, and analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOverview()}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Connected Accounts</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.connectedCount}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Synced SKUs / Catalog</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.syncedSkuTotal} <span className="text-xs font-semibold text-slate-400">/ {stats.totalProducts} products</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Marketplace Orders</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.channelOrdersCount}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Errors / Retry Queue</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.errorSkuTotal} <span className="text-xs font-semibold text-slate-400">({stats.pendingJobsCount} queued)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-border pb-2">
        {[
          { id: 'channels', label: 'Channels & Accounts', icon: Store },
          { id: 'catalog', label: 'Catalog, SKU & Pricing', icon: Package },
          { id: 'orders', label: 'Orders & Returns', icon: ShoppingBag },
          { id: 'analytics', label: 'Channel Analytics', icon: BarChart3 },
          { id: 'logs', label: `Logs & Retry Queue${stats.pendingJobsCount ? ` (${stats.pendingJobsCount})` : ''}`, icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as HubTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-accent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CHANNELS & CONNECTED ACCOUNTS */}
      {activeTab === 'channels' && (
        <div className="space-y-6">
          {connections.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-black text-slate-900 dark:text-white">
                Connected Seller Accounts ({connections.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {conn.icon && (
                          <img loading="lazy" decoding="async"
                            src={conn.icon}
                            alt={conn.accountLabel}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-sm font-black text-slate-900 dark:text-white">
                              {conn.accountLabel}
                            </h3>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                conn.isConnected
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {conn.status}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {conn.sandboxMode ? 'Sandbox' : 'Live API'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {conn.baseName} • Seller ID: {conn.sellerId || '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-accent text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Synced SKUs</span>
                        <strong className="text-slate-800 dark:text-white">{conn.syncedSkuCount}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Orders</span>
                        <strong className="text-slate-800 dark:text-white">{conn.importedOrdersCount}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Buffer / Cap</span>
                        <strong className="text-slate-800 dark:text-white">
                          -{conn.stockBuffer} / {conn.maxStockPercent}%
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Markup</span>
                        <strong className="text-indigo-600">
                          {conn.priceMarkupPercent >= 0 ? `+${conn.priceMarkupPercent}%` : `${conn.priceMarkupPercent}%`}
                        </strong>
                      </div>
                    </div>

                    {conn.lastError && (
                      <div className="text-[11px] text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
                        Last Error: {conn.lastError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEditConnectionModal(conn)}
                        className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Settings
                      </button>

                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleTestConnection(conn)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Test
                      </button>

                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleSyncCatalog(conn.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {busyId === conn.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                        Sync Catalog
                      </button>

                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleImportOrders(conn.id)}
                        className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        Pull Orders
                      </button>

                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleDisconnect(conn)}
                        className="ml-auto px-2.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Unlink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Selling Platforms */}
          <div className="space-y-3">
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              Add New Selling Platform Account
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {catalog.map((app) => (
                <div
                  key={app.slug}
                  className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <img loading="lazy" decoding="async"
                      src={app.icon}
                      alt={app.name}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                    />
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">{app.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{app.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewConnectModal(app)}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Account
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG, SKU & PRICE MAPPING */}
      {activeTab === 'catalog' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Central Catalog, SKU & Multi-Channel Price Mapping
              </h2>
              <p className="text-xs text-slate-500">
                Map external ASIN/FSN/SKU IDs, override channel pricing, exclude SKUs, or set FBA/FBF vs Merchant fulfillment.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      applyCatalogSearch();
                    }
                  }}
                  placeholder="Search product or SKU..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs"
                />
              </div>

              <select
                value={filterConnId}
                onChange={(e) => {
                  setFilterConnId(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs"
              >
                <option value="">All Accounts</option>
                {activeConnections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.accountLabel}
                  </option>
                ))}
              </select>

              <select
                value={filterSyncStatus}
                onChange={(e) => {
                  setFilterSyncStatus(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="LIVE">Live</option>
                <option value="SYNCED">Synced</option>
                <option value="ERROR">Validation Error</option>
                <option value="SUPPRESSED">Suppressed</option>
                <option value="UNSYNCED">Unsynced</option>
              </select>

              <button
                type="button"
                onClick={applyCatalogSearch}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Filter
              </button>

              {filterConnId && (
                <button
                  type="button"
                  disabled={busyId === filterConnId}
                  onClick={() => handleSyncCatalog(filterConnId)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${busyId === filterConnId ? 'animate-spin' : ''}`} />
                  Sync All to Account
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-border text-slate-500 uppercase text-[10px]">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 px-3">Base SKU</th>
                  <th className="py-2.5 px-3">Base Price</th>
                  <th className="py-2.5 px-3">Local Stock</th>
                  <th className="py-2.5 px-3">Channel Status & Mapping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-border">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800 dark:text-slate-100">
                      {p.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{p.sku || '—'}</td>
                    <td className="py-2.5 px-3 font-semibold">{sym}{p.price}</td>
                    <td className="py-2.5 px-3">{p.inventory ?? 0}</td>
                    <td className="py-2.5 px-3">
                      {activeConnections.length === 0 ? (
                        <span className="text-slate-400">No active accounts connected</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {activeConnections.map((conn) => {
                            const m = (p.mappings || []).find((mp: any) => mp.connectionId === conn.id);
                            const st = m?.listingStatus || 'UNSYNCED';
                            const badgeStyle =
                              st === 'LIVE' || st === 'SYNCED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : st === 'ERROR'
                                ? 'bg-rose-100 text-rose-700'
                                : st === 'SUPPRESSED'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600';

                            return (
                              <div key={conn.id} className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  title={m?.validationError || `Click to edit mapping for ${conn.accountLabel}`}
                                  onClick={() => openMappingEditor(conn, p)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer ${badgeStyle}`}
                                >
                                  {(st === 'LIVE' || st === 'SYNCED') && <CheckCircle2 className="w-3 h-3" />}
                                  {st === 'ERROR' && <AlertTriangle className="w-3 h-3" />}
                                  {conn.accountLabel.split(' ')[0]}: {st}
                                  {m?.channelPrice ? ` (${sym}${m.channelPrice})` : ''}
                                  <SlidersHorizontal className="w-2.5 h-2.5 opacity-70" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-border text-xs text-slate-500">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.totalProducts} products)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MARKETPLACE ORDERS, SLAs & RETURNS */}
      {activeTab === 'orders' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Marketplace Orders, Dispatch SLAs & Returns
            </h2>
            <p className="text-xs text-slate-500">
              View imported orders with external IDs, Prepaid/COD tags, dispatch deadlines, settlement payouts, and restock returns across all channels.
            </p>
          </div>

          {channelOrders.length === 0 ? (
            <div className="text-xs text-slate-400 py-8 text-center">
              No marketplace orders imported yet. Pull orders from any connected account in the Channels tab.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-border text-slate-500 uppercase text-[10px]">
                    <th className="py-2.5 pr-3">Order # / Ext ID</th>
                    <th className="py-2.5 px-3">Channel</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 px-3">Gross / Settlement</th>
                    <th className="py-2.5 px-3">Dispatch SLA</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-border">
                  {channelOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-mono font-bold text-indigo-600">{o.orderNumber}</div>
                        <div className="text-[10px] text-slate-400">{o.customerName}</div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold uppercase text-[10px]">
                        {(o.inferredChannel || o.channelSource || 'MKT').replace('-seller', '').replace('-supplier', '')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            o.channelPaymentMode === 'COD'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {o.channelPaymentMode || 'PREPAID'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold">{sym}{o.totalAmount}</div>
                        <div className="text-[10px] text-emerald-600">
                          Net: {sym}{o.channelSettlementAmount ?? o.totalAmount}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-500">
                        {o.channelDispatchSla ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500" />
                            {new Date(o.channelDispatchSla).toLocaleDateString()}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[10px]">{o.fulfillmentStatus}</td>
                      <td className="py-2.5 px-3 text-right">
                        {o.channelConnectionId &&
                          o.fulfillmentStatus !== 'CANCELLED' &&
                          o.fulfillmentStatus !== 'REFUNDED' && (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyId === o.id}
                                onClick={() => handleReturnOrder(o, 'RTO_RETURN')}
                                className="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 text-[10px] font-bold cursor-pointer"
                              >
                                Return & Restock
                              </button>
                              <button
                                type="button"
                                disabled={busyId === o.id}
                                onClick={() => handleReturnOrder(o, 'CANCEL')}
                                className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CHANNEL ANALYTICS & SETTLEMENTS */}
      {activeTab === 'analytics' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Channel-Wise Revenue, Commissions & Settlements
            </h2>
            <p className="text-xs text-slate-500">
              Compare D2C storefront performance against Amazon, Flipkart, Meesho, and external marketplaces.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-border text-slate-500 uppercase text-[10px]">
                  <th className="py-2.5 pr-4">Channel</th>
                  <th className="py-2.5 px-3">Orders</th>
                  <th className="py-2.5 px-3">Prepaid / COD</th>
                  <th className="py-2.5 px-3">Gross Revenue</th>
                  <th className="py-2.5 px-3">Commissions & Fees</th>
                  <th className="py-2.5 px-3">Net Settlement</th>
                  <th className="py-2.5 px-3">Returns / Cancelled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-border">
                {analytics.map((row) => (
                  <tr key={row.channel}>
                    <td className="py-2.5 pr-4 font-bold uppercase text-slate-800 dark:text-white">
                      {row.channel}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{row.ordersCount}</td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {row.prepaidCount} / {row.codCount}
                    </td>
                    <td className="py-2.5 px-3 font-bold">{sym}{row.grossRevenue}</td>
                    <td className="py-2.5 px-3 text-rose-600">
                      -{sym}{(row.commissions + row.shippingFees).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-black text-emerald-600">{sym}{row.netSettlement}</td>
                    <td className="py-2.5 px-3 text-amber-600">{row.returnedOrCancelledCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: LOGS & RETRY QUEUE */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          {syncJobs.length > 0 && (
            <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-3">
              <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-600" />
                Sync Retry Queue
              </h2>
              <div className="space-y-2">
                {syncJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-accent"
                  >
                    <div>
                      <span className="font-bold">{job.accountLabel}</span> •{' '}
                      <span className="font-mono text-[11px]">{job.jobType}</span> •{' '}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : job.status === 'FAILED'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {job.status} ({job.attempts}/{job.maxAttempts})
                      </span>
                      {job.lastError && (
                        <div className="text-[11px] text-rose-600 mt-1">{job.lastError}</div>
                      )}
                    </div>
                    {job.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        disabled={busyId === job.id}
                        onClick={() => handleRetryJob(job.id)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Retry Now
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-3">
            <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              Channel Activity Logs
            </h2>
            {logs.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">No activity logged yet.</div>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-accent"
                  >
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white">
                        {log.channelName}:
                      </span>{' '}
                      <span className="text-slate-600 dark:text-slate-300">{log.messageSnippet}</span>
                      {log.errorDetails && (
                        <div className="text-[11px] text-rose-600 mt-0.5">{log.errorDetails}</div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 ml-3">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONNECT / CONFIGURE ACCOUNT MODAL */}
      {modalApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl overflow-hidden my-8">
            <div className="p-5 border-b border-slate-100 dark:border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                {modalApp.icon && (
                  <img loading="lazy" decoding="async" src={modalApp.icon} alt={modalApp.baseName} className="w-9 h-9 rounded-lg object-cover" />
                )}
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {modalApp.connectionId ? `Configure ${accountLabel}` : `Connect ${modalApp.baseName}`}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Credentials, inventory buffers, pricing rules & fulfillment mode
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalApp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConnection} className="p-5 space-y-3.5 text-xs max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account Label <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={accountLabel}
                  onChange={(e) => setAccountLabel(e.target.value)}
                  placeholder="e.g. Amazon India - Main Brand"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                />
              </div>

              {(modalApp.configFields || []).map((field) => (
                <div key={field.key}>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={credForm[field.key] || ''}
                      onChange={(e) => setCredForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type === 'password' ? 'password' : 'text'}
                      required={field.required && !modalApp.connectionId}
                      value={credForm[field.key] || ''}
                      onChange={(e) => setCredForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder || ''}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                    />
                  )}
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-border">
                <div>
                  <label className="block font-semibold mb-1">Safety Stock Buffer (Units)</label>
                  <input
                    type="number"
                    min={0}
                    value={stockBuffer}
                    onChange={(e) => setStockBuffer(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Max Stock Allocation (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={maxStockPercent}
                    onChange={(e) => setMaxStockPercent(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Price Markup (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={priceMarkupPercent}
                    onChange={(e) => setPriceMarkupPercent(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Fulfillment Mode</label>
                  <select
                    value={fulfillmentMode}
                    onChange={(e) => setFulfillmentMode(e.target.value as 'MERCHANT' | 'MARKETPLACE')}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  >
                    <option value="MERCHANT">Merchant Fulfilled (FBM)</option>
                    <option value="MARKETPLACE">Marketplace Fulfilled (FBA/FBF)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-border">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sandboxMode}
                    onChange={(e) => setSandboxMode(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="font-semibold">Sandbox / Safe Simulation Mode (uncheck for Live API handshake)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncInventory}
                    onChange={(e) => setAutoSyncInventory(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="font-semibold">Auto-sync inventory updates on product & order changes</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoImportOrders}
                    onChange={(e) => setAutoImportOrders(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="font-semibold">Auto-import marketplace orders on schedule</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingConnect}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {savingConnect && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Verify & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PER-PRODUCT CHANNEL SKU & PRICE MAPPING MODAL */}
      {mappingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-border flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Map Product to {mappingModal.connection.accountLabel}
                </h3>
                <p className="text-[11px] text-slate-500">{mappingModal.product.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setMappingModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => handleSaveMapping(e, true)} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">External Listing ID (ASIN / FSN / Catalog ID)</label>
                <input
                  type="text"
                  value={mapListingId}
                  onChange={(e) => setMapListingId(e.target.value)}
                  placeholder="e.g. B0CXYZ1234 or FSN12345"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Channel Seller SKU</label>
                <input
                  type="text"
                  value={mapSku}
                  onChange={(e) => setMapSku(e.target.value)}
                  placeholder="Marketplace SKU"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Channel Price Override</label>
                  <input
                    type="number"
                    step="0.01"
                    value={mapPrice}
                    onChange={(e) => setMapPrice(e.target.value)}
                    placeholder="Auto (Base + Markup)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Fulfillment</label>
                  <select
                    value={mapFulfillment}
                    onChange={(e) => setMapFulfillment(e.target.value as 'MERCHANT' | 'MARKETPLACE')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent"
                  >
                    <option value="MERCHANT">Merchant (FBM)</option>
                    <option value="MARKETPLACE">Marketplace (FBA/FBF)</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={mapPublished}
                  onChange={(e) => setMapPublished(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span className="font-semibold">Publish & sync this product to channel</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={savingMapping}
                  onClick={(e) => handleSaveMapping(e, false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  disabled={savingMapping}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {savingMapping && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save & Sync Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
