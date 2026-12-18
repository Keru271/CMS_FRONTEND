'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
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
  Pencil,
  Wallet,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

type TabKey = 'companies' | 'pricing' | 'quotes' | 'orders' | 'bulk';

const COMPANY_ROLES = ['COMPANY_ADMIN', 'BUYER', 'APPROVER', 'FINANCE'] as const;
const PAYMENT_TERMS = ['PREPAID', 'NET_15', 'NET_30', 'NET_60', 'INVOICE'] as const;
const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'] as const;

interface LineDraft {
  productId: string;
  quantity: number;
  variantSku?: string;
  unitPrice?: string; // optional override for quotes
}

function getCurrencySymbol(currency?: string | null): string {
  switch ((currency || 'USD').toUpperCase()) {
    case 'INR':
      return '₹';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    default:
      return '$';
  }
}

function formatMoney(amount: number | string | null | undefined, currency?: string | null): string {
  const num = Number(amount || 0);
  const sym = getCurrencySymbol(currency);
  return `${sym}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function parseBreaksInput(raw: string): {
  valid: boolean;
  breaks: Array<{ minQty: number; unitPrice: number }>;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, breaks: [] };

  const tokens = trimmed
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const breaks: Array<{ minQty: number; unitPrice: number }> = [];
  for (const token of tokens) {
    const parts = token.split(':');
    if (parts.length !== 2) {
      return {
        valid: false,
        breaks: [],
        error: `Invalid quantity break "${token}". Use "minQty:unitPrice" pairs separated by commas (e.g. "10:90, 50:75").`,
      };
    }
    const minQty = Number(parts[0].trim());
    const unitPrice = Number(parts[1].trim());
    if (!Number.isFinite(minQty) || minQty <= 0 || !Number.isFinite(unitPrice) || unitPrice < 0) {
      return {
        valid: false,
        breaks: [],
        error: `Invalid numbers in quantity break "${token}". Minimum quantity must be > 0 and price >= 0.`,
      };
    }
    breaks.push({ minQty: Math.floor(minQty), unitPrice });
  }

  return { valid: true, breaks };
}

function formatBreaksBadges(breaksJson?: string | null, currency?: string | null): string[] {
  if (!breaksJson) return [];
  try {
    const parsed = JSON.parse(breaksJson);
    if (!Array.isArray(parsed)) return [];
    return [...parsed]
      .sort((a, b) => Number(a.minQty) - Number(b.minQty))
      .map((b) => `${b.minQty}+ @ ${formatMoney(b.unitPrice, currency)}`);
  } catch {
    return [];
  }
}

function parseBreaksToText(breaksJson?: string | null): string {
  if (!breaksJson) return '';
  try {
    const parsed = JSON.parse(breaksJson);
    if (!Array.isArray(parsed)) return '';
    return parsed.map((b) => `${b.minQty}:${b.unitPrice}`).join(', ');
  } catch {
    return '';
  }
}

export function B2BStudio() {
  const [isLoading, setIsLoading] = useState(true);
  const [b2bEnabled, setB2bEnabled] = useState<boolean>(false);
  const [storeCurrency, setStoreCurrency] = useState<string>('USD');
  const [companies, setCompanies] = useState<any[]>([]);
  const [priceLists, setPriceLists] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>('companies');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Confirmation modal/state for destructive actions
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'company' | 'priceList';
    id: string;
    name: string;
  } | null>(null);

  // Company & Member state
  const [companyForm, setCompanyForm] = useState({
    name: '',
    businessIdentifier: '',
    creditLimit: 10000,
    netTermsDays: 30,
  });
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editCompanyForm, setEditCompanyForm] = useState({
    name: '',
    businessIdentifier: '',
    creditLimit: 0,
    netTermsDays: 0,
  });
  const [paymentCompanyId, setPaymentCompanyId] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState({ amount: 0, reference: '' });
  const [expandedCompanyId, setExpandedCompanyId] = useState<string | null>(null);
  const [memberForms, setMemberForms] = useState<
    Record<string, { name: string; email: string; role: (typeof COMPANY_ROLES)[number] }>
  >({});

  // Price List & Item state
  const [priceListForm, setPriceListForm] = useState({
    name: '',
    currency: 'USD',
    companyId: '',
  });
  const [expandedPriceListId, setExpandedPriceListId] = useState<string | null>(null);
  const [priceItemForms, setPriceItemForms] = useState<
    Record<string, { productId: string; variantSku: string; unitPrice: number; minimumQuantity: number; breaksText: string }>
  >({});
  const [editingPriceItem, setEditingPriceItem] = useState<{
    priceListId: string;
    itemId: string;
    variantSku: string;
    unitPrice: number;
    minimumQuantity: number;
    breaksText: string;
  } | null>(null);

  // Pricing Calculator
  const [calcCompanyId, setCalcCompanyId] = useState('');
  const [calcProductId, setCalcProductId] = useState('');
  const [calcVariantSku, setCalcVariantSku] = useState('');
  const [calcQty, setCalcQty] = useState(10);
  const [calcResult, setCalcResult] = useState<any | null>(null);

  // Multi-line Quote Builder
  const [quoteCompanyId, setQuoteCompanyId] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteLines, setQuoteLines] = useState<LineDraft[]>([{ productId: '', quantity: 10, unitPrice: '' }]);

  // Multi-line Purchase Order Builder
  const [poCompanyId, setPoCompanyId] = useState('');
  const [poNumber, setPoNumber] = useState('');
  const [poPaymentTerms, setPoPaymentTerms] = useState<(typeof PAYMENT_TERMS)[number]>('NET_30');
  const [poLines, setPoLines] = useState<LineDraft[]>([{ productId: '', quantity: 10 }]);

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
    const msg =
      err?.response?.data?.error?.message ||
      err?.response?.data?.message ||
      err?.message ||
      fallback;
    setErrorMsg(msg);
  };

  const loadData = async () => {
    try {
      const [statusRes, c, p, q, po] = await Promise.all([
        v1Api.getB2BStatus(),
        v1Api.listCompanies(),
        v1Api.listPriceLists(),
        v1Api.listQuotes(),
        v1Api.listPurchaseOrders(),
      ]);
      if (statusRes.data?.store) {
        setB2bEnabled(Boolean(statusRes.data.store.b2bEnabled));
        const curr = statusRes.data.store.currency || 'USD';
        setStoreCurrency(curr);
        setPriceListForm((prev) => (prev.name ? prev : { ...prev, currency: curr }));
      }
      setCompanies(c.data?.companies || []);
      setPriceLists(p.data?.priceLists || []);
      setQuotes(q.data?.quotes || []);
      setPurchaseOrders(po.data?.purchaseOrders || []);
    } catch (err) {
      notifyError(err, 'Failed to load B2B data.');
    } finally {
      setIsLoading(false);
    }

    try {
      const prodRes = await apiClient.get('/products?limit=250');
      const list = prodRes.data?.products || prodRes.data?.data || prodRes.data || [];
      if (Array.isArray(list)) {
        setProducts(list);
        setProductsError(null);
      }
    } catch {
      setProductsError('Could not load product catalog; enter Product IDs manually if needed.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const productById = useMemo(() => {
    const map = new Map<string, any>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const approvedCompanies = useMemo(
    () => companies.filter((c) => c.status === 'APPROVED'),
    [companies],
  );

  const getProductLabel = (p: any) =>
    `${p.name}${p.sku ? ` (${p.sku})` : ''} — ${formatMoney(p.price, storeCurrency)}`;

  const getProductName = (productId: string) => {
    const p = productById.get(productId);
    return p ? `${p.name}${p.sku ? ` (${p.sku})` : ''}` : productId;
  };

  const renderProductSelect = (
    id: string,
    value: string,
    onChange: (val: string) => void,
    disabled?: boolean,
  ) => {
    if (products.length > 0) {
      return (
        <select
          id={id}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
          required
        >
          <option value="">Select product...</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {getProductLabel(p)}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        id={id}
        name={id}
        type="text"
        placeholder="Product ID"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
        required
      />
    );
  };

  const handleToggleB2B = async () => {
    try {
      const next = !b2bEnabled;
      setB2bEnabled(next);
      await v1Api.enableB2B(next);
      notify(`B2B & Wholesale mode ${next ? 'enabled' : 'disabled'} for this store.`);
    } catch (err) {
      setB2bEnabled((prev) => !prev);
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
    const prev = companies;
    setCompanies((list) => list.map((c) => (c.id === id ? { ...c, status } : c)));
    try {
      await v1Api.updateCompany(id, { status });
      notify(`Company status updated to ${status}.`);
      loadData();
    } catch (err) {
      setCompanies(prev);
      notifyError(err, 'Failed to update company status.');
    }
  };

  const handleSaveCompanyEdit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    try {
      await v1Api.updateCompany(id, {
        name: editCompanyForm.name,
        businessIdentifier: editCompanyForm.businessIdentifier,
        creditLimit: Number(editCompanyForm.creditLimit),
        netTermsDays: Number(editCompanyForm.netTermsDays),
      });
      setEditingCompanyId(null);
      notify('Company details updated.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update company details.');
    }
  };

  const handleRecordCreditPayment = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!paymentForm.amount || paymentForm.amount <= 0) return;
    try {
      await v1Api.recordCompanyCreditPayment(id, {
        amount: Number(paymentForm.amount),
        reference: paymentForm.reference.trim() || undefined,
      });
      setPaymentCompanyId(null);
      setPaymentForm({ amount: 0, reference: '' });
      notify('Credit payment recorded.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to record credit payment.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.type === 'company') {
        await v1Api.deleteCompany(confirmDelete.id);
        notify(`Company "${confirmDelete.name}" deleted.`);
      } else {
        await v1Api.deletePriceList(confirmDelete.id);
        notify(`Price list "${confirmDelete.name}" deleted.`);
      }
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      notifyError(err, `Failed to delete ${confirmDelete.type}.`);
    }
  };

  const getMemberForm = (companyId: string) =>
    memberForms[companyId] || { name: '', email: '', role: 'BUYER' as const };

  const setMemberFormFor = (
    companyId: string,
    patch: Partial<{ name: string; email: string; role: (typeof COMPANY_ROLES)[number] }>,
  ) => {
    setMemberForms((prev) => ({
      ...prev,
      [companyId]: { ...getMemberForm(companyId), ...patch },
    }));
  };

  const handleAddMember = async (e: React.FormEvent, companyId: string) => {
    e.preventDefault();
    const form = getMemberForm(companyId);
    if (!form.name.trim() || !form.email.trim()) return;
    try {
      await v1Api.addCompanyMember(companyId, form);
      setMemberFormFor(companyId, { name: '', email: '', role: 'BUYER' });
      notify('Company member added.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to add member.');
    }
  };

  const handleUpdateMemberRole = async (companyId: string, memberId: string, role: string) => {
    const prev = companies;
    setCompanies((list) =>
      list.map((c) =>
        c.id === companyId
          ? { ...c, members: (c.members || []).map((m: any) => (m.id === memberId ? { ...m, role } : m)) }
          : c,
      ),
    );
    try {
      await v1Api.updateCompanyMember(companyId, memberId, { role });
      notify('Member role updated.');
      loadData();
    } catch (err) {
      setCompanies(prev);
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
      setPriceListForm({ name: '', currency: storeCurrency, companyId: '' });
      notify('Price list created.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create price list.');
    }
  };

  const handleUpdatePriceListStatus = async (id: string, status: string) => {
    const prev = priceLists;
    setPriceLists((list) => list.map((pl) => (pl.id === id ? { ...pl, status } : pl)));
    try {
      await v1Api.updatePriceList(id, { status });
      notify(`Price list status updated to ${status}.`);
      loadData();
    } catch (err) {
      setPriceLists(prev);
      notifyError(err, 'Failed to update price list.');
    }
  };

  const getPriceItemForm = (priceListId: string) =>
    priceItemForms[priceListId] || {
      productId: '',
      variantSku: '',
      unitPrice: 0,
      minimumQuantity: 1,
      breaksText: '',
    };

  const setPriceItemFormFor = (
    priceListId: string,
    patch: Partial<{ productId: string; variantSku: string; unitPrice: number; minimumQuantity: number; breaksText: string }>,
  ) => {
    setPriceItemForms((prev) => ({
      ...prev,
      [priceListId]: { ...getPriceItemForm(priceListId), ...patch },
    }));
  };

  const handleAddPriceListItem = async (e: React.FormEvent, priceListId: string) => {
    e.preventDefault();
    const form = getPriceItemForm(priceListId);
    if (!form.productId.trim()) return;

    const parsedBreaks = parseBreaksInput(form.breaksText);
    if (!parsedBreaks.valid) {
      setErrorMsg(parsedBreaks.error || 'Invalid quantity breaks.');
      return;
    }

    try {
      await v1Api.addPriceListItem(priceListId, {
        productId: form.productId,
        variantSku: form.variantSku.trim() || undefined,
        unitPrice: Number(form.unitPrice),
        minimumQuantity: Number(form.minimumQuantity || 1),
        quantityBreaks: parsedBreaks.breaks.length > 0 ? parsedBreaks.breaks : undefined,
      });
      setPriceItemFormFor(priceListId, {
        productId: '',
        variantSku: '',
        unitPrice: 0,
        minimumQuantity: 1,
        breaksText: '',
      });
      notify('SKU pricing rule added.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to add pricing rule.');
    }
  };

  const handleSavePriceItemEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPriceItem) return;
    const parsedBreaks = parseBreaksInput(editingPriceItem.breaksText);
    if (!parsedBreaks.valid) {
      setErrorMsg(parsedBreaks.error || 'Invalid quantity breaks.');
      return;
    }
    try {
      await v1Api.updatePriceListItem(editingPriceItem.priceListId, editingPriceItem.itemId, {
        variantSku: editingPriceItem.variantSku.trim(),
        unitPrice: Number(editingPriceItem.unitPrice),
        minimumQuantity: Number(editingPriceItem.minimumQuantity || 1),
        quantityBreaks: parsedBreaks.breaks,
      });
      setEditingPriceItem(null);
      notify('SKU pricing rule updated.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to update pricing rule.');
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
        items: [
          {
            productId: calcProductId,
            quantity: Number(calcQty || 1),
            ...(calcVariantSku.trim() ? { variantSku: calcVariantSku.trim() } : {}),
          },
        ],
      });
      setCalcResult(res.data);
    } catch (err) {
      notifyError(err, 'Failed to calculate pricing.');
    }
  };

  // --- Quotes ---
  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = quoteLines.filter((l) => l.productId && Number(l.quantity) > 0);
    if (!quoteCompanyId || validLines.length === 0) return;
    try {
      const payloadItems = validLines.map((l) => ({
        productId: l.productId,
        quantity: Number(l.quantity),
        ...(l.unitPrice && l.unitPrice.trim() !== '' ? { unitPrice: Number(l.unitPrice) } : {}),
      }));
      const calc = await v1Api.calculateB2BPricing({
        companyId: quoteCompanyId,
        items: payloadItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      const calculatedItems = (calc.data?.items || []).map((item: any, idx: number) => {
        const override = payloadItems[idx]?.unitPrice;
        if (typeof override === 'number' && Number.isFinite(override) && override >= 0) {
          return {
            ...item,
            unitPrice: override,
            lineTotal: Number((override * item.quantity).toFixed(2)),
          };
        }
        return item;
      });
      const totalAmount = Number(
        calculatedItems.reduce((s: number, i: any) => s + Number(i.lineTotal || 0), 0).toFixed(2),
      );
      await v1Api.createQuote({
        companyId: quoteCompanyId,
        items: calculatedItems.length > 0 ? calculatedItems : payloadItems,
        totalAmount,
        notes: quoteNotes || undefined,
      });
      setQuoteCompanyId('');
      setQuoteNotes('');
      setQuoteLines([{ productId: '', quantity: 10, unitPrice: '' }]);
      notify('B2B quote created.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create quote.');
    }
  };

  const handleUpdateQuoteStatus = async (id: string, status: string) => {
    const prev = quotes;
    setQuotes((list) => list.map((q) => (q.id === id ? { ...q, status } : q)));
    try {
      await v1Api.updateQuote(id, { status });
      notify(`Quote marked as ${status}.`);
      loadData();
    } catch (err) {
      setQuotes(prev);
      notifyError(err, 'Failed to update quote.');
    }
  };

  const handleConvertQuote = async (id: string) => {
    try {
      const res = await v1Api.convertQuote(id);
      const orderNum = res.data?.order?.orderNumber;
      notify(orderNum ? `Quote converted to order ${orderNum}.` : 'Quote converted to confirmed order.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to convert quote.');
    }
  };

  // --- Purchase Orders ---
  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = poLines.filter((l) => l.productId && Number(l.quantity) > 0);
    if (!poCompanyId || validLines.length === 0) return;
    try {
      const calc = await v1Api.calculateB2BPricing({
        companyId: poCompanyId,
        items: validLines.map((l) => ({ productId: l.productId, quantity: Number(l.quantity) })),
      });
      await v1Api.createPurchaseOrder({
        companyId: poCompanyId,
        poNumber: poNumber.trim() || undefined,
        paymentTerms: poPaymentTerms,
        items: calc.data?.items || validLines,
        totalAmount: calc.data?.subtotal || 0,
      });
      setPoCompanyId('');
      setPoNumber('');
      setPoPaymentTerms('NET_30');
      setPoLines([{ productId: '', quantity: 10 }]);
      notify('Purchase order submitted for approval.');
      loadData();
    } catch (err) {
      notifyError(err, 'Failed to create purchase order.');
    }
  };

  const handleApprovePO = async (id: string) => {
    try {
      const res = await v1Api.approvePurchaseOrder(id);
      const orderNum = res.data?.order?.orderNumber;
      notify(
        orderNum
          ? `Purchase order approved and converted to order ${orderNum}.`
          : 'Purchase order approved and converted to order.',
      );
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
  const runCsvParse = async (text: string, companyId?: string) => {
    if (!text.trim()) return;
    try {
      const res = await v1Api.parseBulkOrderCsv(text, companyId || undefined);
      setBulkResult(res.data);
      notify(`Parsed ${res.data?.resolvedItems?.length || 0} valid SKU line(s).`);
    } catch (err) {
      notifyError(err, 'Failed to parse CSV.');
    }
  };

  const handleParseCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    await runCsvParse(csvText, bulkCompanyId);
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setCsvText(text);
      await runCsvParse(text, bulkCompanyId);
    } catch {
      setErrorMsg('Failed to read CSV file.');
    }
  };

  const handleBulkCompanyChange = async (nextCompanyId: string) => {
    setBulkCompanyId(nextCompanyId);
    if (bulkResult && csvText.trim()) {
      try {
        const res = await v1Api.parseBulkOrderCsv(csvText, nextCompanyId || undefined);
        setBulkResult(res.data);
      } catch {
        // Ignore silent re-price error
      }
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

  const parseJsonArray = (jsonStr?: string | null): any[] => {
    if (!jsonStr) return [];
    try {
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-600" />
            B2B &amp; Wholesale Commerce
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage company accounts, buyer/approver roles, contract price lists, quantity breaks, quotes, bulk CSV orders, and PO approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleB2B}
          disabled={isLoading}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 border transition-colors ${
            b2bEnabled
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
          }`}
        >
          <Power className="w-4 h-4" />
          B2B {b2bEnabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      {/* Disabled Notice */}
      {!isLoading && !b2bEnabled && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>B2B &amp; Wholesale mode is currently disabled.</strong> Enable it using the toggle above to create companies, price lists, quotes, or purchase orders.
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleB2B}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
          >
            Enable B2B Mode
          </button>
        </div>
      )}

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
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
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
          <button type="button" onClick={() => setStatusMsg(null)} className="text-xs text-emerald-700 underline">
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
          <button type="button" onClick={() => setErrorMsg(null)} className="text-xs text-rose-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {productsError && (
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
          {productsError}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-rose-700 font-semibold">
                <AlertTriangle className="w-5 h-5" />
                Confirm Deletion
              </div>
              <p className="text-sm text-slate-600">
                Are you sure you want to delete{' '}
                <strong className="text-slate-900">{confirmDelete.name}</strong>?
                {confirmDelete.type === 'company'
                  ? ' All associated members, quotes, and purchase orders for this company will also be removed.'
                  : ' All SKU pricing rules in this price list will be removed.'}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
                >
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* TAB 1: COMPANIES & MEMBERS */}
      {tab === 'companies' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCompany} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="company-name" className="block text-xs font-medium text-slate-600 mb-1">
                Company Name
              </label>
              <input
                id="company-name"
                name="companyName"
                type="text"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                placeholder="Acme Wholesale Ltd"
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
                required
              />
            </div>
            <div className="w-44">
              <label htmlFor="company-tax-id" className="block text-xs font-medium text-slate-600 mb-1">
                Tax ID / GSTIN
              </label>
              <input
                id="company-tax-id"
                name="businessIdentifier"
                type="text"
                value={companyForm.businessIdentifier}
                onChange={(e) => setCompanyForm({ ...companyForm, businessIdentifier: e.target.value })}
                placeholder="GSTIN / EIN"
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div className="w-36">
              <label htmlFor="company-credit-limit" className="block text-xs font-medium text-slate-600 mb-1">
                Credit Limit ({storeCurrency})
              </label>
              <input
                id="company-credit-limit"
                name="creditLimit"
                type="number"
                min={0}
                value={companyForm.creditLimit}
                onChange={(e) => setCompanyForm({ ...companyForm, creditLimit: Number(e.target.value) })}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div className="w-32">
              <label htmlFor="company-net-terms" className="block text-xs font-medium text-slate-600 mb-1">
                Net Terms (Days)
              </label>
              <input
                id="company-net-terms"
                name="netTermsDays"
                type="number"
                min={0}
                value={companyForm.netTermsDays}
                onChange={(e) => setCompanyForm({ ...companyForm, netTermsDays: Number(e.target.value) })}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <button
              type="submit"
              disabled={!b2bEnabled}
              className="px-4 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Company
            </button>
          </form>

          <div className="space-y-4">
            {companies.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-400">
                No B2B companies created yet. Add your first wholesale account above.
              </div>
            ) : (
              companies.map((c) => {
                const isExpanded = expandedCompanyId === c.id;
                const isEditing = editingCompanyId === c.id;
                const isPaying = paymentCompanyId === c.id;
                const mForm = getMemberForm(c.id);
                return (
                  <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap justify-between items-start gap-3">
                      <div>
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">Tax ID: {c.businessIdentifier || 'N/A'}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Company status for ${c.name}`}
                          name={`company-status-${c.id}`}
                          value={c.status}
                          onChange={(e) => handleUpdateCompanyStatus(c.id, e.target.value)}
                          disabled={!b2bEnabled}
                          className="text-xs border border-slate-300 rounded px-2 py-1 bg-white disabled:bg-slate-100"
                        >
                          <option value="APPROVED">APPROVED</option>
                          <option value="PENDING">PENDING</option>
                          <option value="SUSPENDED">SUSPENDED</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingCompanyId(null);
                            } else {
                              setEditingCompanyId(c.id);
                              setEditCompanyForm({
                                name: c.name || '',
                                businessIdentifier: c.businessIdentifier || '',
                                creditLimit: Number(c.creditLimit || 0),
                                netTermsDays: Number(c.netTermsDays || 0),
                              });
                            }
                          }}
                          disabled={!b2bEnabled}
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded inline-flex items-center gap-1 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        {c.creditUsed > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isPaying) {
                                setPaymentCompanyId(null);
                              } else {
                                setPaymentCompanyId(c.id);
                                setPaymentForm({ amount: Number(c.creditUsed), reference: '' });
                              }
                            }}
                            disabled={!b2bEnabled}
                            className="px-2.5 py-1 text-xs border border-emerald-300 bg-emerald-50 text-emerald-800 rounded inline-flex items-center gap-1 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            <Wallet className="w-3 h-3" />
                            Record Payment
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedCompanyId(isExpanded ? null : c.id)}
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded inline-flex items-center gap-1 hover:bg-slate-50"
                        >
                          <Users className="w-3.5 h-3.5" />
                          Members ({c.members?.length || 0})
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: 'company', id: c.id, name: c.name })}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                          title="Delete company"
                          aria-label={`Delete company ${c.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                      <span>
                        Credit Used: {formatMoney(c.creditUsed, storeCurrency)} /{' '}
                        {formatMoney(c.creditLimit, storeCurrency)}
                      </span>
                      <span>Net {c.netTermsDays}d</span>
                      <span>POs: {c._count?.purchaseOrders || 0}</span>
                      <span>Quotes: {c._count?.quotes || 0}</span>
                    </div>

                    {isEditing && (
                      <form
                        onSubmit={(e) => handleSaveCompanyEdit(e, c.id)}
                        className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 items-end bg-slate-50 p-3 rounded-lg"
                      >
                        <div className="flex-1 min-w-[160px]">
                          <label htmlFor={`edit-name-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Company Name
                          </label>
                          <input
                            id={`edit-name-${c.id}`}
                            name="editName"
                            type="text"
                            value={editCompanyForm.name}
                            onChange={(e) => setEditCompanyForm({ ...editCompanyForm, name: e.target.value })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                            required
                          />
                        </div>
                        <div className="w-36">
                          <label htmlFor={`edit-tax-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Tax ID
                          </label>
                          <input
                            id={`edit-tax-${c.id}`}
                            name="editTaxId"
                            type="text"
                            value={editCompanyForm.businessIdentifier}
                            onChange={(e) =>
                              setEditCompanyForm({ ...editCompanyForm, businessIdentifier: e.target.value })
                            }
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                          />
                        </div>
                        <div className="w-32">
                          <label htmlFor={`edit-limit-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Credit Limit ({storeCurrency})
                          </label>
                          <input
                            id={`edit-limit-${c.id}`}
                            name="editCreditLimit"
                            type="number"
                            min={0}
                            value={editCompanyForm.creditLimit}
                            onChange={(e) =>
                              setEditCompanyForm({ ...editCompanyForm, creditLimit: Number(e.target.value) })
                            }
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                          />
                        </div>
                        <div className="w-28">
                          <label htmlFor={`edit-terms-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Net Days
                          </label>
                          <input
                            id={`edit-terms-${c.id}`}
                            name="editNetTerms"
                            type="number"
                            min={0}
                            value={editCompanyForm.netTermsDays}
                            onChange={(e) =>
                              setEditCompanyForm({ ...editCompanyForm, netTermsDays: Number(e.target.value) })
                            }
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                          />
                        </div>
                        <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-medium">
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCompanyId(null)}
                          className="px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        >
                          Cancel
                        </button>
                      </form>
                    )}

                    {isPaying && (
                      <form
                        onSubmit={(e) => handleRecordCreditPayment(e, c.id)}
                        className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 items-end bg-emerald-50/50 p-3 rounded-lg"
                      >
                        <div className="w-36">
                          <label htmlFor={`pay-amount-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Payment Amount ({storeCurrency})
                          </label>
                          <input
                            id={`pay-amount-${c.id}`}
                            name="paymentAmount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={paymentForm.amount}
                            onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                            required
                          />
                        </div>
                        <div className="flex-1 min-w-[160px]">
                          <label htmlFor={`pay-ref-${c.id}`} className="block text-[11px] text-slate-600 mb-1">
                            Reference / Invoice #
                          </label>
                          <input
                            id={`pay-ref-${c.id}`}
                            name="paymentReference"
                            type="text"
                            placeholder="WIRE-1042"
                            value={paymentForm.reference}
                            onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
                            className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                          />
                        </div>
                        <button type="submit" className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs font-medium">
                          Apply Payment
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentCompanyId(null)}
                          className="px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        >
                          Cancel
                        </button>
                      </form>
                    )}

                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <form onSubmit={(e) => handleAddMember(e, c.id)} className="flex flex-wrap gap-2 items-end">
                          <div className="flex-1 min-w-[140px]">
                            <label htmlFor={`member-name-${c.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Member Name
                            </label>
                            <input
                              id={`member-name-${c.id}`}
                              name={`memberName-${c.id}`}
                              type="text"
                              placeholder="Member Name"
                              value={mForm.name}
                              onChange={(e) => setMemberFormFor(c.id, { name: e.target.value })}
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                              required
                            />
                          </div>
                          <div className="flex-1 min-w-[180px]">
                            <label htmlFor={`member-email-${c.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Email
                            </label>
                            <input
                              id={`member-email-${c.id}`}
                              name={`memberEmail-${c.id}`}
                              type="email"
                              placeholder="buyer@company.com"
                              value={mForm.email}
                              onChange={(e) => setMemberFormFor(c.id, { email: e.target.value })}
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor={`member-role-${c.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Role
                            </label>
                            <select
                              id={`member-role-${c.id}`}
                              name={`memberRole-${c.id}`}
                              value={mForm.role}
                              onChange={(e) => setMemberFormFor(c.id, { role: e.target.value as any })}
                              disabled={!b2bEnabled}
                              className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                            >
                              {COMPANY_ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </div>
                          <button
                            type="submit"
                            disabled={!b2bEnabled}
                            className="px-3 py-1.5 bg-indigo-600 disabled:opacity-50 text-white rounded text-xs font-medium"
                          >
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
                                    aria-label={`Role for ${m.name}`}
                                    name={`member-role-select-${m.id}`}
                                    value={m.role}
                                    onChange={(e) => handleUpdateMemberRole(c.id, m.id, e.target.value)}
                                    disabled={!b2bEnabled}
                                    className="border border-slate-300 rounded px-2 py-0.5 text-xs bg-white"
                                  >
                                    {COMPANY_ROLES.map((r) => (
                                      <option key={r} value={r}>
                                        {r}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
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
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRICE LISTS & PRICING CALCULATOR */}
      {tab === 'pricing' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePriceList} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="pricelist-name" className="block text-xs font-medium text-slate-600 mb-1">
                Price List Name
              </label>
              <input
                id="pricelist-name"
                name="priceListName"
                type="text"
                value={priceListForm.name}
                onChange={(e) => setPriceListForm({ ...priceListForm, name: e.target.value })}
                placeholder="Tier 1 Wholesale"
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
                required
              />
            </div>
            <div className="w-28">
              <label htmlFor="pricelist-currency" className="block text-xs font-medium text-slate-600 mb-1">
                Currency
              </label>
              <select
                id="pricelist-currency"
                name="priceListCurrency"
                value={priceListForm.currency}
                onChange={(e) => setPriceListForm({ ...priceListForm, currency: e.target.value })}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-48">
              <label htmlFor="pricelist-company" className="block text-xs font-medium text-slate-600 mb-1">
                Assign Company (Optional)
              </label>
              <select
                id="pricelist-company"
                name="priceListCompany"
                value={priceListForm.companyId}
                onChange={(e) => setPriceListForm({ ...priceListForm, companyId: e.target.value })}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
              >
                <option value="">All / Global</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={!b2bEnabled}
              className="px-4 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
            >
              <Tag className="w-4 h-4" />
              Create Price List
            </button>
          </form>

          <div className="space-y-4">
            {priceLists.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-400">
                No contract price lists yet. Create one above to configure wholesale unit prices, MOQs, and quantity breaks.
              </div>
            ) : (
              priceLists.map((pl) => {
                const isExpanded = expandedPriceListId === pl.id;
                const itemForm = getPriceItemForm(pl.id);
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
                          aria-label={`Status for price list ${pl.name}`}
                          name={`pricelist-status-${pl.id}`}
                          value={pl.status}
                          onChange={(e) => handleUpdatePriceListStatus(pl.id, e.target.value)}
                          disabled={!b2bEnabled}
                          className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="DRAFT">DRAFT</option>
                          <option value="EXPIRED">EXPIRED</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setExpandedPriceListId(isExpanded ? null : pl.id)}
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded inline-flex items-center gap-1 hover:bg-slate-50"
                        >
                          SKU Rules
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: 'priceList', id: pl.id, name: pl.name })}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                          title="Delete price list"
                          aria-label={`Delete price list ${pl.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <form onSubmit={(e) => handleAddPriceListItem(e, pl.id)} className="flex flex-wrap gap-2 items-end">
                          <div className="flex-1 min-w-[180px]">
                            <label htmlFor={`pl-prod-${pl.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Product
                            </label>
                            {renderProductSelect(
                              `pl-prod-${pl.id}`,
                              itemForm.productId,
                              (val) => setPriceItemFormFor(pl.id, { productId: val }),
                              !b2bEnabled,
                            )}
                          </div>
                          <div className="w-28">
                            <label htmlFor={`pl-vsku-${pl.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Variant SKU
                            </label>
                            <input
                              id={`pl-vsku-${pl.id}`}
                              name={`variantSku-${pl.id}`}
                              type="text"
                              placeholder="Optional"
                              value={itemForm.variantSku}
                              onChange={(e) => setPriceItemFormFor(pl.id, { variantSku: e.target.value })}
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                            />
                          </div>
                          <div className="w-24">
                            <label htmlFor={`pl-price-${pl.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Unit Price ({pl.currency})
                            </label>
                            <input
                              id={`pl-price-${pl.id}`}
                              name={`unitPrice-${pl.id}`}
                              type="number"
                              step="0.01"
                              min={0}
                              value={itemForm.unitPrice}
                              onChange={(e) => setPriceItemFormFor(pl.id, { unitPrice: Number(e.target.value) })}
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                              required
                            />
                          </div>
                          <div className="w-20">
                            <label htmlFor={`pl-moq-${pl.id}`} className="block text-[11px] text-slate-500 mb-1">
                              MOQ
                            </label>
                            <input
                              id={`pl-moq-${pl.id}`}
                              name={`moq-${pl.id}`}
                              type="number"
                              min={1}
                              value={itemForm.minimumQuantity}
                              onChange={(e) =>
                                setPriceItemFormFor(pl.id, { minimumQuantity: Number(e.target.value) })
                              }
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                            />
                          </div>
                          <div className="w-44">
                            <label htmlFor={`pl-breaks-${pl.id}`} className="block text-[11px] text-slate-500 mb-1">
                              Breaks (qty:price, ...)
                            </label>
                            <input
                              id={`pl-breaks-${pl.id}`}
                              name={`breaks-${pl.id}`}
                              type="text"
                              placeholder="10:90, 50:75"
                              value={itemForm.breaksText}
                              onChange={(e) => setPriceItemFormFor(pl.id, { breaksText: e.target.value })}
                              disabled={!b2bEnabled}
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={!b2bEnabled}
                            className="px-3 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-xs font-medium"
                          >
                            Add Rule
                          </button>
                        </form>

                        <div className="divide-y divide-slate-100">
                          {(pl.items || []).length === 0 ? (
                            <p className="text-xs text-slate-400">No SKU rules yet.</p>
                          ) : (
                            pl.items.map((item: any) => {
                              const isEditingItem = editingPriceItem?.itemId === item.id;
                              const breakBadges = formatBreaksBadges(item.quantityBreaksJson, pl.currency);
                              return (
                                <div key={item.id} className="py-2 space-y-2 text-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-medium text-slate-900">{getProductName(item.productId)}</span>
                                      {item.variantSku && (
                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                                          Variant: {item.variantSku}
                                        </span>
                                      )}
                                      <span className="text-slate-600">
                                        Unit: <strong>{formatMoney(item.unitPrice, pl.currency)}</strong> • MOQ:{' '}
                                        <strong>{item.minimumQuantity}</strong>
                                      </span>
                                      {breakBadges.map((badge, idx) => (
                                        <span
                                          key={idx}
                                          className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px]"
                                        >
                                          {badge}
                                        </span>
                                      ))}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditingPriceItem(
                                            isEditingItem
                                              ? null
                                              : {
                                                  priceListId: pl.id,
                                                  itemId: item.id,
                                                  variantSku: item.variantSku || '',
                                                  unitPrice: Number(item.unitPrice),
                                                  minimumQuantity: Number(item.minimumQuantity || 1),
                                                  breaksText: parseBreaksToText(item.quantityBreaksJson),
                                                },
                                          )
                                        }
                                        className="text-indigo-600 hover:underline"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeletePriceListItem(pl.id, item.id)}
                                        className="text-rose-600 hover:underline"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </div>

                                  {isEditingItem && editingPriceItem && (
                                    <form
                                      onSubmit={handleSavePriceItemEdit}
                                      className="flex flex-wrap gap-2 items-end bg-slate-50 p-2.5 rounded-lg"
                                    >
                                      <div className="w-28">
                                        <label htmlFor={`edit-vsku-${item.id}`} className="block text-[11px] text-slate-500 mb-1">
                                          Variant SKU
                                        </label>
                                        <input
                                          id={`edit-vsku-${item.id}`}
                                          name="editVariantSku"
                                          type="text"
                                          value={editingPriceItem.variantSku}
                                          onChange={(e) =>
                                            setEditingPriceItem({ ...editingPriceItem, variantSku: e.target.value })
                                          }
                                          className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                                        />
                                      </div>
                                      <div className="w-24">
                                        <label htmlFor={`edit-price-${item.id}`} className="block text-[11px] text-slate-500 mb-1">
                                          Unit Price
                                        </label>
                                        <input
                                          id={`edit-price-${item.id}`}
                                          name="editUnitPrice"
                                          type="number"
                                          step="0.01"
                                          min={0}
                                          value={editingPriceItem.unitPrice}
                                          onChange={(e) =>
                                            setEditingPriceItem({
                                              ...editingPriceItem,
                                              unitPrice: Number(e.target.value),
                                            })
                                          }
                                          className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                                        />
                                      </div>
                                      <div className="w-20">
                                        <label htmlFor={`edit-moq-${item.id}`} className="block text-[11px] text-slate-500 mb-1">
                                          MOQ
                                        </label>
                                        <input
                                          id={`edit-moq-${item.id}`}
                                          name="editMoq"
                                          type="number"
                                          min={1}
                                          value={editingPriceItem.minimumQuantity}
                                          onChange={(e) =>
                                            setEditingPriceItem({
                                              ...editingPriceItem,
                                              minimumQuantity: Number(e.target.value),
                                            })
                                          }
                                          className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-[160px]">
                                        <label htmlFor={`edit-breaks-${item.id}`} className="block text-[11px] text-slate-500 mb-1">
                                          Breaks (qty:price)
                                        </label>
                                        <input
                                          id={`edit-breaks-${item.id}`}
                                          name="editBreaks"
                                          type="text"
                                          value={editingPriceItem.breaksText}
                                          onChange={(e) =>
                                            setEditingPriceItem({ ...editingPriceItem, breaksText: e.target.value })
                                          }
                                          className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                                        />
                                      </div>
                                      <button type="submit" className="px-2.5 py-1 bg-indigo-600 text-white rounded text-xs">
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingPriceItem(null)}
                                        className="px-2.5 py-1 border border-slate-300 rounded text-xs bg-white"
                                      >
                                        Cancel
                                      </button>
                                    </form>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Pricing Calculator */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Contract Pricing &amp; Quantity Break Calculator
            </h2>
            <form onSubmit={handleCalculatePricing} className="flex flex-wrap gap-3 items-end">
              <div className="w-48">
                <label htmlFor="calc-company" className="block text-xs text-slate-600 mb-1">
                  Company (Optional)
                </label>
                <select
                  id="calc-company"
                  name="calcCompany"
                  value={calcCompanyId}
                  onChange={(e) => setCalcCompanyId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Any / Global</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="calc-product" className="block text-xs text-slate-600 mb-1">
                  Product
                </label>
                {renderProductSelect('calc-product', calcProductId, setCalcProductId)}
              </div>
              <div className="w-32">
                <label htmlFor="calc-vsku" className="block text-xs text-slate-600 mb-1">
                  Variant SKU
                </label>
                <input
                  id="calc-vsku"
                  name="calcVariantSku"
                  type="text"
                  placeholder="Optional"
                  value={calcVariantSku}
                  onChange={(e) => setCalcVariantSku(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="w-24">
                <label htmlFor="calc-qty" className="block text-xs text-slate-600 mb-1">
                  Quantity
                </label>
                <input
                  id="calc-qty"
                  name="calcQty"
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
                {(calcResult.items || []).map((it: any) => {
                  const curr = it.appliedCurrency || calcResult.currency || storeCurrency;
                  return (
                    <div key={it.productId} className="flex flex-wrap gap-4 items-center">
                      <span className="font-semibold">{it.name}</span>
                      <span>Unit Price: {formatMoney(it.unitPrice, curr)}</span>
                      <span className={it.meetsMinimumQuantity ? 'text-emerald-700' : 'text-rose-700 font-semibold'}>
                        MOQ: {it.minimumQuantity} ({it.meetsMinimumQuantity ? 'Met' : 'Below MOQ'})
                      </span>
                      <span>List: {it.appliedPriceList || 'Standard'}</span>
                      <span className="font-semibold">Line Total: {formatMoney(it.lineTotal, curr)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: QUOTES */}
      {tab === 'quotes' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateQuote} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div className="w-56">
                <label htmlFor="quote-company" className="block text-xs font-medium text-slate-600 mb-1">
                  Company (Approved)
                </label>
                <select
                  id="quote-company"
                  name="quoteCompany"
                  value={quoteCompanyId}
                  onChange={(e) => setQuoteCompanyId(e.target.value)}
                  disabled={!b2bEnabled}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
                  required
                >
                  <option value="">Select approved company...</option>
                  {approvedCompanies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="quote-notes" className="block text-xs font-medium text-slate-600 mb-1">
                  RFQ / Negotiation Notes
                </label>
                <input
                  id="quote-notes"
                  name="quoteNotes"
                  type="text"
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="RFQ notes, delivery window..."
                  disabled={!b2bEnabled}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">Quote Line Items</div>
              {quoteLines.map((line, idx) => (
                <div key={idx} className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <label htmlFor={`quote-prod-${idx}`} className="block text-[11px] text-slate-500 mb-1">
                      Product
                    </label>
                    {renderProductSelect(
                      `quote-prod-${idx}`,
                      line.productId,
                      (val) =>
                        setQuoteLines((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, productId: val } : item)),
                        ),
                      !b2bEnabled,
                    )}
                  </div>
                  <div className="w-24">
                    <label htmlFor={`quote-qty-${idx}`} className="block text-[11px] text-slate-500 mb-1">
                      Quantity
                    </label>
                    <input
                      id={`quote-qty-${idx}`}
                      name={`quoteQty-${idx}`}
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(e) =>
                        setQuoteLines((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, quantity: Number(e.target.value) } : item)),
                        )
                      }
                      disabled={!b2bEnabled}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="w-36">
                    <label htmlFor={`quote-unit-${idx}`} className="block text-[11px] text-slate-500 mb-1">
                      Custom Unit Price
                    </label>
                    <input
                      id={`quote-unit-${idx}`}
                      name={`quoteUnitPrice-${idx}`}
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="Auto contract"
                      value={line.unitPrice ?? ''}
                      onChange={(e) =>
                        setQuoteLines((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, unitPrice: e.target.value } : item)),
                        )
                      }
                      disabled={!b2bEnabled}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  {quoteLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuoteLines((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                      aria-label="Remove line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setQuoteLines((prev) => [...prev, { productId: '', quantity: 10, unitPrice: '' }])}
                  disabled={!b2bEnabled}
                  className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add another line
                </button>
                <button
                  type="submit"
                  disabled={!b2bEnabled}
                  className="px-4 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  Create Quote
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900">B2B Quotes</h2>
            {quotes.length === 0 ? (
              <p className="text-sm text-slate-400">No quotes created yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {quotes.map((q) => {
                  const qItems = parseJsonArray(q.itemsJson);
                  return (
                    <div key={q.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div className="space-y-1">
                        <div className="font-semibold">
                          {q.quoteNumber} — {q.company?.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          Total: {formatMoney(q.totalAmount, storeCurrency)} • Status: <strong>{q.status}</strong>
                          {q.validUntil ? ` • Valid until ${new Date(q.validUntil).toLocaleDateString()}` : ''}
                          {q.notes ? ` • ${q.notes}` : ''}
                        </div>
                        {qItems.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {qItems.map((it: any, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                              >
                                {it.name || getProductName(it.productId)} × {it.quantity} @{' '}
                                {formatMoney(it.unitPrice, it.appliedCurrency || storeCurrency)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {q.status === 'CONVERTED' ? (
                          <Link
                            href="/orders"
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                          >
                            View in Orders
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <>
                            <select
                              aria-label={`Status for quote ${q.quoteNumber}`}
                              name={`quote-status-${q.id}`}
                              value={q.status}
                              onChange={(e) => handleUpdateQuoteStatus(q.id, e.target.value)}
                              disabled={!b2bEnabled}
                              className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                            >
                              <option value="REQUESTED">REQUESTED</option>
                              <option value="QUOTED">QUOTED</option>
                              <option value="ACCEPTED">ACCEPTED</option>
                              <option value="EXPIRED">EXPIRED</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleConvertQuote(q.id)}
                              disabled={!b2bEnabled || q.status !== 'ACCEPTED'}
                              title={
                                q.status === 'ACCEPTED'
                                  ? 'Convert accepted quote to order'
                                  : 'Set quote status to ACCEPTED before converting'
                              }
                              className="px-3 py-1.5 bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1"
                            >
                              <ArrowRightCircle className="w-3.5 h-3.5" />
                              Convert to Order
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PURCHASE ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePO} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div className="w-56">
                <label htmlFor="po-company" className="block text-xs font-medium text-slate-600 mb-1">
                  Company (Approved)
                </label>
                <select
                  id="po-company"
                  name="poCompany"
                  value={poCompanyId}
                  onChange={(e) => setPoCompanyId(e.target.value)}
                  disabled={!b2bEnabled}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
                  required
                >
                  <option value="">Select approved company...</option>
                  {approvedCompanies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-40">
                <label htmlFor="po-number" className="block text-xs font-medium text-slate-600 mb-1">
                  PO Number
                </label>
                <input
                  id="po-number"
                  name="poNumber"
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  placeholder="Auto-generated"
                  disabled={!b2bEnabled}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100"
                />
              </div>
              <div className="w-36">
                <label htmlFor="po-terms" className="block text-xs font-medium text-slate-600 mb-1">
                  Terms
                </label>
                <select
                  id="po-terms"
                  name="poPaymentTerms"
                  value={poPaymentTerms}
                  onChange={(e) => setPoPaymentTerms(e.target.value as any)}
                  disabled={!b2bEnabled}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
                >
                  {PAYMENT_TERMS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">PO Line Items</div>
              {poLines.map((line, idx) => (
                <div key={idx} className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <label htmlFor={`po-prod-${idx}`} className="block text-[11px] text-slate-500 mb-1">
                      Product
                    </label>
                    {renderProductSelect(
                      `po-prod-${idx}`,
                      line.productId,
                      (val) =>
                        setPoLines((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, productId: val } : item)),
                        ),
                      !b2bEnabled,
                    )}
                  </div>
                  <div className="w-24">
                    <label htmlFor={`po-qty-${idx}`} className="block text-[11px] text-slate-500 mb-1">
                      Qty
                    </label>
                    <input
                      id={`po-qty-${idx}`}
                      name={`poQty-${idx}`}
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(e) =>
                        setPoLines((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, quantity: Number(e.target.value) } : item)),
                        )
                      }
                      disabled={!b2bEnabled}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  {poLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPoLines((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                      aria-label="Remove PO line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPoLines((prev) => [...prev, { productId: '', quantity: 10 }])}
                  disabled={!b2bEnabled}
                  className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add another line
                </button>
                <button
                  type="submit"
                  disabled={!b2bEnabled}
                  className="px-4 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Submit PO
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-indigo-600" />
              Purchase Orders &amp; Approvals
            </h2>
            {purchaseOrders.length === 0 ? (
              <p className="text-sm text-slate-400">No purchase orders submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => {
                  const poItems = parseJsonArray(po.itemsJson);
                  return (
                    <div key={po.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div className="space-y-1">
                        <div className="font-semibold">
                          {po.poNumber} — {po.company?.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          Total: {formatMoney(po.totalAmount, storeCurrency)} • Terms: {po.paymentTerms} • Status:{' '}
                          <strong>{po.approvalStatus}</strong>
                        </div>
                        {poItems.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {poItems.map((it: any, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                              >
                                {it.name || getProductName(it.productId)} × {it.quantity} @{' '}
                                {formatMoney(it.unitPrice, it.appliedCurrency || storeCurrency)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {po.approvalStatus === 'PENDING_APPROVAL' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApprovePO(po.id)}
                            disabled={!b2bEnabled}
                            className="px-3 py-1.5 bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs font-medium"
                          >
                            Approve &amp; Create Order
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectPO(po.id)}
                            disabled={!b2bEnabled}
                            className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 disabled:opacity-50 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : po.approvalStatus === 'APPROVED' ? (
                        <Link
                          href="/orders"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                        >
                          View in Orders
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: BULK CSV ORDER */}
      {tab === 'bulk' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-600" />
                Bulk Order CSV Importer
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Upload a CSV file or paste SKU and quantity pairs (one per line, e.g.{' '}
                <code className="bg-slate-100 px-1 rounded">SKU-001,25</code>) to validate catalog SKUs and apply company contract pricing.
              </p>
            </div>
            <div>
              <label
                htmlFor="bulk-csv-file"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload .csv
              </label>
              <input
                id="bulk-csv-file"
                name="bulkCsvFile"
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileUpload}
                disabled={!b2bEnabled}
                className="hidden"
              />
            </div>
          </div>

          <form onSubmit={handleParseCsv} className="space-y-3">
            <div className="w-64">
              <label htmlFor="bulk-preview-company" className="block text-xs text-slate-600 mb-1">
                Company (for contract price preview)
              </label>
              <select
                id="bulk-preview-company"
                name="bulkPreviewCompany"
                value={bulkCompanyId}
                onChange={(e) => handleBulkCompanyChange(e.target.value)}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">Select company...</option>
                {approvedCompanies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bulk-csv-text" className="block text-xs text-slate-600 mb-1">
                CSV Lines (sku,quantity)
              </label>
              <textarea
                id="bulk-csv-text"
                name="bulkCsvText"
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={'sku,quantity\nTSHIRT-BLK-L,50\nMUG-WHT,100'}
                disabled={!b2bEnabled}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm font-mono disabled:bg-slate-100"
              />
            </div>
            <button
              type="submit"
              disabled={!b2bEnabled}
              className="px-4 py-2 bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              Parse &amp; Validate SKUs
            </button>
          </form>

          {bulkResult && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              {bulkResult.errors?.length > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 space-y-1">
                  <div className="font-semibold">Unresolved Lines ({bulkResult.errors.length}) — these will be skipped</div>
                  {bulkResult.errors.map((err, idx) => (
                    <div key={idx}>
                      Line {err.line}: {err.sku} — {err.message}
                    </div>
                  ))}
                </div>
              )}

              {bulkResult.resolvedItems?.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Resolved Items ({bulkResult.resolvedItems.length})
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg px-3">
                    {bulkResult.resolvedItems.map((it, idx) => {
                      const curr = it.appliedCurrency || storeCurrency;
                      return (
                        <div key={idx} className="py-2 flex flex-wrap justify-between gap-2 text-xs">
                          <span>
                            <strong>{it.name}</strong> ({it.sku})
                            {it.appliedPriceList && (
                              <span className="ml-2 text-indigo-600">[{it.appliedPriceList}]</span>
                            )}
                            {it.meetsMinimumQuantity === false && (
                              <span className="ml-2 text-rose-600 font-semibold">
                                (Below MOQ {it.minimumQuantity})
                              </span>
                            )}
                          </span>
                          <span>
                            Qty: {it.quantity} × {formatMoney(it.unitPrice, curr)} ={' '}
                            <strong>{formatMoney(it.lineTotal ?? it.unitPrice * it.quantity, curr)}</strong>
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-3 items-end">
                    <div className="w-40">
                      <label htmlFor="bulk-terms" className="block text-xs text-slate-600 mb-1">
                        Payment Terms
                      </label>
                      <select
                        id="bulk-terms"
                        name="bulkPaymentTerms"
                        value={bulkTerms}
                        onChange={(e) => setBulkTerms(e.target.value as any)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                      >
                        {PAYMENT_TERMS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreatePOFromBulk}
                      disabled={!b2bEnabled || !bulkCompanyId}
                      className="px-4 py-2 bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
                    >
                      {bulkResult.errors?.length > 0
                        ? 'Create PO from Valid Lines Only'
                        : 'Create Purchase Order from CSV'}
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
