'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import { Building2, Users, Tag, FileCheck, CheckCircle2, Plus } from 'lucide-react';

export function B2BStudio() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [priceLists, setPriceLists] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [tab, setTab] = useState<'companies' | 'pricing' | 'orders'>('companies');
  const [companyForm, setCompanyForm] = useState({ name: '', businessIdentifier: '', creditLimit: 10000, netTermsDays: 30 });
  const [priceListForm, setPriceListForm] = useState({ name: '', currency: 'USD' });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [c, p, po] = await Promise.all([
        v1Api.listCompanies(),
        v1Api.listPriceLists(),
        v1Api.listPurchaseOrders(),
      ]);
      setCompanies(c.data?.companies || []);
      setPriceLists(p.data?.priceLists || []);
      setPurchaseOrders(po.data?.purchaseOrders || []);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyForm.name) return;
    await v1Api.createCompany(companyForm);
    setCompanyForm({ name: '', businessIdentifier: '', creditLimit: 10000, netTermsDays: 30 });
    setStatusMsg('Company account created.');
    loadData();
  };

  const handleCreatePriceList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceListForm.name) return;
    await v1Api.createPriceList(priceListForm);
    setPriceListForm({ name: '', currency: 'USD' });
    setStatusMsg('Price list created.');
    loadData();
  };

  const handleApprovePO = async (id: string) => {
    await v1Api.approvePurchaseOrder(id);
    setStatusMsg('Purchase order approved and converted to order.');
    loadData();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-600" />
            B2B & Wholesale Commerce
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage company accounts, buyer/approver roles, contract price lists, quantity breaks, and purchase order approvals.
          </p>
        </div>
        <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
          {(['companies', 'pricing', 'orders'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md capitalize ${
                tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t === 'companies' ? `Companies (${companies.length})` : t === 'pricing' ? `Price Lists (${priceLists.length})` : `Purchase Orders (${purchaseOrders.length})`}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {statusMsg}
        </div>
      )}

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companies.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">Tax ID: {c.businessIdentifier || 'N/A'}</div>
                  </div>
                  <span className="px-2 py-0.5 text-xs rounded bg-emerald-100 text-emerald-800 font-medium">{c.status}</span>
                </div>
                <div className="text-xs text-slate-600 flex gap-4 pt-1">
                  <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {c.members?.length || 0} buyers</span>
                  <span>Credit: {c.creditUsed} / {c.creditLimit}</span>
                  <span>Net {c.netTermsDays}d</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'pricing' && (
        <div className="space-y-4">
          <form onSubmit={handleCreatePriceList} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">Price List Name</label>
              <input
                type="text"
                value={priceListForm.name}
                onChange={(e) => setPriceListForm({ ...priceListForm, name: e.target.value })}
                placeholder="Tier 1 Wholesale"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium inline-flex items-center gap-1.5">
              <Tag className="w-4 h-4" />
              Create Price List
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {priceLists.map((pl) => (
              <div key={pl.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="font-semibold text-slate-900">{pl.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Currency: {pl.currency} • {pl.items?.length || 0} SKU rules • Status: {pl.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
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
                <div key={po.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold">{po.poNumber} — {po.company?.name}</div>
                    <div className="text-xs text-slate-500">
                      Total: {po.totalAmount} • Terms: {po.paymentTerms} • Status: {po.approvalStatus}
                    </div>
                  </div>
                  {po.approvalStatus === 'PENDING_APPROVAL' && (
                    <button
                      onClick={() => handleApprovePO(po.id)}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium"
                    >
                      Approve & Create Order
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
