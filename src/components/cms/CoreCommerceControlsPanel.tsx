'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import { MapPin, RotateCcw, Settings2, ShoppingCart, Plus } from 'lucide-react';

export function CoreCommerceControlsPanel() {
  const [locations, setLocations] = useState<any[]>([]);
  const [returns, setReturns] = useState<any[]>([]);
  const [abandoned, setAbandoned] = useState<any[]>([]);
  const [checkoutCfg, setCheckoutCfg] = useState<any>(null);
  const [locForm, setLocForm] = useState({ name: '', code: '', address: '' });

  const load = async () => {
    try {
      const [l, r, a, c] = await Promise.all([
        v1Api.listInventoryLocations(),
        v1Api.listOrderReturns(),
        v1Api.listAbandonedCheckouts(),
        v1Api.getCheckoutConfig(),
      ]);
      setLocations(l.data?.locations || []);
      setReturns(r.data?.returns || []);
      setAbandoned(a.data?.abandonedCheckouts || []);
      setCheckoutCfg(c.data?.config || null);
    } catch {}
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locForm.name || !locForm.code) return;
    await v1Api.createInventoryLocation(locForm);
    setLocForm({ name: '', code: '', address: '' });
    load();
  };

  const toggleCheckoutFlag = async (key: string) => {
    if (!checkoutCfg) return;
    const next = { ...checkoutCfg, [key]: !checkoutCfg[key] };
    setCheckoutCfg(next);
    await v1Api.updateCheckoutConfig(next);
  };

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Multi-Location Inventory */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-600" />
          Multi-Location Inventory ({locations.length})
        </h3>
        <form onSubmit={handleAddLocation} className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Warehouse name"
            value={locForm.name}
            onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
            className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            placeholder="Code (e.g. BLR-1)"
            value={locForm.code}
            onChange={(e) => setLocForm({ ...locForm, code: e.target.value })}
            className="w-28 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
          />
          <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {locations.map((loc) => (
            <div key={loc.id} className="p-2.5 bg-slate-50 rounded-lg text-xs flex justify-between">
              <span className="font-medium">{loc.name} ({loc.code})</span>
              <span className="text-slate-500">{loc.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Controls & Abandoned Carts */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-indigo-600" />
          Checkout Controls & Abandoned Checkouts ({abandoned.length})
        </h3>
        {checkoutCfg && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { key: 'allowGuestCheckout', label: 'Guest Checkout' },
              { key: 'enablePreorders', label: 'Preorders & Backorders' },
              { key: 'enableAbandonedCartCapture', label: 'Abandoned Cart Capture' },
              { key: 'serverHooksEnabled', label: 'Server Checkout Hooks' },
              { key: 'is_checkout_redirection', label: 'Checkout Redirection' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => toggleCheckoutFlag(item.key)}
                className={`p-2.5 rounded-lg border text-left font-medium ${
                  checkoutCfg[item.key]
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {item.label}: {checkoutCfg[item.key] ? 'ON' : 'OFF'}
              </button>
            ))}
          </div>
        )}
        <div className="text-xs text-slate-500 flex items-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Returns/Exchanges: {returns.length}</span>
          <span className="inline-flex items-center gap-1"><ShoppingCart className="w-3.5 h-3.5" /> Recoverable Carts: {abandoned.length}</span>
        </div>
      </div>
    </div>
  );
}
