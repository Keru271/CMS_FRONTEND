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
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';

interface ChannelItem {
  id: string;
  slug: string;
  name: string;
  baseName: string;
  description: string;
  developer: string;
  icon: string;
  badge?: string;
  isConnected: boolean;
  status: string;
  credentials: Record<string, any>;
  configFields: Array<{
    key: string;
    label: string;
    type: string;
    placeholder?: string;
    required?: boolean;
    options?: { label: string; value: string }[];
    defaultValue?: string;
  }>;
  autoSyncInventory: boolean;
  autoImportOrders: boolean;
  lastSyncedAt?: string | null;
  syncedProductIds: string[];
  importedOrdersCount: number;
}

export const MarketplaceChannelsHub: React.FC = () => {
  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    connectedCount: 0,
    totalProducts: 0,
    channelOrdersCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Connect Modal
  const [editingChannel, setEditingChannel] = useState<ChannelItem | null>(null);
  const [credForm, setCredForm] = useState<Record<string, any>>({});
  const [autoSyncInventory, setAutoSyncInventory] = useState(true);
  const [autoImportOrders, setAutoImportOrders] = useState(true);
  const [savingConnect, setSavingConnect] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await cmsService.getChannelsOverview();
      setChannels(res.channels || []);
      setProducts(res.products || []);
      setLogs(res.logs || []);
      setStats(
        res.stats || { connectedCount: 0, totalProducts: 0, channelOrdersCount: 0 }
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to load marketplace channels', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const openConnectModal = (ch: ChannelItem) => {
    setEditingChannel(ch);
    const initial: Record<string, any> = {};
    (ch.configFields || []).forEach((f) => {
      initial[f.key] = ch.credentials?.[f.key] ?? f.defaultValue ?? '';
    });
    setCredForm(initial);
    setAutoSyncInventory(ch.autoSyncInventory ?? true);
    setAutoImportOrders(ch.autoImportOrders ?? true);
  };

  const handleSaveConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel) return;
    setSavingConnect(true);
    try {
      const res = await cmsService.connectChannel({
        slug: editingChannel.slug,
        credentials: credForm,
        autoSyncInventory,
        autoImportOrders,
      });
      showToast(res.message || 'Channel connected!');
      setEditingChannel(null);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to connect channel', 'error');
    } finally {
      setSavingConnect(false);
    }
  };

  const handleDisconnect = async (ch: ChannelItem) => {
    if (!confirm(`Disconnect ${ch.name}?`)) return;
    setBusySlug(ch.slug);
    try {
      const res = await cmsService.disconnectChannel(ch.slug);
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.message || 'Failed to disconnect', 'error');
    } finally {
      setBusySlug(null);
    }
  };

  const handleSyncCatalog = async (slug: string, productIds?: string[]) => {
    setBusySlug(slug);
    try {
      const res = await cmsService.syncChannelCatalog(slug, productIds);
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Catalog sync failed', 'error');
    } finally {
      setBusySlug(null);
    }
  };

  const handleImportOrder = async (slug: string) => {
    setBusySlug(slug);
    try {
      const res = await cmsService.importChannelOrder(slug);
      showToast(res.message);
      await loadOverview();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Order import failed', 'error');
    } finally {
      setBusySlug(null);
    }
  };

  const connectedChannels = channels.filter((c) => c.isConnected);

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
            Connect Amazon, Flipkart, Meesho, or any external selling platform to maintain all products, inventory, and orders from one dashboard.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Connected Platforms</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.connectedCount} / {channels.length}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Central Catalog Products</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.totalProducts}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Marketplace Orders Synced</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {stats.channelOrdersCount}
            </div>
          </div>
        </div>
      </div>

      {/* Selling Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {channels.map((ch) => (
          <div
            key={ch.slug}
            className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={ch.icon}
                  alt={ch.name}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {ch.name}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ch.isConnected
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {ch.isConnected ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{ch.description}</p>
                </div>
              </div>
            </div>

            {ch.isConnected && (
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-accent text-[11px]">
                <div>
                  <span className="text-slate-400 block">Synced SKUs</span>
                  <strong className="text-slate-800 dark:text-white">
                    {ch.syncedProductIds.length}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Orders Pulled</span>
                  <strong className="text-slate-800 dark:text-white">
                    {ch.importedOrdersCount}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Auto-Sync</span>
                  <strong className="text-emerald-600">
                    {ch.autoSyncInventory ? 'Enabled' : 'Manual'}
                  </strong>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => openConnectModal(ch)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {ch.isConnected ? <RefreshCw className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {ch.isConnected ? 'Manage Account' : 'Connect Account'}
              </button>

              {ch.isConnected && (
                <>
                  <button
                    type="button"
                    disabled={busySlug === ch.slug}
                    onClick={() => handleSyncCatalog(ch.slug)}
                    className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {busySlug === ch.slug ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Sync Catalog & Stock
                  </button>

                  <button
                    type="button"
                    disabled={busySlug === ch.slug}
                    onClick={() => handleImportOrder(ch.slug)}
                    className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Pull Order
                  </button>

                  <button
                    type="button"
                    disabled={busySlug === ch.slug}
                    onClick={() => handleDisconnect(ch)}
                    className="ml-auto px-2.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    Disconnect
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Centralized Product & Channel Mapping Table */}
      <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Central Catalog & Multi-Channel Inventory Sync
            </h2>
            <p className="text-xs text-slate-500">
              Maintain all product stock and pricing here and push updates to connected platforms.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-border text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Price</th>
                <th className="py-2.5 px-3">Stock</th>
                <th className="py-2.5 px-3">Channel Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-border">
              {products.slice(0, 15).map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-800 dark:text-slate-100">
                    {p.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">{p.sku || '—'}</td>
                  <td className="py-2.5 px-3 font-semibold">₹{p.price}</td>
                  <td className="py-2.5 px-3">{p.inventory ?? p.stock ?? 0}</td>
                  <td className="py-2.5 px-3">
                    {connectedChannels.length === 0 ? (
                      <span className="text-slate-400">No channels connected</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {connectedChannels.map((ch) => {
                          const synced = ch.syncedProductIds.includes(p.id);
                          return (
                            <button
                              key={ch.slug}
                              type="button"
                              onClick={() => handleSyncCatalog(ch.slug, [p.id])}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                                synced
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                              }`}
                            >
                              {synced && <CheckCircle2 className="w-3 h-3" />}
                              {ch.name.split(' ')[0]}
                            </button>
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
      </div>

      {/* Sync Activity Logs */}
      {logs.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-3">
          <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            Recent Channel Sync Activity
          </h2>
          <div className="space-y-2">
            {logs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-accent"
              >
                <div>
                  <span className="font-bold text-slate-800 dark:text-white">
                    {log.channelName}:
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-300">{log.messageSnippet}</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connect Channel Modal */}
      {editingChannel && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={editingChannel.icon}
                  alt={editingChannel.name}
                  className="w-9 h-9 rounded-lg object-cover"
                />
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Connect {editingChannel.baseName}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Maintain catalog, stock, and orders from OmniStore CMS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingChannel(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConnection} className="p-5 space-y-4 text-xs">
              {(editingChannel.configFields || []).map((field) => (
                <div key={field.key}>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={credForm[field.key] || ''}
                      onChange={(e) =>
                        setCredForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-slate-900 dark:text-white"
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
                      required={field.required}
                      value={credForm[field.key] || ''}
                      onChange={(e) =>
                        setCredForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder || ''}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-slate-900 dark:text-white"
                    />
                  )}
                </div>
              ))}

              <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-border">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncInventory}
                    onChange={(e) => setAutoSyncInventory(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Auto-sync inventory stock updates to this platform
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoImportOrders}
                    onChange={(e) => setAutoImportOrders(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Import external orders into OmniStore Orders
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingChannel(null)}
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
                  Save & Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
