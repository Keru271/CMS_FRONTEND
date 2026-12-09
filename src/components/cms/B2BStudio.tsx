'use client';

import React, { useEffect, useState } from 'react';
import { apiClient } from '@/src/lib/axios';
import { v1Api } from '@/src/lib/v1Api';
import {
  Building2,
  Users,
  Tag,
  FileCheck,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Calculator,
  XCircle,
  ArrowRightCircle,
  Power,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

type TabKey = 'companies' | 'pricing' | 'quotes' | 'orders' | 'bulk';

const COMPANY_ROLES = ['COMPANY_ADMIN', 'BUYER', 'APPROVER', 'FINANCE'] as const;
const PAYMENT_TERMS = ['PREPAID', 'NET_15', 'NET_30', 'NET_60', 'INVOICE'] as const;

export function B2BStudio() {
  const [b2bEnabled, setB2bEnabled] = useState<boolean>(true);
  const [companies, setCompanies] = useState<any[]>([]);
  const [priceLists, setPriceLists] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [tab, setTab] = useState<TabKey>('companies');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Company & Member forms
  const [companyForm, setCompanyForm] = useState({
    name: '',
    businessIdentifier: '',
    creditLimit: 10000,
    netTermsDays: 30,
  });
  const [expandedCompanyId, setExpandedCompanyId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    role: 'BUYER' as (typeof COMPANY_ROLES)[number],
  });

  // Price List & Item forms
  const [priceListForm, setPriceListForm] = useState({
    name: '',
    currency: 'USD',
    companyId: '',
  });
  const [expandedPriceListId, setExpandedPriceListId] = useState<string | null>(null);
  const [priceItemForm, setPriceItemForm] = useState({
    productId: '',
    variantSku: '',
    unitPrice: 0,
    minimumQuantity: 1,
    breaksText: '', // e.g. "10:90, 50:75"
  });

  // Pricing Calculator
  const [calcCompanyId, setCalcCompanyId] = useState('');
  const [calcProductId, setCalcProductId] = useState('');
  const [calcQty, setCalcQty] = useState(10);
  const [calcResult, setCalcResult] = useState<any | null>(null);

  // Quote form
  const [quoteForm, setQuoteForm] = useState({
    companyId: '',
    productId: '',
    quantity: 10,
    notes: '',
  });

  // Purchase Order form
  const [poForm, setPoForm] = useState({
    companyId: '',
    poNumber: '',
    paymentTerms: 'NET_30' as (typeof PAYMENT_TERMS)[number],
    productId: '',
    quantity: 10,
  });

  // Bulk CSV Order
  const [csvText, setCsvText] = useState('sku,quantity\n');
  const [bulkCompanyId, setBulkCompanyId] = useState('');
  const [bulkTerms, setBulkTerms] = useState<(typeof PAYMENT_TERMS)[number]>('NET_30');
  const [bulkResult, setBulkResult] = useState<{ resolvedItems: any[]; errors: any[] } | null>(null);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
  };

  const notifyError = (err: any, fallback: string) => {
    setStatusMsg(null);
    const msg = err?.response?.data?.error?.message || err?.response?.data?.message || fallback;
    setErrorMsg(msg);
  };

  const loadData = async () => {
    try {
      const [statusRes, c, p, q, po] = await Promise.all([
        v1Api.getB2BStatus().catch(() => ({ data: { store: { b2bEnabled: true } } })),
        v1Api.listCompanies(),
        v1Api.listPriceLists(),
        v1Api.listQuotes(),
        v1Api.listPurchaseOrders(),
      ]);
      if (statusRes.data?.store) {
        setB2bEnabled(Boolean(statusRes.data.store.b2bEnabled));
      }
      setCompanies(c.data?.companies || []);
      setPriceLists(p.data?.priceLists || []);
      setQuotes(q.data?.quotes || []);
      setPurchaseOrders(po.data?.purchaseOrders || []);
    } catch (err) {
      notifyError(err, 'Failed to load B2B data.');
    }

    try {
      const prodRes = await apiClient.get('/products?limit=100');
      const list = prodRes.data?.products || prodRes.data?.data || prodRes.data || [];
      if (Array.isArray(list)) setProducts(list);
    } catch {
      // Products list is optional helper for selectors
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleB2B = async () => {
    try {
      const next = !b2bEnabled;
      await v1Api.enableB2B(next);
      setB2bEnabled(next);
      notify(`B2B & Wholesale mode ${next ? 'enabled' : 'disabled'} for this store.`);
    } catch (err) {
      notifyError(err, 'Failed to update B2B status.');
    }
  };

  // --- Companies ---
  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyForm.name.trim()) return;
    try {
      await v1Api.createCompany(companyForm);
      setCompanyForm({ name: '', businessIdentifier: '', creditLimit: 10000, netTermsDays: 30 });
      notify('Company account created.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create company.');
    }
  };

  const handleUpdateCompanyStatus = async (id: string, status: string) => {
    try {
      await v1Api.updateCompany(id, { status });
      notify(`Company status updated to ${status}.`);
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update company status.');
    }
  };

  const handleDeleteCompany = async (id: string) => {
    try {
      await v1Api.deleteCompany(id);
      notify('Company deleted.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to delete company.');
    }
  };

  const handleAddMember = async (e: React.FormEvent, companyId: string) => {
    e.preventDefault();
    if (!memberForm.name.trim() || !memberForm.email.trim()) return;
    try {
      await v1Api.addCompanyMember(companyId, memberForm);
      setMemberForm({ name: '', email: '', role: 'BUYER' });
      notify('Company member added.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to add member.');
    }
  };

  const handleUpdateMemberRole = async (companyId: string, memberId: string, role: string) => {
    try {
      await v1Api.updateCompanyMember(companyId, memberId, { role });
      notify('Member role updated.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update member role.');
    }
  };

  const handleRemoveMember = async (companyId: string, memberId: string) => {
    try {
      await v1Api.removeCompanyMember(companyId, memberId);
      notify('Member removed.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to remove member.');
    }
  };

  // --- Price Lists ---
  const handleCreatePriceList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceListForm.name.trim()) return;
    try {
      await v1Api.createPriceList({
        name: priceListForm.name,
        currency: priceListForm.currency,
        companyId: priceListForm.companyId || undefined,
      });
      setPriceListForm({ name: '', currency: 'USD', companyId: '' });
      notify('Price list created.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create price list.');
    }
  };

  const handleUpdatePriceListStatus = async (id: string, status: string) => {
    try {
      await v1Api.updatePriceList(id, { status });
      notify(`Price list status updated to ${status}.`);
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update price list.');
    }
  };

  const handleDeletePriceList = async (id: string) => {
    try {
      await v1Api.deletePriceList(id);
      notify('Price list deleted.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to delete price list.');
    }
  };

  const handleAddPriceListItem = async (e: React.FormEvent, priceListId: string) => {
    e.preventDefault();
    if (!priceItemForm.productId.trim()) return;
    try {
      const quantityBreaks = priceItemForm.breaksText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((pair) => {
          const [minQty, unitPrice] = pair.split(':').map((n) => Number(n.trim()));
          return { minQty, unitPrice };
        })
        .filter((b) => !Number.isNaN(b.minQty) && !Number.isNaN(b.unitPrice) && b.minQty > 0);

      await v1Api.addPriceListItem(priceListId, {
        productId: priceItemForm.productId,
        variantSku: priceItemForm.variantSku || undefined,
        unitPrice: Number(priceItemForm.unitPrice),
        minimumQuantity: Number(priceItemForm.minimumQuantity || 1),
        quantityBreaks: quantityBreaks.length > 0 ? quantityBreaks : undefined,
      });
      setPriceItemForm({ productId: '', variantSku: '', unitPrice: 0, minimumQuantity: 1, breaksText: '' });
      notify('SKU pricing rule added.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to add pricing rule.');
    }
  };

  const handleDeletePriceListItem = async (priceListId: string, itemId: string) => {
    try {
      await v1Api.deletePriceListItem(priceListId, itemId);
      notify('Pricing rule removed.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to remove pricing rule.');
    }
  };

  const handleCalculatePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calcProductId) return;
    try {
      const res = await v1Api.calculateB2BPricing({
        companyId: calcCompanyId || undefined,
        items: [{ productId: calcProductId, quantity: Number(calcQty || 1) }],
      });
      setCalcResult(res.data);
    } catch (err) {
      notifyError(err, 'Failed to calculate pricing.');
    }
  };

  // --- Quotes ---
  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteForm.companyId || !quoteForm.productId) return;
    try {
      const calc = await v1Api.calculateB2BPricing({
        companyId: quoteForm.companyId,
        items: [{ productId: quoteForm.productId, quantity: Number(quoteForm.quantity || 1) }],
      });
      const items = calc.data?.items || [];
      const totalAmount = calc.data?.subtotal || 0;
      await v1Api.createQuote({
        companyId: quoteForm.companyId,
        items,
        totalAmount,
        notes: quoteForm.notes || undefined,
      });
      setQuoteForm({ companyId: '', productId: '', quantity: 10, notes: '' });
      notify('B2B quote created.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create quote.');
    }
  };

  const handleUpdateQuoteStatus = async (id: string, status: string) => {
    try {
      await v1Api.updateQuote(id, { status });
      notify(`Quote marked as ${status}.`);
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update quote.');
    }
  };

  const handleConvertQuote = async (id: string) => {
    try {
      await v1Api.convertQuote(id);
      notify('Quote converted to confirmed order.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to convert quote.');
    }
  };

  // --- Purchase Orders ---
  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poForm.companyId || !poForm.productId) return;
    try {
      const calc = await v1Api.calculateB2BPricing({
        companyId: poForm.companyId,
        items: [{ productId: poForm.productId, quantity: Number(poForm.quantity || 1) }],
      });
      const items = calc.data?.items || [];
      const totalAmount = calc.data?.subtotal || 0;
      await v1Api.createPurchaseOrder({
        companyId: poForm.companyId,
        poNumber: poForm.poNumber || undefined,
        paymentTerms: poForm.paymentTerms,
        items,
        totalAmount,
      });
      setPoForm({ companyId: '', poNumber: '', paymentTerms: 'NET_30', productId: '', quantity: 10 });
      notify('Purchase order submitted for approval.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create purchase order.');
    }
  };

  const handleApprovePO = async (id: string) => {
    try {
      await v1Api.approvePurchaseOrder(id);
      notify('Purchase order approved and converted to order.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to approve purchase order.');
    }
  };

  const handleRejectPO = async (id: string) => {
    try {
      await v1Api.rejectPurchaseOrder(id);
      notify('Purchase order rejected.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to reject purchase order.');
    }
  };

  // --- Bulk CSV ---
  const handleParseCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;
    try {
      const res = await v1Api.parseBulkOrderCsv(csvText);
      setBulkResult(res.data);
      notify(`Parsed ${res.data?.resolvedItems?.length || 0} valid SKU lines.`);
    } catch (err) {
      notifyError(err, 'Failed to parse CSV.');
    }
  };

  const handleCreatePOFromBulk = async () => {
    if (!bulkCompanyId || !bulkResult?.resolvedItems?.length) return;
    try {
      const calc = await v1Api.calculateB2BPricing({
        companyId: bulkCompanyId,
        items: bulkResult.resolvedItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      await v1Api.createPurchaseOrder({
        companyId: bulkCompanyId,
        paymentTerms: bulkTerms,
        items: calc.data?.items || bulkResult.resolvedItems,
        totalAmount: calc.data?.subtotal || 0,
      });
      setBulkResult(null);
      notify('Bulk purchase order created and submitted for approval.');
      setTab('orders');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create bulk purchase order.');
    }
  };

  const getProductName = (productId: string) => {
    const p = products.find((item) => item.id === productId);
    return p ? `${p.name}${p.sku ? ` (${p.sku})` : ''}` : productId;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-600" />
            B2B & Wholesale Commerce
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage company accounts, buyer/approver roles, contract price lists, quantity breaks, quotes, bulk CSV orders, and PO approvals.
          </p>
        </div>

        <button
          onClick={handleToggleB2B}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 border ${
            b2bEnabled
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
          }`}
        >
          <Power className="w-4 h-4" />
          B2B {b2bEnabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1 rounded-lg w-fit">
        {(
          [
            { key: 'companies', label: `Companies (${companies.length})` },
            { key: 'pricing', label: `Price Lists (${priceLists.length})` },
            { key: 'quotes', label: `Quotes (${quotes.length})` },
            { key: 'orders', label: `Purchase Orders (${purchaseOrders.length})` },
            { key: 'bulk', label: 'Bulk CSV Order' },
          ] as { key: TabKey; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md ${
              tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Alerts */}
      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {statusMsg}
          </span>
          <button onClick={() => setStatusMsg(null)} className="text-xs text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            {errorMsg}
          </span>
          <button onClick={() => setErrorMsg(null)} className="text-xs text-rose-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: COMPANIES & MEMBERS */}
      {tab === 'companies' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCompany} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Company Name</label>
              <input
                type="text"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                placeholder="Acme Wholesale Ltd"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="w-44">
              <label className="block text-xs font-medium text-slate-600 mb-1">Tax ID / GSTIN</label>
              <input
                type="text"
                value={companyForm.businessIdentifier}
                onChange={(e) => setCompanyForm({ ...companyForm, businessIdentifier: e.target.value })}
                placeholder="GSTIN / EIN"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="w-32">
              <label className="block text-xs font-medium text-slate-600 mb-1">Credit Limit</label>
              <input
                type="number"
                value={companyForm.creditLimit}
                onChange={(e) => setCompanyForm({ ...companyForm, creditLimit: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="w-32">
              <label className="block text-xs font-medium text-slate-600 mb-1">Net Terms (Days)</label>
              <input
                type="number"
                value={companyForm.netTermsDays}
                onChange={(e) => setCompanyForm({ ...companyForm, netTermsDays: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Add Company
            </button>
          </form>

          <div className="space-y-4">
            {companies.map((c) => {
              const isExpanded = expandedCompanyId === c.id;
              return (
                <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500">Tax ID: {c.businessIdentifier || 'N/A'}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={c.status}
                        onChange={(e) => handleUpdateCompanyStatus(c.id, e.target.value)}
                        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                      >
                        <option value="APPROVED">APPROVED</option>
                        <option value="PENDING">PENDING</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                      </select>
                      <button
                        onClick={() => setExpandedCompanyId(isExpanded ? null : c.id)}
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded inline-flex items-center gap-1 hover:bg-slate-50"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Members ({c.members?.length || 0})
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleDeleteCompany(c.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        title="Delete company"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                    <span>Credit Used: {c.creditUsed} / {c.creditLimit}</span>
                    <span>Net {c.netTermsDays}d</span>
                    <span>POs: {c._count?.purchaseOrders || 0}</span>
                    <span>Quotes: {c._count?.quotes || 0}</span>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <form onSubmit={(e) => handleAddMember(e, c.id)} className="flex flex-wrap gap-2 items-end">
                        <input
                          type="text"
                          placeholder="Member Name"
                          value={memberForm.name}
                          onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                          className="border border-slate-300 rounded px-2.5 py-1.5 text-xs flex-1 min-w-[140px]"
                          required
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={memberForm.email}
                          onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                          className="border border-slate-300 rounded px-2.5 py-1.5 text-xs flex-1 min-w-[180px]"
                          required
                        />
                        <select
                          value={memberForm.role}
                          onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value as any })}
                          className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                        >
                          {COMPANY_ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                        <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-medium">
                          Add Member
                        </button>
                      </form>

                      <div className="divide-y divide-slate-100">
                        {(c.members || []).length === 0 ? (
                          <p className="text-xs text-slate-400">No members added yet.</p>
                        ) : (
                          c.members.map((m: any) => (
                            <div key={m.id} className="py-2 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-medium text-slate-800">{m.name}</span>{' '}
                                <span className="text-slate-500">({m.email})</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  value={m.role}
                                  onChange={(e) => handleUpdateMemberRole(c.id, m.id, e.target.value)}
                                  className="border border-slate-300 rounded px-2 py-0.5 text-xs bg-white"
                                >
                                  {COMPANY_ROLES.map((r) => (
                                    <option key={r} value={r}>{r}</option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => handleRemoveMember(c.id, m.id)}
                                  className="text-rose-600 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PRICE LISTS & PRICING CALCULATOR */}
      {tab === 'pricing' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePriceList} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Price List Name</label>
              <input
                type="text"
                value={priceListForm.name}
                onChange={(e) => setPriceListForm({ ...priceListForm, name: e.target.value })}
                placeholder="Tier 1 Wholesale"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="w-28">
              <label className="block text-xs font-medium text-slate-600 mb-1">Currency</label>
              <select
                value={priceListForm.currency}
                onChange={(e) => setPriceListForm({ ...priceListForm, currency: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="w-48">
              <label className="block text-xs font-medium text-slate-600 mb-1">Assign Company (Optional)</label>
              <select
                value={priceListForm.companyId}
                onChange={(e) => setPriceListForm({ ...priceListForm, companyId: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">All / Global</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5">
              <Tag className="w-4 h-4" />
              Create Price List
            </button>
          </form>

          <div className="space-y-4">
            {priceLists.map((pl) => {
              const isExpanded = expandedPriceListId === pl.id;
              return (
                <div key={pl.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{pl.name}</div>
                      <div className="text-xs text-slate-500">
                        Currency: {pl.currency} • Company: {pl.company?.name || 'Global'} • {pl.items?.length || 0} SKU rules
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={pl.status}
                        onChange={(e) => handleUpdatePriceListStatus(pl.id, e.target.value)}
                        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                      <button
                        onClick={() => setExpandedPriceListId(isExpanded ? null : pl.id)}
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded inline-flex items-center gap-1 hover:bg-slate-50"
                      >
                        SKU Rules
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleDeletePriceList(pl.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        title="Delete price list"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <form onSubmit={(e) => handleAddPriceListItem(e, pl.id)} className="flex flex-wrap gap-2 items-end">
                        <div className="flex-1 min-w-[180px]">
                          <label className="block text-[11px] text-slate-500 mb-1">Product</label>
                          {products.length > 0 ? (
                            <select
                              value={priceItemForm.productId}
                              onChange={(e) => setPriceItemForm({ ...priceItemForm, productId: e.target.value })}
                              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                              required
                            >
                              <option value="">Select product...</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>{p.name} ({p.sku || p.price})</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              placeholder="Product ID"
                              value={priceItemForm.productId}
                              onChange={(e) => setPriceItemForm({ ...priceItemForm, productId: e.target.value })}
                              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                              required
                            />
                          )}
                        </div>
                        <div className="w-24">
                          <label className="block text-[11px] text-slate-500 mb-1">Unit Price</label>
                          <input
                            type="number"
                            step="0.01"
                            value={priceItemForm.unitPrice}
                            onChange={(e) => setPriceItemForm({ ...priceItemForm, unitPrice: Number(e.target.value) })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                            required
                          />
                        </div>
                        <div className="w-20">
                          <label className="block text-[11px] text-slate-500 mb-1">MOQ</label>
                          <input
                            type="number"
                            min={1}
                            value={priceItemForm.minimumQuantity}
                            onChange={(e) => setPriceItemForm({ ...priceItemForm, minimumQuantity: Number(e.target.value) })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="w-44">
                          <label className="block text-[11px] text-slate-500 mb-1">Breaks (qty:price, ...)</label>
                          <input
                            type="text"
                            placeholder="10:90, 50:75"
                            value={priceItemForm.breaksText}
                            onChange={(e) => setPriceItemForm({ ...priceItemForm, breaksText: e.target.value })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-medium">
                          Add Rule
                        </button>
                      </form>

                      <div className="divide-y divide-slate-100">
                        {(pl.items || []).length === 0 ? (
                          <p className="text-xs text-slate-400">No SKU rules yet.</p>
                        ) : (
                          pl.items.map((item: any) => (
                            <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-medium">{getProductName(item.productId)}</span> — Unit: {item.unitPrice} • MOQ: {item.minimumQuantity}
                                {item.quantityBreaksJson && (
                                  <span className="text-slate-500 ml-2">Breaks: {item.quantityBreaksJson}</span>
                                )}
                              </div>
                              <button
                                onClick={() => handleDeletePriceListItem(pl.id, item.id)}
                                className="text-rose-600 hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pricing Calculator */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Contract Pricing & Quantity Break Calculator
            </h2>
            <form onSubmit={handleCalculatePricing} className="flex flex-wrap gap-3 items-end">
              <div className="w-48">
                <label className="block text-xs text-slate-600 mb-1">Company (Optional)</label>
                <select
                  value={calcCompanyId}
                  onChange={(e) => setCalcCompanyId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Any / Global</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs text-slate-600 mb-1">Product</label>
                {products.length > 0 ? (
                  <select
                    value={calcProductId}
                    onChange={(e) => setCalcProductId(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                    required
                  >
                    <option value="">Select product...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.price})</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Product ID"
                    value={calcProductId}
                    onChange={(e) => setCalcProductId(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    required
                  />
                )}
              </div>
              <div className="w-28">
                <label className="block text-xs text-slate-600 mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={calcQty}
                  onChange={(e) => setCalcQty(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">
                Calculate
              </button>
            </form>
            {calcResult && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                {(calcResult.items || []).map((it: any) => (
                  <div key={it.productId} className="flex flex-wrap gap-4">
                    <span className="font-semibold">{it.name}</span>
                    <span>Unit Price: {it.unitPrice}</span>
                    <span>MOQ: {it.minimumQuantity} ({it.meetsMinimumQuantity ? 'Met' : 'Below MOQ'})</span>
                    <span>List: {it.appliedPriceList || 'Standard'}</span>
                    <span className="font-semibold">Line Total: {it.lineTotal}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: QUOTES */}
      {tab === 'quotes' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateQuote} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="w-48">
              <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
              <select
                value={quoteForm.companyId}
                onChange={(e) => setQuoteForm({ ...quoteForm, companyId: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                required
              >
                <option value="">Select company...</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Product</label>
              {products.length > 0 ? (
                <select
                  value={quoteForm.productId}
                  onChange={(e) => setQuoteForm({ ...quoteForm, productId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  required
                >
                  <option value="">Select product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.price})</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Product ID"
                  value={quoteForm.productId}
                  onChange={(e) => setQuoteForm({ ...quoteForm, productId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  required
                />
              )}
            </div>
            <div className="w-24">
              <label className="block text-xs font-medium text-slate-600 mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                value={quoteForm.quantity}
                onChange={(e) => setQuoteForm({ ...quoteForm, quantity: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="w-48">
              <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
              <input
                type="text"
                value={quoteForm.notes}
                onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                placeholder="RFQ notes..."
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              Create Quote
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900">B2B Quotes</h2>
            {quotes.length === 0 ? (
              <p className="text-sm text-slate-400">No quotes created yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {quotes.map((q) => (
                  <div key={q.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="font-semibold">{q.quoteNumber} — {q.company?.name}</div>
                      <div className="text-xs text-slate-500">
                        Total: {q.totalAmount} • Status: {q.status} {q.notes ? `• ${q.notes}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {q.status !== 'CONVERTED' && (
                        <>
                          <select
                            value={q.status}
                            onChange={(e) => handleUpdateQuoteStatus(q.id, e.target.value)}
                            className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                          >
                            <option value="REQUESTED">REQUESTED</option>
                            <option value="QUOTED">QUOTED</option>
                            <option value="ACCEPTED">ACCEPTED</option>
                            <option value="EXPIRED">EXPIRED</option>
                          </select>
                          <button
                            onClick={() => handleConvertQuote(q.id)}
                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1"
                          >
                            <ArrowRightCircle className="w-3.5 h-3.5" />
                            Convert to Order
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PURCHASE ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePO} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="w-48">
              <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
              <select
                value={poForm.companyId}
                onChange={(e) => setPoForm({ ...poForm, companyId: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                required
              >
                <option value="">Select company...</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="w-36">
              <label className="block text-xs font-medium text-slate-600 mb-1">PO Number</label>
              <input
                type="text"
                value={poForm.poNumber}
                onChange={(e) => setPoForm({ ...poForm, poNumber: e.target.value })}
                placeholder="Auto-generated"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="w-36">
              <label className="block text-xs font-medium text-slate-600 mb-1">Terms</label>
              <select
                value={poForm.paymentTerms}
                onChange={(e) => setPoForm({ ...poForm, paymentTerms: e.target.value as any })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {PAYMENT_TERMS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Product</label>
              {products.length > 0 ? (
                <select
                  value={poForm.productId}
                  onChange={(e) => setPoForm({ ...poForm, productId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  required
                >
                  <option value="">Select product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.price})</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Product ID"
                  value={poForm.productId}
                  onChange={(e) => setPoForm({ ...poForm, productId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  required
                />
              )}
            </div>
            <div className="w-24">
              <label className="block text-xs font-medium text-slate-600 mb-1">Qty</label>
              <input
                type="number"
                min={1}
                value={poForm.quantity}
                onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Submit PO
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-indigo-600" />
              Purchase Orders & Approvals
            </h2>
            {purchaseOrders.length === 0 ? (
              <p className="text-sm text-slate-400">No purchase orders submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <div key={po.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="font-semibold">{po.poNumber} — {po.company?.name}</div>
                      <div className="text-xs text-slate-500">
                        Total: {po.totalAmount} • Terms: {po.paymentTerms} • Status: {po.approvalStatus}
                      </div>
                    </div>
                    {po.approvalStatus === 'PENDING_APPROVAL' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApprovePO(po.id)}
                          className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium"
                        >
                          Approve & Create Order
                        </button>
                        <button
                          onClick={() => handleRejectPO(po.id)}
                          className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: BULK CSV ORDER */}
      {tab === 'bulk' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-indigo-600" />
              Bulk Order CSV Importer
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Paste SKU and quantity pairs (one per line, e.g. <code className="bg-slate-100 px-1 rounded">SKU-001,25</code>) to validate catalog SKUs and submit a wholesale Purchase Order.
            </p>
          </div>

          <form onSubmit={handleParseCsv} className="space-y-3">
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={'sku,quantity\nTSHIRT-BLK-L,50\nMUG-WHT,100'}
              className="w-full border border-slate-300 rounded-lg p-3 text-sm font-mono"
            />
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">
              Parse & Validate SKUs
            </button>
          </form>

          {bulkResult && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              {bulkResult.errors?.length > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 space-y-1">
                  <div className="font-semibold">Unresolved Lines ({bulkResult.errors.length})</div>
                  {bulkResult.errors.map((err, idx) => (
                    <div key={idx}>Line {err.line}: {err.sku} — {err.message}</div>
                  ))}
                </div>
              )}

              {bulkResult.resolvedItems?.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Resolved Items ({bulkResult.resolvedItems.length})
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg px-3">
                    {bulkResult.resolvedItems.map((it, idx) => (
                      <div key={idx} className="py-2 flex justify-between text-xs">
                        <span>{it.name} ({it.sku})</span>
                        <span>Qty: {it.quantity} • Base Unit: {it.unitPrice}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 items-end">
                    <div className="w-56">
                      <label className="block text-xs text-slate-600 mb-1">Company</label>
                      <select
                        value={bulkCompanyId}
                        onChange={(e) => setBulkCompanyId(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      >
                        <option value="">Select company...</option>
                        {companies.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-40">
                      <label className="block text-xs text-slate-600 mb-1">Payment Terms</label>
                      <select
                        value={bulkTerms}
                        onChange={(e) => setBulkTerms(e.target.value as any)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      >
                        {PAYMENT_TERMS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreatePOFromBulk}
                      disabled={!bulkCompanyId}
                      className="px-4 py-2 bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
                    >
                      Create Purchase Order from CSV
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
