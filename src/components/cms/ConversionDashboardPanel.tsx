'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import {
  TrendingUp,
  ShoppingCart,
  CreditCard,
  AlertTriangle,
  Users,
  RefreshCw,
  Monitor,
  Smartphone,
  Tablet,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface OverviewResponse {
  currency: string;
  timezone: string;
  freshness: { lastUpdatedAt: string; status: string };
  summary: {
    visitors: number;
    sessions: number;
    pageViews: number;
    totalOrders: number;
    ordersPaid: number;
    ordersCod: number;
    ordersUnpaid: number;
    totalRevenue: number;
    storeConversionRate: number;
    averageOrderValue: number;
    revenuePerVisitor: number;
    paymentFailures: number;
  };
}

interface FunnelStep {
  step: string;
  label: string;
  uniqueSessions: number;
  eventCount: number;
  dropOffRate: number;
  conversionFromTop: number;
}

interface ProductMetric {
  productId: string;
  name: string;
  views: number;
  addToCarts: number;
  purchases: number;
  revenue: number;
  addToCartRate: number;
  conversionRate: number;
}

interface SourceMetric {
  source: string;
  sessions: number;
  share: number;
}

interface DeviceMetric {
  device: string;
  sessions: number;
  share: number;
}

export const ConversionDashboardPanel: React.FC = () => {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [funnelSteps, setFunnelSteps] = useState<FunnelStep[]>([]);
  const [paymentFailureRate, setPaymentFailureRate] = useState<number>(0);
  const [products, setProducts] = useState<ProductMetric[]>([]);
  const [sources, setSources] = useState<SourceMetric[]>([]);
  const [devices, setDevices] = useState<DeviceMetric[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (rangeDays: number) => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, fnRes, prRes, srRes] = await Promise.all([
        apiClient.get(`/analytics/overview?days=${rangeDays}`),
        apiClient.get(`/analytics/funnel?days=${rangeDays}`),
        apiClient.get(`/analytics/products?days=${rangeDays}`),
        apiClient.get(`/analytics/sources?days=${rangeDays}`),
      ]);
      setOverview(ovRes.data);
      setFunnelSteps(fnRes.data?.steps || []);
      setPaymentFailureRate(fnRes.data?.paymentFailureRate || 0);
      setProducts(prRes.data?.products || []);
      setSources(srRes.data?.sources || []);
      setDevices(srRes.data?.devices || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load conversion analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData(days);
  }, [days]);

  const currency = overview?.currency || 'USD';
  const fmtMoney = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(val || 0);

  const summary = overview?.summary;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Storefront Conversion &amp; Funnel Analytics
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
            <Clock className="h-3.5 w-3.5" />
            Timezone: {overview?.timezone || 'UTC'} •{' '}
            {overview?.freshness?.lastUpdatedAt
              ? `Updated ${new Date(overview.freshness.lastUpdatedAt).toLocaleTimeString()}`
              : 'Live'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {([7, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                days === d
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              Last {d}d
            </button>
          ))}
          <button
            type="button"
            onClick={() => void loadData(days)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Visitors / Sessions</span>
            <Users className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {summary?.visitors ?? 0}
          </p>
          <p className="mt-1 text-xs text-zinc-500">{summary?.pageViews ?? 0} page views</p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Store Conversion Rate</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {summary?.storeConversionRate ?? 0}%
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            RPV: {fmtMoney(summary?.revenuePerVisitor ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Orders &amp; Revenue</span>
            <ShoppingCart className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {fmtMoney(summary?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {summary?.totalOrders ?? 0} orders • AOV {fmtMoney(summary?.averageOrderValue ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Payment Failures</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {summary?.paymentFailures ?? 0}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Failure rate: {paymentFailureRate}%</p>
        </div>
      </div>

      {/* Paid / COD / Unpaid Breakdown */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            <CreditCard className="h-4 w-4 text-indigo-500" />
            Order Payment State Breakdown
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              Paid: {summary?.ordersPaid ?? 0}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
              COD: {summary?.ordersCod ?? 0}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Unpaid: {summary?.ordersUnpaid ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Purchase Conversion Funnel
        </h3>
        {funnelSteps.every((s) => s.uniqueSessions === 0) ? (
          <p className="mt-4 text-xs text-zinc-500">
            No storefront funnel events recorded in this period yet. Once shoppers browse your storefront, each stage will populate here.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {funnelSteps.map((step, i) => (
              <div key={step.step} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                    {step.label}
                    {i > 0 && step.dropOffRate > 0 && (
                      <span className="text-[11px] text-rose-500">(-{step.dropOffRate}% drop-off)</span>
                    )}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {step.uniqueSessions} sessions ({step.conversionFromTop}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${Math.min(100, Math.max(2, step.conversionFromTop))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Traffic Sources + Device Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Traffic Sources</h3>
          {sources.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500">No attributed sessions yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {sources.slice(0, 6).map((s) => (
                <div key={s.source} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{s.source}</span>
                  <span className="text-zinc-500">
                    {s.sessions} sessions ({s.share}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Device Breakdown</h3>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {devices.map((d) => (
              <div
                key={d.device}
                className="rounded-lg border border-zinc-200 p-3 text-center dark:border-zinc-800"
              >
                <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                  {d.device === 'mobile' ? (
                    <Smartphone className="h-4 w-4 text-indigo-500" />
                  ) : d.device === 'tablet' ? (
                    <Tablet className="h-4 w-4 text-indigo-500" />
                  ) : (
                    <Monitor className="h-4 w-4 text-indigo-500" />
                  )}
                </div>
                <p className="mt-2 text-xs font-medium capitalize text-zinc-800 dark:text-zinc-200">
                  {d.device}
                </p>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{d.share}%</p>
                <p className="text-[11px] text-zinc-500">{d.sessions} sessions</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing Products */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Top-Performing Products
        </h3>
        {products.length === 0 ? (
          <p className="mt-3 text-xs text-zinc-500">No product engagement events recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 font-medium">Product</th>
                  <th className="py-2 font-medium text-right">Views</th>
                  <th className="py-2 font-medium text-right">Add to Cart</th>
                  <th className="py-2 font-medium text-right">ATC Rate</th>
                  <th className="py-2 font-medium text-right">Purchases</th>
                  <th className="py-2 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {products.map((p) => (
                  <tr key={p.productId}>
                    <td className="py-2.5 font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <ArrowRight className="h-3 w-3 text-zinc-400" />
                      {p.name}
                    </td>
                    <td className="py-2.5 text-right text-zinc-600 dark:text-zinc-300">{p.views}</td>
                    <td className="py-2.5 text-right text-zinc-600 dark:text-zinc-300">{p.addToCarts}</td>
                    <td className="py-2.5 text-right text-zinc-600 dark:text-zinc-300">{p.addToCartRate}%</td>
                    <td className="py-2.5 text-right text-zinc-600 dark:text-zinc-300">{p.purchases}</td>
                    <td className="py-2.5 text-right font-semibold text-zinc-900 dark:text-zinc-100">
                      {fmtMoney(p.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
