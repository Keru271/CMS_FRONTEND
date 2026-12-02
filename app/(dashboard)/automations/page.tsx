'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Zap, Plus, Play, Pause, ShoppingBag } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  triggerType: string;
  status: string;
  delayMinutes: number;
  frequencyCapHours: number;
  _count?: { executions: number };
}

export default function AutomationsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [name, setName] = useState('Abandoned Cart 1h Reminder');
  const [triggerType, setTriggerType] = useState('ABANDONED_CART');
  const [delayMinutes, setDelayMinutes] = useState(60);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadWorkflows = async () => {
    try {
      const res = await apiClient.get('/automations');
      setWorkflows(res.data?.workflows || []);
    } catch {}
  };

  useEffect(() => {
    void loadWorkflows();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/automations', {
        name,
        triggerType,
        delayMinutes,
        steps: [{ stepType: 'EMAIL', configJson: { template: 'cart_reminder' } }],
      });
      void loadWorkflows();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to create workflow');
    }
  };

  const toggleStatus = async (wf: Workflow) => {
    const next = wf.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    await apiClient.patch(`/automations/${wf.id}`, { status: next });
    void loadWorkflows();
  };

  const handleScanCarts = async () => {
    setScanResult(null);
    const res = await apiClient.post('/automations/cart-recovery/scan');
    setScanResult(
      `Scanned ${res.data.scanned} abandoned carts • Scheduled ${res.data.scheduled} reminders • Cancelled ${res.data.cancelled} (ordered)`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Cart Recovery &amp; Marketing Automations
          </h1>
          <p className="text-sm text-zinc-500">
            Consent-aware workflows with frequency caps and automatic order-completion cancellation
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleScanCarts()}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <ShoppingBag className="h-4 w-4" />
          Scan Abandoned Carts Now
        </button>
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
        className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Workflow name"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <select
          value={triggerType}
          onChange={(e) => setTriggerType(e.target.value)}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        >
          <option value="ABANDONED_CART">Abandoned Cart</option>
          <option value="WELCOME">Welcome Message</option>
          <option value="ORDER_CONFIRMED">Order Confirmation</option>
          <option value="REVIEW_REQUEST">Review Request</option>
        </select>
        <input
          type="number"
          min={5}
          value={delayMinutes}
          onChange={(e) => setDelayMinutes(Number(e.target.value))}
          placeholder="Delay (minutes)"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
        >
          <Plus className="h-3.5 w-3.5" /> Create Workflow
        </button>
      </form>

      {/* Workflows List */}
      <div className="space-y-3">
        {workflows.map((wf) => (
          <div
            key={wf.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-indigo-500" />
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{wf.name}</p>
                <p className="text-xs text-zinc-500">
                  Trigger: {wf.triggerType} • Delay: {wf.delayMinutes}m • Cap: {wf.frequencyCapHours}h • Executions:{' '}
                  {wf._count?.executions ?? 0}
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
        ))}
        {workflows.length === 0 && (
          <p className="text-xs text-zinc-500">No automation workflows created yet.</p>
        )}
      </div>
    </div>
  );
}
