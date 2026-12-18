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
  AlertCircle,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Power,
  Search,
} from 'lucide-react';

type PlatformType = 'shopify' | 'woocommerce' | 'wix' | 'csv';
type ImportObjectType = 'products' | 'customers' | 'orders' | 'categories' | 'redirects';
type ExportObjectType = 'products' | 'customers' | 'orders' | 'redirects';

const TARGET_FIELDS_BY_OBJECT: Record<ImportObjectType, Array<{ value: string; label: string }>> = {
  products: [
    { value: '', label: 'Ignore / Unmapped' },
    { value: 'name', label: 'name (Required)' },
    { value: 'sku', label: 'sku' },
    { value: 'price', label: 'price' },
    { value: 'compareAtPrice', label: 'compareAtPrice' },
    { value: 'inventory', label: 'inventory' },
    { value: 'description', label: 'description' },
    { value: 'categoryName', label: 'categoryName' },
    { value: 'brandName', label: 'brandName' },
    { value: 'tags', label: 'tags' },
    { value: 'images', label: 'images' },
    { value: 'urlSlug', label: 'urlSlug' },
    { value: 'status', label: 'status' },
    { value: 'sourceId', label: 'sourceId' },
  ],
  customers: [
    { value: '', label: 'Ignore / Unmapped' },
    { value: 'email', label: 'email (Required)' },
    { value: 'name', label: 'name (Full Name)' },
    { value: 'firstName', label: 'firstName' },
    { value: 'lastName', label: 'lastName' },
    { value: 'phone', label: 'phone' },
    { value: 'acceptsMarketing', label: 'acceptsMarketing' },
    { value: 'tags', label: 'tags' },
    { value: 'sourceId', label: 'sourceId' },
  ],
  orders: [
    { value: '', label: 'Ignore / Unmapped' },
    { value: 'orderNumber', label: 'orderNumber' },
    { value: 'customerEmail', label: 'customerEmail (Required)' },
    { value: 'customerName', label: 'customerName' },
    { value: 'totalAmount', label: 'totalAmount (Required)' },
    { value: 'subtotalAmount', label: 'subtotalAmount' },
    { value: 'taxAmount', label: 'taxAmount' },
    { value: 'shippingAmount', label: 'shippingAmount' },
    { value: 'discountAmount', label: 'discountAmount' },
    { value: 'currency', label: 'currency' },
    { value: 'paymentStatus', label: 'paymentStatus' },
    { value: 'fulfillmentStatus', label: 'fulfillmentStatus' },
    { value: 'sourceId', label: 'sourceId' },
  ],
  categories: [
    { value: '', label: 'Ignore / Unmapped' },
    { value: 'name', label: 'name (Required)' },
    { value: 'slug', label: 'slug' },
    { value: 'description', label: 'description' },
    { value: 'icon', label: 'icon' },
    { value: 'image', label: 'image' },
    { value: 'sourceId', label: 'sourceId' },
  ],
  redirects: [
    { value: '', label: 'Ignore / Unmapped' },
    { value: 'sourcePath', label: 'sourcePath (Required)' },
    { value: 'destinationPath', label: 'destinationPath (Required)' },
    { value: 'httpStatus', label: 'httpStatus (301 / 302)' },
  ],
};

