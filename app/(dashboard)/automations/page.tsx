'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Zap, Plus, Play, Pause, ShoppingBag, Sparkles, Send, RefreshCw, Code2, Copy, Check } from 'lucide-react';

interface WorkflowStep {
  id?: string;
  stepOrder: number;
  stepType: string;
  configJson?: Record<string, any>;
}

interface Workflow {
  id: string;
  name: string;
  triggerType: string;
  status: string;
  delayMinutes: number;
  frequencyCapHours: number;
  steps?: WorkflowStep[];
  _count?: { executions: number };
}

interface Execution {
  id: string;
  entityId: string;
  recipient?: string | null;
  status: string;
  scheduledAt: string;
  executedAt?: string | null;
  workflow?: { name: string; triggerType: string };
}

interface AiPreview {
  aiGenerated: boolean;
  subject: string;
  headline: string;
  bodyText: string;
  whatsAppText: string;
  smsText: string;
  strategyNote: string;
  segment: string;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50',
  SENT: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900/50',
  CONVERTED: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50',
  CANCELLED: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50',
};

export default function AutomationsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [name, setName] = useState('Abandoned Cart AI Recovery');
  const [triggerType, setTriggerType] = useState('ABANDONED_CART');
  const [channel, setChannel] = useState<'EMAIL' | 'WHATSAPP' | 'SMS'>('EMAIL');
  const [delayMinutes, setDelayMinutes] = useState(60);
  const [discountCode, setDiscountCode] = useState('RECOVER10');
  const [tone, setTone] = useState<'friendly' | 'urgent' | 'luxury' | 'helpful'>('friendly');
  const [useAi, setUseAi] = useState(true);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<AiPreview | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeStoreId, setActiveStoreId] = useState('YOUR_STORE_ID');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const id = localStorage.getItem('active_store_id');
      if (id) setActiveStoreId(id);
    }
  }, []);

  const apiBase = String(apiClient.defaults.baseURL || 'https://api.miordr.com/api').replace(/\/+$/, '');
  const sdkBase = apiBase.endsWith('/api') ? apiBase : `${apiBase}/api`;
  const embedSnippet = `<script src="${sdkBase}/events/sdk.js?storeId=${activeStoreId}&apiUrl=${encodeURIComponent(sdkBase)}" defer></script>`;

  const handleCopySnippet = () => {
    navigator.clipboard?.writeText(embedSnippet).catch(() => {});
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const loadData = async () => {
    try {
      const [wfRes, exRes] = await Promise.all([
        apiClient.get('/automations'),
        apiClient.get('/automations/executions?limit=25'),
      ]);
      setWorkflows(wfRes.data?.workflows || []);
      setExecutions(exRes.data?.executions || []);
    } catch {}
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/automations', {
        name,
        triggerType,
        delayMinutes,
        steps: [
          {
            stepType: channel,
            configJson: {
              template: 'interaction_ai',
              useAi,
              tone,
              discountCode: discountCode.trim() || undefined,
            },
          },
        ],
      });
      void loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to create workflow');
    }
  };

  const toggleStatus = async (wf: Workflow) => {
    const next = wf.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    await apiClient.patch(`/automations/${wf.id}`, { status: next });
    void loadData();
  };

  const handleScanCarts = async () => {
    setScanResult(null);
    setError(null);
    setIsBusy(true);
    try {
      const res = await apiClient.post('/automations/cart-recovery/scan');
      setScanResult(
        `Scanned ${res.data.scanned} abandoned carts/checkouts • Scheduled ${res.data.scheduled} reminders • Cancelled ${res.data.cancelled} (ordered)`
      );
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to scan abandoned carts');
    } finally {
      setIsBusy(false);
    }
  };

  const handleProcessDue = async () => {
    setScanResult(null);
    setError(null);
    setIsBusy(true);
    try {
      const res = await apiClient.post('/automations/process-due');
      setScanResult(
        `Processed ${res.data.processed} due execution(s) • Sent ${res.data.sent} • Cancelled ${res.data.cancelled} • Failed ${res.data.failed}`
      );
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to process due executions');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePreviewAi = async () => {
    setIsPreviewing(true);
    setError(null);
    try {
      const res = await apiClient.post('/automations/preview-ai', {
        triggerType,
        channel,
        discountCode: discountCode.trim() || undefined,
        tone,
        useAi,
      });
      setPreview(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to generate AI preview');
    } finally {
      setIsPreviewing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Interaction AI &amp; Cart Recovery Automations
          </h1>
          <p className="text-sm text-zinc-500">
            Event-driven, AI-personalized Email, WhatsApp &amp; SMS workflows with frequency caps,
            marketing consent checks, and auto-cancellation on order completion
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleScanCarts()}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            <ShoppingBag className="h-4 w-4" />
            Scan Abandoned Carts Now
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleProcessDue()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            Run Due Executions
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {scanResult && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
          {scanResult}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          {error}
        </div>
      )}

      {/* Create Workflow */}
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Workflow name"
            className="sm:col-span-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
          <select
            value={triggerType}
            onChange={(e) => setTriggerType(e.target.value)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="ABANDONED_CART">Abandoned Cart / Checkout</option>
            <option value="BROWSE_ABANDONMENT">Browse Abandonment</option>
            <option value="WELCOME">Welcome Message</option>
            <option value="ORDER_CONFIRMED">Order Confirmation</option>
            <option value="REVIEW_REQUEST">Review Request (Post-Delivery)</option>
          </select>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as 'EMAIL' | 'WHATSAPP' | 'SMS')}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="EMAIL">Email</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="SMS">SMS</option>
          </select>
          <input
            type="number"
            min={0}
            value={delayMinutes}
            onChange={(e) => setDelayMinutes(Number(e.target.value))}
            placeholder="Delay (min)"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
          <input
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
            placeholder="Voucher (optional)"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={useAi}
                onChange={(e) => setUseAi(e.target.checked)}
                className="rounded border-zinc-300 text-indigo-600"
              />
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              AI-Personalize Copy from Shopper Behavior
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
              className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="friendly">Tone: Friendly</option>
              <option value="urgent">Tone: Urgent</option>
              <option value="luxury">Tone: Luxury</option>
              <option value="helpful">Tone: Helpful</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPreviewing}
              onClick={() => void handlePreviewAi()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isPreviewing ? 'Generating...' : 'Preview AI Copy'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" /> Create Workflow
            </button>
          </div>
        </div>
      </form>

      {/* AI Preview Card */}
      {preview && (
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-4 w-4" />
              {preview.aiGenerated ? 'AI-Generated Preview' : 'Smart Fallback Preview'} ({preview.segment})
            </div>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="text-xs text-zinc-500 hover:text-zinc-700"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{preview.strategyNote}</p>
          <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-3">
            <div className="rounded-lg border border-zinc-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="font-semibold text-zinc-500 mb-1">EMAIL</div>
              <div className="font-bold text-zinc-900 dark:text-zinc-100">{preview.subject}</div>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{preview.bodyText}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="font-semibold text-emerald-600 mb-1">WHATSAPP</div>
              <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">{preview.whatsAppText}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="font-semibold text-sky-600 mb-1">SMS</div>
              <p className="text-zinc-700 dark:text-zinc-300">{preview.smsText}</p>
            </div>
          </div>
        </div>
      )}

      {/* Workflows List */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Active Workflows</h2>
        {workflows.map((wf) => {
          const stepChannels = (wf.steps || []).map((s) => s.stepType).join(', ') || 'EMAIL';
          return (
            <div
              key={wf.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-indigo-500" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{wf.name}</p>
                  <p className="text-xs text-zinc-500">
                    Trigger: {wf.triggerType} • Channels: {stepChannels} • Delay: {wf.delayMinutes}m •
                    Cap: {wf.frequencyCapHours}h • Executions: {wf._count?.executions ?? 0}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void toggleStatus(wf)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
              >
                {wf.status === 'ACTIVE' ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-500" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-500" /> Activate
                  </>
                )}
              </button>
            </div>
          );
        })}
        {workflows.length === 0 && (
          <p className="text-xs text-zinc-500">No automation workflows created yet.</p>
        )}
      </div>

      {/* Recent Executions */}
      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            Recent Executions
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 dark:bg-zinc-800/60">
                <th className="px-4 py-2.5 font-semibold">Workflow</th>
                <th className="px-4 py-2.5 font-semibold">Trigger</th>
                <th className="px-4 py-2.5 font-semibold">Recipient</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Scheduled</th>
                <th className="px-4 py-2.5 font-semibold">Executed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {executions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-zinc-500">
                    No executions recorded yet. Create a workflow and click Scan Abandoned Carts Now.
                  </td>
                </tr>
              ) : (
                executions.map((ex) => (
                  <tr key={ex.id}>
                    <td className="px-4 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                      {ex.workflow?.name || 'Workflow'}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {ex.workflow?.triggerType || '-'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-zinc-700 dark:text-zinc-300">
                      {ex.recipient || '-'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          STATUS_BADGE[ex.status] || STATUS_BADGE.CANCELLED
                        }`}
                      >
                        {ex.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {new Date(ex.scheduledAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {ex.executedAt ? new Date(ex.executedAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* External / Custom Storefront SDK Embed */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-indigo-500" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Connect External or Custom Storefront
              </h2>
              <p className="text-xs text-zinc-500">
                AI-generated storefronts auto-include this SDK. For external frontends (Next.js, React,
                Vue, HTML), paste this tag inside &lt;head&gt; to enable event tracking, abandoned
                checkout capture, and cart recovery.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopySnippet}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            {copiedSnippet ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Script
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-[11px] font-mono text-zinc-100">
          {embedSnippet}
        </pre>
        <p className="text-[11px] text-zinc-500">
          Available helpers:{' '}
          <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
            window.miordr.track(&apos;product_view&apos; | &apos;add_to_cart&apos; | &apos;checkout_started&apos;, props)
          </code>
          ,{' '}
          <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
            window.miordr.reportAbandonedCheckout(&#123; customerEmail, customerPhone, cartItems, subtotal &#125;)
          </code>
          ,{' '}
          <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">
            window.miordr.restoreCart(&#123; cartId, checkoutId &#125;)
          </code>
        </p>
      </div>
    </div>
  );
}
