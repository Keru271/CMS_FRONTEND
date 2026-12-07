'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import {
  Activity,
  ShieldCheck,
  HardDrive,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Rocket,
  FileText,
} from 'lucide-react';

export function OperationsCenterStudio() {
  const [health, setHealth] = useState<any>(null);
  const [backups, setBackups] = useState<any[]>([]);
  const [restores, setRestores] = useState<any[]>([]);
  const [deployments, setDeployments] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    try {
      const [h, b, r, d, inc, a] = await Promise.all([
        v1Api.getStoreHealth(),
        v1Api.listBackups(),
        v1Api.listRestores(),
        v1Api.listDeployments(),
        v1Api.listIncidents(),
        v1Api.listAuditLogs(),
      ]);
      setHealth(h.data);
      setBackups(b.data?.backups || []);
      setRestores(r.data?.restores || []);
      setDeployments(d.data?.deployments || []);
      setIncidents(inc.data?.incidents || []);
      setAuditLogs(a.data?.logs || []);
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateBackup = async (type: 'FULL' | 'CATALOG' | 'THEME_CONFIG') => {
    setLoading(true);
    try {
      const res = await v1Api.createBackup(type);
      setStatusMsg(`Backup created (${res.data.backup.checksum.slice(0, 12)}...).`);
      await loadAll();
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (backupId: string) => {
    if (!confirm('Restore this tenant-scoped backup snapshot? This action is audited.')) return;
    setLoading(true);
    try {
      await v1Api.requestRestore(backupId, true);
      setStatusMsg('Restore completed and recorded in audit trail.');
      await loadAll();
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDeployment = async () => {
    setLoading(true);
    try {
      await v1Api.createDeployment();
      setStatusMsg('New release deployed.');
      await loadAll();
    } finally {
      setLoading(false);
    }
  };

  const handleRollback = async (deploymentId: string) => {
    setLoading(true);
    try {
      await v1Api.rollbackDeployment(deploymentId);
      setStatusMsg('Rolled back to selected release.');
      await loadAll();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            Managed Operations, Backups & Recovery
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor store health, SSL status, deployment releases, encrypted backups, and security audit logs.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleCreateBackup('FULL')}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2"
          >
            <HardDrive className="w-4 h-4" />
            Create Full Backup
          </button>
          <button
            onClick={handleCreateDeployment}
            disabled={loading}
            className="px-4 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg text-sm font-medium inline-flex items-center gap-2"
          >
            <Rocket className="w-4 h-4" />
            Snapshot Release
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      {/* Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-600" />
            Store Status
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1">{health?.status || 'HEALTHY'}</div>
          <div className="text-xs text-slate-500 mt-1">
            Target: {health?.objectives?.availabilityTarget || '99.9%'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Database Latency</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{health?.checks?.database?.latencyMs ?? '--'} ms</div>
          <div className="text-xs text-emerald-600 mt-1">RPO: 15m / RTO: 4h</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Domain & SSL</div>
          <div className="text-sm font-semibold text-slate-900 mt-1 truncate">
            {health?.checks?.domains?.primary || 'miordr.com'}
          </div>
          <div className="text-xs text-emerald-600 mt-1">{health?.checks?.domains?.sslStatus || 'VALID'}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">24h Webhook Failures</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{health?.checks?.webhooks24hFailures ?? 0}</div>
          <div className="text-xs text-slate-500 mt-1">Checkout: {health?.checks?.checkout?.status || 'OPERATIONAL'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Backups & Restores */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-indigo-600" />
            Tenant-Scoped Backups ({backups.length})
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {backups.length === 0 ? (
              <p className="text-sm text-slate-400">No backups created yet.</p>
            ) : (
              backups.map((b) => (
                <div key={b.id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-900">
                      {b.backupType} Backup <span className="text-xs text-slate-500">({Math.round(b.sizeBytes / 1024)} KB)</span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono">SHA256: {b.checksum?.slice(0, 16)}...</div>
                  </div>
                  <button
                    onClick={() => handleRestore(b.id)}
                    className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                </div>
              ))
            )}
          </div>
          {restores.length > 0 && (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
              Latest restore: <strong>{restores[0].status}</strong> — {restores[0].resultSummary}
            </div>
          )}
        </div>

        {/* Deployments & Rollback */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <Rocket className="w-4 h-4 text-indigo-600" />
            Deployment Releases ({deployments.length})
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {deployments.length === 0 ? (
              <p className="text-sm text-slate-400">No deployment releases recorded yet.</p>
            ) : (
              deployments.map((d) => (
                <div key={d.id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-900">{d.releaseVersion}</div>
                    <div className="text-xs text-slate-500">{new Date(d.deployedAt).toLocaleString()}</div>
                  </div>
                  <button
                    onClick={() => handleRollback(d.id)}
                    className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rollback
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Incidents & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Merchant-Visible Incidents
          </h2>
          {incidents.length === 0 ? (
            <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg">All systems operational. No active incidents.</p>
          ) : (
            incidents.map((inc) => (
              <div key={inc.id} className="p-3 border border-amber-200 bg-amber-50 rounded-lg text-sm">
                <div className="font-semibold">{inc.title} ({inc.status})</div>
                <div className="text-xs text-slate-700 mt-1">{inc.impactSummary}</div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-600" />
            Security & Operations Audit Log
          </h2>
          <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
            {auditLogs.length === 0 ? (
              <p className="text-slate-400">No audit events recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-2 bg-slate-50 rounded flex justify-between">
                  <span className="font-mono font-semibold text-slate-800">{log.action}</span>
                  <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