const SAMPLE_CSV_BY_OBJECT: Record<ImportObjectType, Record<PlatformType, string>> = {
  products: {
    shopify: [
      'Handle,Title,"Body (HTML)",Vendor,Type,Tags,Variant SKU,Variant Price,Variant Compare At Price,Variant Inventory Qty,Image Src,Status',
      'classic-cotton-tee,"Classic Cotton Tee","Soft 100% organic cotton",OmniBasics,Apparel,"tshirt,cotton",TEE-BLK-M,29.99,39.99,45,https://placehold.co/600x600,active',
    ].join('\n'),
    woocommerce: [
      'ID,SKU,Name,Description,Regular price,Sale price,Stock,Categories,Tags,Images',
      '101,WOO-TEE-01,"Classic Cotton Tee","Soft cotton tee",39.99,29.99,45,Apparel,"tshirt,cotton",https://placehold.co/600x600',
    ].join('\n'),
    wix: [
      'handleId,name,description,sku,price,inventory,collection,productImageUrl',
      'wix-101,"Classic Cotton Tee","Soft cotton tee",WIX-TEE-01,29.99,45,Apparel,https://placehold.co/600x600',
    ].join('\n'),
    csv: [
      'sku,name,description,price,compareAtPrice,inventory,categoryName,tags,urlSlug',
      'CSV-TEE-01,"Classic Cotton Tee","Soft cotton tee",29.99,39.99,45,Apparel,"tshirt,cotton",classic-cotton-tee',
    ].join('\n'),
  },
  customers: {
    shopify: [
      'First Name,Last Name,Email,Phone,Accepts Email Marketing,Tags',
      'Ava,Patel,ava.patel@example.com,+15550101,yes,vip',
    ].join('\n'),
    woocommerce: [
      'first_name,last_name,email,billing_phone',
      'Ava,Patel,ava.patel@example.com,+15550101',
    ].join('\n'),
    wix: [
      'First Name,Last Name,Email,Phone,Email Subscriber',
      'Ava,Patel,ava.patel@example.com,+15550101,true',
    ].join('\n'),
    csv: [
      'name,email,phone,acceptsMarketing,tags',
      'Ava Patel,ava.patel@example.com,+15550101,true,vip',
    ].join('\n'),
  },
  orders: {
    shopify: [
      'Name,Email,Financial Status,Fulfillment Status,Currency,Total,Subtotal,Taxes,Shipping,Discount Amount',
      '#1001,ava.patel@example.com,paid,fulfilled,USD,64.99,59.99,5.00,0,0',
    ].join('\n'),
    woocommerce: [
      'order_id,billing_email,billing_first_name,order_total,order_currency,status',
      '1001,ava.patel@example.com,Ava,64.99,USD,completed',
    ].join('\n'),
    wix: [
      'orderNumber,customerEmail,customerName,totalAmount,currency,fulfillmentStatus',
      '1001,ava.patel@example.com,Ava Patel,64.99,USD,FULFILLED',
    ].join('\n'),
    csv: [
      'orderNumber,customerName,customerEmail,totalAmount,currency,paymentStatus,fulfillmentStatus',
      '1001,Ava Patel,ava.patel@example.com,64.99,USD,PAID,DELIVERED',
    ].join('\n'),
  },
  categories: {
    shopify: 'name,slug,description\nApparel,apparel,Clothing and accessories',
    woocommerce: 'name,slug,description\nApparel,apparel,Clothing and accessories',
    wix: 'name,slug,description\nApparel,apparel,Clothing and accessories',
    csv: 'name,slug,description,icon\nApparel,apparel,Clothing and accessories,👕',
  },
  redirects: {
    shopify: 'sourcePath,destinationPath,httpStatus\n/products/old-tee,/product/new-tee,301',
    woocommerce: 'sourcePath,destinationPath,httpStatus\n/product/old-tee,/products,301',
    wix: 'sourcePath,destinationPath,httpStatus\n/product-page/old-tee,/products,301',
    csv: 'sourcePath,destinationPath,httpStatus\n/old-catalog,/products,301',
  },
};

