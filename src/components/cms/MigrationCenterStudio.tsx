'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import {
  ArrowRightLeft,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Download,
  RefreshCw,
  Link2,
  Trash2,
  Play,
  FileSpreadsheet,
  KeyRound,
} from 'lucide-react';

export function MigrationCenterStudio() {
  const [migrations, setMigrations] = useState<any[]>([]);
  const [redirects, setRedirects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'import' | 'export' | 'redirects'>('import');
  const [platform, setPlatform] = useState<'shopify' | 'woocommerce' | 'wix' | 'csv'>('shopify');
  const [sourceMode, setSourceMode] = useState<'file' | 'api'>('file');
  const [apiConfig, setApiConfig] = useState({
    storeUrl: '',
    accessToken: '',
    consumerKey: '',
    consumerSecret: '',
    siteId: '',
  });
  const [fileType, setFileType] = useState<'products' | 'customers' | 'orders'>('products');
  const [csvContent, setCsvContent] = useState('');
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [redirectForm, setRedirectForm] = useState({ sourcePath: '', destinationPath: '', httpStatus: 301 });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const [mRes, rRes] = await Promise.all([v1Api.listMigrations(), v1Api.listRedirects()]);
      setMigrations(mRes.data?.migrations || []);
      setRedirects(rRes.data?.redirects || []);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvContent(String(reader.result || ''));
    reader.readAsText(file);
  };

  const runCreateAndUpload = async () => {
    const useApi = sourceMode === 'api' && platform !== 'csv';
    if (useApi) {
      if ((platform === 'shopify' || platform === 'woocommerce') && !apiConfig.storeUrl.trim()) {
        setStatusMsg('Please enter the source Store URL.');
        return;
      }
      if (platform === 'shopify' && !apiConfig.accessToken.trim()) {
        setStatusMsg('Please enter your Shopify Admin API Access Token.');
        return;
      }
      if (platform === 'woocommerce' && (!apiConfig.consumerKey.trim() || !apiConfig.consumerSecret.trim())) {
        setStatusMsg('Please enter your WooCommerce Consumer Key and Consumer Secret.');
        return;
      }
      if (platform === 'wix' && !apiConfig.accessToken.trim()) {
        setStatusMsg('Please enter your Wix API Key / Access Token.');
        return;
      }
    } else if (!csvContent.trim()) {
      setStatusMsg('Please upload or paste a CSV file first.');
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    try {
      const created = await v1Api.createMigration({
        sourcePlatform: platform,
        sourceMode: useApi ? 'api' : 'file',
        objects: [fileType],
        ...(useApi ? { apiConfig } : {}),
      });
      const jobId = created.data.id;
      setActiveJobId(jobId);
      if (!useApi) {
        await v1Api.uploadMigrationFile(jobId, {
          fileType,
          fileName: `${platform}-${fileType}.csv`,
          content: csvContent,
        });
      }
      const inspectRes = await v1Api.inspectMigration(jobId);
      if (useApi && inspectRes.data?.apiStatus && inspectRes.data.apiStatus !== 'FETCHED_LIVE') {
        setStatusMsg(`API connection status: ${inspectRes.data.apiStatus}. Check your store URL and credentials.`);
        await loadData();
        return;
      }
      const val = await v1Api.validateMigration(jobId);
      setValidationResult(val.data);
      setStatusMsg(`Dry-run complete: ${val.data.validCount} valid, ${val.data.failedCount} failed.`);
      await loadData();
    } catch (err: any) {
      setStatusMsg(err?.response?.data?.error?.message || 'Migration validation failed.');
    } finally {
      setLoading(false);
    }
  };

  const runStartImport = async () => {
    if (!activeJobId) return;
    setLoading(true);
    try {
      const res = await v1Api.startMigration(activeJobId);
      setImportResult(res.data);
      setStatusMsg(`Import complete: ${res.data.imported} imported, ${res.data.failed} failed.`);
      await loadData();
    } catch (err: any) {
      setStatusMsg(err?.response?.data?.error?.message || 'Import failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    setLoading(true);
    try {
      const res = await v1Api.exportStoreData(['products', 'customers', 'orders', 'redirects'], format);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `miordr-store-export-${Date.now()}.${format === 'csv' ? 'json' : 'json'}`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg(`Exported store data in ${format.toUpperCase()} format.`);
    } catch {
      setStatusMsg('Export failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redirectForm.sourcePath || !redirectForm.destinationPath) return;
    await v1Api.createRedirect(redirectForm);
    setRedirectForm({ sourcePath: '', destinationPath: '', httpStatus: 301 });
    await loadData();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-6 h-6 text-indigo-600" />
            Migration & Portability Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Import from Shopify, WooCommerce, Wix, or CSV with dry-run validation, idempotent batches, SEO redirects, and full data export.
          </p>
        </div>
        <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
          {(['import', 'redirects', 'export'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md capitalize transition ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'import' ? 'Import Store' : tab === 'redirects' ? `URL Redirects (${redirects.length})` : 'Export Data'}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-sm text-indigo-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
          {statusMsg}
        </div>
      )}

      {activeTab === 'import' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-slate-900">1. Select Source &amp; Import Method</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['shopify', 'woocommerce', 'wix', 'csv'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setPlatform(p);
                    if (p === 'csv') setSourceMode('file');
                  }}
                  className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                    platform === p ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {platform !== 'csv' && (
              <div className="flex gap-2 bg-slate-100 p-1 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setSourceMode('file')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 ${
                    sourceMode === 'file' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  CSV Upload
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('api')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 ${
                    sourceMode === 'api' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  API Credentials
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-3 items-center">
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value as any)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="products">Products</option>
                <option value="customers">Customers</option>
                <option value="orders">Historical Orders</option>
              </select>

              {sourceMode === 'file' && (
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Upload CSV File
                  <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                </label>
              )}
            </div>

            {sourceMode === 'api' && platform !== 'csv' ? (
              <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                {platform !== 'wix' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {platform === 'shopify' ? 'Shopify Store URL' : 'WooCommerce Store URL'}
                    </label>
                    <input
                      type="url"
                      value={apiConfig.storeUrl}
                      onChange={(e) => setApiConfig({ ...apiConfig, storeUrl: e.target.value })}
                      placeholder={platform === 'shopify' ? 'https://your-store.myshopify.com' : 'https://your-store.com'}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    />
                  </div>
                )}
                {platform === 'shopify' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Admin API Access Token</label>
                    <input
                      type="password"
                      value={apiConfig.accessToken}
                      onChange={(e) => setApiConfig({ ...apiConfig, accessToken: e.target.value })}
                      placeholder="shpat_..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    />
                  </div>
                )}
                {platform === 'woocommerce' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Consumer Key</label>
                      <input
                        type="text"
                        value={apiConfig.consumerKey}
                        onChange={(e) => setApiConfig({ ...apiConfig, consumerKey: e.target.value })}
                        placeholder="ck_..."
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Consumer Secret</label>
                      <input
                        type="password"
                        value={apiConfig.consumerSecret}
                        onChange={(e) => setApiConfig({ ...apiConfig, consumerSecret: e.target.value })}
                        placeholder="cs_..."
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                  </div>
                )}
                {platform === 'wix' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Wix API Key / Access Token</label>
                      <input
                        type="password"
                        value={apiConfig.accessToken}
                        onChange={(e) => setApiConfig({ ...apiConfig, accessToken: e.target.value })}
                        placeholder="IST.eyJ..."
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Wix Site ID (Optional for account keys)</label>
                      <input
                        type="text"
                        value={apiConfig.siteId}
                        onChange={(e) => setApiConfig({ ...apiConfig, siteId: e.target.value })}
                        placeholder="site-uuid"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  Live API sync fetches {fileType} directly from {platform} for dry-run validation and idempotent import.
                </p>
              </div>
            ) : (
              <textarea
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                rows={6}
                placeholder="Or paste CSV content here (e.g. Title,Variant SKU,Variant Price,Variant Inventory Qty)..."
                className="w-full border border-slate-300 rounded-lg p-3 text-xs font-mono"
              />
            )}

            <div className="flex flex-wrap gap-3">
              <button
                onClick={runCreateAndUpload}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 inline-flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Inspect & Dry-Run Validate
              </button>

              {activeJobId && (
                <button
                  onClick={runStartImport}
                  disabled={loading}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Start Idempotent Import
                </button>
              )}
            </div>

            {validationResult && (
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-sm space-y-1">
                <div className="font-semibold text-slate-900">Dry-Run Validation Summary</div>
                <div>Valid Records: <span className="font-semibold text-emerald-700">{validationResult.validCount}</span></div>
                <div>Failed Records: <span className="font-semibold text-amber-700">{validationResult.failedCount}</span></div>
              </div>
            )}

            {importResult && (
              <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200 text-sm">
                Imported <strong>{importResult.imported}</strong> records successfully ({importResult.failed} failed).
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Migration Safety Guarantees
            </h2>
            <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
              <li>Idempotent batch execution: retrying never creates duplicate SKUs or orders.</li>
              <li>Historical orders are marked <code className="bg-slate-100 px-1 rounded">isImported</code> and never decrement stock or send customer emails.</li>
              <li>Customer marketing consent is preserved only when explicitly verified.</li>
              <li>Passwords, raw payment tokens, and third-party app code are never migrated.</li>
            </ul>

            <h3 className="font-semibold text-slate-900 pt-2 border-t border-slate-100">Recent Migration Jobs</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {migrations.length === 0 ? (
                <p className="text-xs text-slate-400">No migrations run yet.</p>
              ) : (
                migrations.map((m) => (
                  <div key={m.id} className="p-2.5 border border-slate-200 rounded-lg text-xs flex justify-between items-center">
                    <div>
                      <div className="font-semibold capitalize">{m.sourcePlatform}</div>
                      <div className="text-slate-500">{new Date(m.createdAt).toLocaleDateString()}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">{m.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'redirects' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-indigo-600" />
            SEO URL Redirects (301 / 302)
          </h2>
          <form onSubmit={handleAddRedirect} className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Old path (e.g. /products/old-shirt)"
              value={redirectForm.sourcePath}
              onChange={(e) => setRedirectForm({ ...redirectForm, sourcePath: e.target.value })}
              className="flex-1 min-w-[200px] border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="New canonical path (e.g. /product/new-shirt)"
              value={redirectForm.destinationPath}
              onChange={(e) => setRedirectForm({ ...redirectForm, destinationPath: e.target.value })}
              className="flex-1 min-w-[200px] border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={redirectForm.httpStatus}
              onChange={(e) => setRedirectForm({ ...redirectForm, httpStatus: Number(e.target.value) })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">
              Add Redirect
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {redirects.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <span className="font-mono text-slate-700">{r.sourcePath}</span>
                  <span className="mx-2 text-slate-400">→</span>
                  <span className="font-mono text-indigo-700">{r.destinationPath}</span>
                  <span className="ml-2 text-xs px-1.5 py-0.5 bg-slate-100 rounded">{r.httpStatus}</span>
                </div>
                <button
                  onClick={async () => {
                    await v1Api.deleteRedirect(r.id);
                    loadData();
                  }}
                  className="text-slate-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-900">Export Your Store Data</h2>
          <p className="text-sm text-slate-600">
            You retain full ownership of your catalog, customers, orders, and URL redirects. Download a complete portable archive anytime.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleExport('json')}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export JSON Archive
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={loading}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Export CSV Bundle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