export function MigrationCenterStudio() {
  const [migrations, setMigrations] = useState<any[]>([]);
  const [redirects, setRedirects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'import' | 'export' | 'redirects'>('import');
  const [platform, setPlatform] = useState<PlatformType>('shopify');
  const [sourceMode, setSourceMode] = useState<'file' | 'api'>('file');
  const [apiConfig, setApiConfig] = useState({
    storeUrl: '',
    accessToken: '',
    consumerKey: '',
    consumerSecret: '',
    siteId: '',
  });
  const [fileType, setFileType] = useState<ImportObjectType>('products');
  const [apiObjects, setApiObjects] = useState<Array<'products' | 'customers' | 'orders'>>(['products']);
  const [fileName, setFileName] = useState<string>('');
  const [csvContent, setCsvContent] = useState('');

  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [inspectResult, setInspectResult] = useState<any>(null);
  const [mappings, setMappings] = useState<Array<{ sourceObject: string; sourceField: string; targetField: string }>>([]);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [migrationErrors, setMigrationErrors] = useState<any[]>([]);

  const [redirectForm, setRedirectForm] = useState({ sourcePath: '', destinationPath: '', httpStatus: 301 });
  const [redirectSearch, setRedirectSearch] = useState('');
  const [exportObjects, setExportObjects] = useState<ExportObjectType[]>([
    'products',
    'customers',
    'orders',
    'redirects',
  ]);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const resetJobWorkflowState = () => {
    setActiveJobId(null);
    setInspectResult(null);
    setMappings([]);
    setValidationResult(null);
    setImportResult(null);
    setMigrationErrors([]);
  };

  const loadData = async () => {
    try {
      const [mRes, rRes] = await Promise.all([v1Api.listMigrations(), v1Api.listRedirects()]);
      setMigrations(mRes.data?.migrations || []);
      setRedirects(rRes.data?.redirects || []);
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Unable to load migrations and redirects for this store.',
      });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const fetchJobErrors = async (jobId: string) => {
    try {
      const errRes = await v1Api.getMigrationErrors(jobId);
      setMigrationErrors(errRes.data?.errors || []);
    } catch {
      setMigrationErrors([]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    resetJobWorkflowState();
    const reader = new FileReader();
    reader.onload = () => setCsvContent(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSampleCsv = () => {
    const sample = SAMPLE_CSV_BY_OBJECT[fileType][platform] || SAMPLE_CSV_BY_OBJECT[fileType].csv;
    setFileName(`${platform}-${fileType}-sample.csv`);
    setCsvContent(sample);
    resetJobWorkflowState();
    setStatusBanner({
      type: 'info',
      text: `Loaded sample ${platform} ${fileType} CSV. Click "Inspect & Dry-Run Validate" to test it.`,
    });
  };

  const toggleApiObject = (obj: 'products' | 'customers' | 'orders') => {
    resetJobWorkflowState();
    setApiObjects((prev) => {
      if (prev.includes(obj)) {
        return prev.length > 1 ? prev.filter((item) => item !== obj) : prev;
      }
      return [...prev, obj];
    });
  };

  const runCreateAndUpload = async () => {
    const useApi = sourceMode === 'api' && platform !== 'csv';
    if (useApi) {
      if ((platform === 'shopify' || platform === 'woocommerce') && !apiConfig.storeUrl.trim()) {
        setStatusBanner({ type: 'error', text: 'Please enter the source Store URL.' });
        return;
      }
      if (platform === 'shopify' && !apiConfig.accessToken.trim()) {
        setStatusBanner({ type: 'error', text: 'Please enter your Shopify Admin API Access Token.' });
        return;
      }
      if (platform === 'woocommerce' && (!apiConfig.consumerKey.trim() || !apiConfig.consumerSecret.trim())) {
        setStatusBanner({ type: 'error', text: 'Please enter your WooCommerce Consumer Key and Consumer Secret.' });
        return;
      }
      if (platform === 'wix' && !apiConfig.accessToken.trim()) {
        setStatusBanner({ type: 'error', text: 'Please enter your Wix API Key / Access Token.' });
        return;
      }
    } else if (!csvContent.trim()) {
      setStatusBanner({ type: 'error', text: 'Please upload or paste a CSV file first.' });
      return;
    }

    setLoading(true);
    setStatusBanner(null);
    resetJobWorkflowState();

    try {
      const created = await v1Api.createMigration({
        sourcePlatform: platform,
        sourceMode: useApi ? 'api' : 'file',
        objects: useApi ? apiObjects : [fileType],
        ...(useApi ? { apiConfig } : {}),
      });
      const jobId = created.data.id;
      setActiveJobId(jobId);

      if (!useApi) {
        await v1Api.uploadMigrationFile(jobId, {
          fileType,
          fileName: fileName || `${platform}-${fileType}.csv`,
          content: csvContent,
        });
      }

      const inspectRes = await v1Api.inspectMigration(jobId);
      setInspectResult(inspectRes.data);
      setMappings(inspectRes.data?.mappings || []);

      if (useApi && inspectRes.data?.apiStatus && !['FETCHED_LIVE', 'PARTIAL_FETCH'].includes(inspectRes.data.apiStatus)) {
        const apiErrDetail = inspectRes.data?.apiErrors
          ? Object.entries(inspectRes.data.apiErrors)
              .map(([k, v]) => `${k}: ${v}`)
              .join('; ')
          : '';
        setStatusBanner({
          type: 'error',
          text: `API connection status: ${inspectRes.data.apiStatus}.${apiErrDetail ? ` (${apiErrDetail})` : ' Check your store URL and credentials.'}`,
        });
        await loadData();
        return;
      }

      const val = await v1Api.validateMigration(jobId);
      setValidationResult(val.data);

      if (val.data.failedCount > 0) {
        await fetchJobErrors(jobId);
      }

      if (val.data.totalEvaluated === 0) {
        setStatusBanner({
          type: 'info',
          text: 'No data rows were found in the source. Add rows or verify your source store has records.',
        });
      } else {
        setStatusBanner({
          type: val.data.failedCount > 0 && val.data.validCount === 0 ? 'error' : 'success',
          text: `Dry-run complete: ${val.data.validCount} valid, ${val.data.failedCount} failed.`,
        });
      }
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Migration validation failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMappingsAndRevalidate = async () => {
    if (!activeJobId) return;
    setLoading(true);
    setStatusBanner(null);
    setImportResult(null);
    try {
      const saved = await v1Api.saveMigrationMapping(activeJobId, mappings);
      setMappings(saved.data?.mappings || mappings);
      const val = await v1Api.validateMigration(activeJobId);
      setValidationResult(val.data);
      if (val.data.failedCount > 0) {
        await fetchJobErrors(activeJobId);
      } else {
        setMigrationErrors([]);
      }
      setStatusBanner({
        type: val.data.failedCount > 0 && val.data.validCount === 0 ? 'error' : 'success',
        text: `Mappings saved & re-validated: ${val.data.validCount} valid, ${val.data.failedCount} failed.`,
      });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Failed to save mappings or re-validate.',
      });
    } finally {
      setLoading(false);
    }
  };

  const runStartImport = async () => {
    if (!activeJobId) return;
    setLoading(true);
    setStatusBanner(null);
    try {
      const res = await v1Api.startMigration(activeJobId);
      setImportResult(res.data);
      if (res.data.failed > 0) {
        await fetchJobErrors(activeJobId);
      } else {
        setMigrationErrors([]);
      }
      setStatusBanner({
        type: res.data.failed > 0 && res.data.imported === 0 ? 'error' : 'success',
        text: `Import ${res.data.status?.toLowerCase() || 'complete'}: ${res.data.imported} imported, ${res.data.failed} failed.`,
      });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Import failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRetryFailed = async () => {
    if (!activeJobId) return;
    setLoading(true);
    setStatusBanner(null);
    try {
      const res = await v1Api.retryMigration(activeJobId);
      setImportResult(res.data);
      await fetchJobErrors(activeJobId);
      setStatusBanner({
        type: res.data.failed > 0 && res.data.imported === 0 ? 'error' : 'success',
        text: `Retry complete: ${res.data.imported} imported, ${res.data.failed} failed.`,
      });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Retry failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectJob = async (jobId: string) => {
    setLoading(true);
    setStatusBanner(null);
    try {
      const [jobRes, errRes, mapRes] = await Promise.all([
        v1Api.getMigration(jobId),
        v1Api.getMigrationErrors(jobId),
        v1Api.getMigrationMapping(jobId),
      ]);
      const job = jobRes.data?.migration;
      const summary = job?.summaryJson ? JSON.parse(job.summaryJson) : {};
      setActiveJobId(jobId);
      setInspectResult(summary.inventory ? { inventory: summary.inventory, apiStatus: summary.apiStatus, apiErrors: summary.apiErrors } : null);
      setMappings(mapRes.data?.mappings || []);
      setMigrationErrors(errRes.data?.errors || []);

      if (typeof summary.validCount === 'number') {
        setValidationResult(summary);
      } else {
        const counts = jobRes.data?.recordCounts || [];
        const validCount = counts.filter((c: any) => c.status === 'VALID').reduce((acc: number, c: any) => acc + c._count, 0);
        const failedCount = counts.filter((c: any) => c.status === 'FAILED').reduce((acc: number, c: any) => acc + c._count, 0);
        const importedCount = counts.filter((c: any) => c.status === 'IMPORTED').reduce((acc: number, c: any) => acc + c._count, 0);
        setValidationResult({ validCount, failedCount, totalEvaluated: validCount + failedCount + importedCount });
      }

      if (typeof summary.imported === 'number') {
        setImportResult({ imported: summary.imported, failed: summary.failed || 0, status: job?.status });
      } else {
        setImportResult(null);
      }

      setStatusBanner({
        type: 'info',
        text: `Loaded ${job?.sourcePlatform || ''} migration job (${job?.status}).`,
      });
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Unable to load migration job details.',
      });
    } finally {
      setLoading(false);
    }
  };

  const triggerDownload = (content: string, mimeType: string, downloadName: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = async (format: 'json' | 'csv') => {
    if (exportObjects.length === 0) {
      setStatusBanner({ type: 'error', text: 'Select at least one data type to export.' });
      return;
    }
    setLoading(true);
    setStatusBanner(null);
    try {
      const res = await v1Api.exportStoreData(exportObjects, format);
      const stamp = new Date().toISOString().slice(0, 10);

      if (format === 'json') {
        triggerDownload(
          JSON.stringify(res.data, null, 2),
          'application/json;charset=utf-8;',
          `miordr-store-export-${stamp}.json`,
        );
        setStatusBanner({ type: 'success', text: 'Exported store data in JSON archive format.' });
      } else {
        const csvSections: Record<string, string> = res.data?.data || {};
        const downloaded: string[] = [];
        const emptySections: string[] = [];

        for (const obj of exportObjects) {
          const csvText = csvSections[obj];
          if (csvText && csvText.trim().length > 0) {
            triggerDownload(csvText, 'text/csv;charset=utf-8;', `miordr-${obj}-${stamp}.csv`);
            downloaded.push(obj);
          } else {
            emptySections.push(obj);
          }
        }

        if (downloaded.length === 0) {
          setStatusBanner({
            type: 'info',
            text: 'No records found for the selected export types, so no CSV files were downloaded.',
          });
        } else {
          setStatusBanner({
            type: 'success',
            text: `Downloaded CSV for: ${downloaded.join(', ')}.${emptySections.length ? ` (Empty: ${emptySections.join(', ')})` : ''}`,
          });
        }
      }
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Export failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redirectForm.sourcePath.trim() || !redirectForm.destinationPath.trim()) {
      setStatusBanner({ type: 'error', text: 'Both source path and destination path are required.' });
      return;
    }
    setLoading(true);
    setStatusBanner(null);
    try {
      await v1Api.createRedirect({
        sourcePath: redirectForm.sourcePath.trim(),
        destinationPath: redirectForm.destinationPath.trim(),
        httpStatus: redirectForm.httpStatus,
      });
      setRedirectForm({ sourcePath: '', destinationPath: '', httpStatus: 301 });
      setStatusBanner({ type: 'success', text: 'SEO URL redirect saved.' });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Failed to save redirect.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRedirect = async (redirect: any) => {
    setLoading(true);
    try {
      await v1Api.updateRedirect(redirect.id, { isActive: !redirect.isActive });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Failed to update redirect status.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    setLoading(true);
    try {
      await v1Api.deleteRedirect(id);
      setStatusBanner({ type: 'success', text: 'Redirect deleted.' });
      await loadData();
    } catch (err: any) {
      setStatusBanner({
        type: 'error',
        text: err?.response?.data?.error?.message || 'Failed to delete redirect.',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredRedirects = redirects.filter((r) => {
    if (!redirectSearch.trim()) return true;
    const q = redirectSearch.toLowerCase();
    return r.sourcePath.toLowerCase().includes(q) || r.destinationPath.toLowerCase().includes(q);
  });

  const canStartImport =
    Boolean(activeJobId) &&
    Boolean(validationResult) &&
    (validationResult.validCount > 0) &&
    importResult?.status !== 'COMPLETED';

  const hasRetryableImportErrors =
    migrationErrors.some((e) => e.errorCode === 'IMPORT_EXECUTION_ERROR' || !e.errorCode);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-6 h-6 text-indigo-600" />
            Migration &amp; Portability Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Import from Shopify, WooCommerce, Wix, or CSV with field mapping, dry-run validation, idempotent batches, SEO redirects, and full data export.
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

      {statusBanner && (
        <div
          className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${
            statusBanner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : statusBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-indigo-50 border-indigo-200 text-indigo-900'
          }`}
        >
          {statusBanner.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${statusBanner.type === 'success' ? 'text-emerald-600' : 'text-indigo-600'}`}
            />
          )}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {activeTab === 'import' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h2 className="font-semibold text-slate-900">1. Select Source &amp; Import Method</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['shopify', 'woocommerce', 'wix', 'csv'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setPlatform(p);
                      if (p === 'csv') setSourceMode('file');
                      resetJobWorkflowState();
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
                    onClick={() => {
                      setSourceMode('file');
                      resetJobWorkflowState();
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 ${
                      sourceMode === 'file' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    CSV Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode('api');
                      resetJobWorkflowState();
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 ${
                      sourceMode === 'api' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    API Credentials
                  </button>
                </div>
              )}

              {sourceMode === 'api' && platform !== 'csv' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-700">Objects to Sync:</span>
                    {(['products', 'customers', 'orders'] as const).map((obj) => (
                      <label
                        key={obj}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs cursor-pointer capitalize ${
                          apiObjects.includes(obj)
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-medium'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={apiObjects.includes(obj)}
                          onChange={() => toggleApiObject(obj)}
                          className="accent-indigo-600"
                        />
                        {obj}
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3 items-center">
                  <select
                    value={fileType}
                    onChange={(e) => {
                      setFileType(e.target.value as ImportObjectType);
                      resetJobWorkflowState();
                    }}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="products">Products</option>
                    <option value="customers">Customers</option>
                    <option value="orders">Historical Orders</option>
                    <option value="categories">Categories</option>
                    <option value="redirects">URL Redirects</option>
                  </select>

                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Upload CSV File
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <button
                    type="button"
                    onClick={handleLoadSampleCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-700"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Load Sample CSV
                  </button>

                  {fileName && (
                    <span className="text-xs text-slate-500 font-mono truncate max-w-[200px]">{fileName}</span>
                  )}
                </div>
              )}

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
                    Live API sync fetches {apiObjects.join(', ')} directly from {platform} for dry-run validation and idempotent import.
                  </p>
                </div>
              ) : (
                <textarea
                  value={csvContent}
                  onChange={(e) => {
                    setCsvContent(e.target.value);
                    if (activeJobId) resetJobWorkflowState();
                  }}
                  rows={6}
                  placeholder={`Paste ${platform} ${fileType} CSV content here, or click "Load Sample CSV"...`}
                  className="w-full border border-slate-300 rounded-lg p-3 text-xs font-mono"
                />
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={runCreateAndUpload}
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                  Inspect &amp; Dry-Run Validate
                </button>

                {canStartImport && (
                  <button
                    onClick={runStartImport}
                    disabled={loading}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Start Idempotent Import ({validationResult.validCount})
                  </button>
                )}
              </div>
            </div>

            {activeJobId && mappings.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-slate-900">2. Field Mapping Review</h2>
                    <p className="text-xs text-slate-500">
                      Verify how detected source columns map to OmniStore fields before importing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveMappingsAndRevalidate}
                    disabled={loading}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Mapping &amp; Re-Validate
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-medium">Object</th>
                        <th className="px-3 py-2 font-medium">Source Column</th>
                        <th className="px-3 py-2 font-medium">Sample Value</th>
                        <th className="px-3 py-2 font-medium">OmniStore Target Field</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mappings.map((m, idx) => {
                        const objType = (m.sourceObject as ImportObjectType) || 'products';
                        const options = TARGET_FIELDS_BY_OBJECT[objType] || TARGET_FIELDS_BY_OBJECT.products;
                        const sampleVal = inspectResult?.inventory?.[m.sourceObject]?.sample?.[0]?.[m.sourceField] ?? '';
                        return (
                          <tr key={`${m.sourceObject}-${m.sourceField}`}>
                            <td className="px-3 py-2 capitalize text-slate-600">{m.sourceObject}</td>
                            <td className="px-3 py-2 font-mono text-slate-900">{m.sourceField}</td>
                            <td className="px-3 py-2 text-slate-500 max-w-[180px] truncate">{String(sampleVal)}</td>
                            <td className="px-3 py-2">
                              <select
                                value={m.targetField || ''}
                                onChange={(e) => {
                                  const next = [...mappings];
                                  next[idx] = { ...m, targetField: e.target.value };
                                  setMappings(next);
                                }}
                                className="w-full border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                              >
                                {options.map((opt) => (
                                  <option key={opt.value || '__ignore'} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {validationResult && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-slate-900 text-sm">3. Dry-Run Validation Summary</div>
                  <span className="text-xs text-slate-500">
                    Total evaluated: {validationResult.totalEvaluated ?? validationResult.validCount + validationResult.failedCount}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                    <div className="text-xs text-emerald-700">Valid Records</div>
                    <div className="text-lg font-bold text-emerald-800">{validationResult.validCount}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
                    <div className="text-xs text-amber-700">Failed Records</div>
                    <div className="text-lg font-bold text-amber-800">{validationResult.failedCount}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-600">Already Imported</div>
                    <div className="text-lg font-bold text-slate-800">{validationResult.skippedImportedCount || 0}</div>
                  </div>
                </div>
              </div>
            )}

            {importResult && (
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-sm flex flex-wrap items-center justify-between gap-3">
                <div>
                  Import <strong>{importResult.status || 'COMPLETED'}</strong>: Imported{' '}
                  <strong>{importResult.imported}</strong> records ({importResult.failed} failed).
                </div>
                {importResult.failed > 0 && hasRetryableImportErrors && (
                  <button
                    type="button"
                    onClick={handleRetryFailed}
                    disabled={loading}
                    className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-medium hover:bg-amber-700 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retry Failed Records
                  </button>
                )}
              </div>
            )}

            {migrationErrors.length > 0 && (
              <div className="bg-white border border-amber-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-amber-900 text-sm flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Failed Records ({migrationErrors.length})
                  </h3>
                  {hasRetryableImportErrors && (
                    <button
                      type="button"
                      onClick={handleRetryFailed}
                      disabled={loading}
                      className="px-3 py-1 bg-amber-600 text-white rounded-md text-xs font-medium hover:bg-amber-700 inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retry Execution Errors
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto max-h-60 border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Object</th>
                        <th className="px-3 py-2">Record ID</th>
                        <th className="px-3 py-2">Error Code</th>
                        <th className="px-3 py-2">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {migrationErrors.map((err) => (
                        <tr key={err.id}>
                          <td className="px-3 py-2 capitalize">{err.sourceObject}</td>
                          <td className="px-3 py-2 font-mono">{err.sourceRecordId}</td>
                          <td className="px-3 py-2 font-mono text-amber-700">{err.errorCode || 'ERROR'}</td>
                          <td className="px-3 py-2 text-slate-700">{err.errorMessage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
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
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {migrations.length === 0 ? (
                <p className="text-xs text-slate-400">No migrations run yet.</p>
              ) : (
                migrations.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectJob(m.id)}
                    className={`w-full text-left p-2.5 border rounded-lg text-xs flex justify-between items-center transition ${
                      activeJobId === m.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="font-semibold capitalize text-slate-900">
                        {m.sourcePlatform} ({m.sourceMode})
                      </div>
                      <div className="text-slate-500">{new Date(m.createdAt).toLocaleString()}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-slate-700">{m.status}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'redirects' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-indigo-600" />
              SEO URL Redirects (301 / 302)
            </h2>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={redirectSearch}
                onChange={(e) => setRedirectSearch(e.target.value)}
                placeholder="Filter redirects..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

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
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              Add Redirect
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {filteredRedirects.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No URL redirects configured yet.</p>
            ) : (
              filteredRedirects.map((r) => (
                <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono ${r.isActive ? 'text-slate-700' : 'text-slate-400 line-through'}`}>
                      {r.sourcePath}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="font-mono text-indigo-700">{r.destinationPath}</span>
                    <span className="text-xs px-1.5 py-0.5 bg-slate-100 rounded">{r.httpStatus}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        r.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {r.isActive ? 'Active' : 'Paused'}
                    </span>
                    {typeof r.hitCount === 'number' && (
                      <span className="text-xs text-slate-400">{r.hitCount} hits</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleRedirect(r)}
                      title={r.isActive ? 'Pause redirect' : 'Activate redirect'}
                      className="text-slate-400 hover:text-indigo-600 p-1"
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRedirect(r.id)}
                      title="Delete redirect"
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-900">Export Your Store Data</h2>
          <p className="text-sm text-slate-600">
            You retain full ownership of your catalog, customers, orders, and URL redirects. Download a complete portable archive anytime.
          </p>

          <div className="flex flex-wrap gap-2">
            {(['products', 'customers', 'orders', 'redirects'] as const).map((obj) => {
              const selected = exportObjects.includes(obj);
              return (
                <label
                  key={obj}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium capitalize cursor-pointer ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() =>
                      setExportObjects((prev) =>
                        prev.includes(obj) ? prev.filter((item) => item !== obj) : [...prev, obj],
                      )
                    }
                    className="accent-indigo-600"
                  />
                  {obj}
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleExport('json')}
              disabled={loading || exportObjects.length === 0}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export JSON Archive
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={loading || exportObjects.length === 0}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50"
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
