'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/axios';
import { Calendar, Download, Plus } from 'lucide-react';

interface Booking {
  id: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  scheduledAt: string;
  durationMin: number;
  status: string;
}

export default function BookingsAndDigitalPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [productId, setProductId] = useState('service-consultation');
  const [serviceBookingsEnabled, setServiceBookingsEnabled] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const loadBookings = async () => {
    try {
      const res = await apiClient.get('/commerce/bookings');
      setBookings(res.data?.bookings || []);
      if (typeof res.data?.serviceBookingsEnabled === 'boolean') {
        setServiceBookingsEnabled(res.data.serviceBookingsEnabled);
      }
    } catch {}
  };

  const handleToggleEnabled = async () => {
    const next = !serviceBookingsEnabled;
    setTogglingStatus(true);
    try {
      await apiClient.put('/commerce/bookings/settings', { enabled: next });
      setServiceBookingsEnabled(next);
    } catch {
    } finally {
      setTogglingStatus(false);
    }
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !scheduledAt) return;
    await apiClient.post('/commerce/bookings', {
      productId,
      customerName,
      customerEmail,
      scheduledAt,
      durationMin: 60,
    });
    setCustomerName('');
    setCustomerEmail('');
    void loadBookings();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Service Bookings &amp; Digital Commerce
          </h1>
          <p className="text-sm text-zinc-500">
            Manage scheduled service appointments and gated digital product downloads
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleEnabled}
          disabled={togglingStatus}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
            serviceBookingsEnabled
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
          }`}
        >
          <span>Storefront Booking Service: {serviceBookingsEnabled ? 'ENABLED' : 'DISABLED'}</span>
        </button>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <input
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          placeholder="Service ID"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Customer name"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          placeholder="Customer email"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-900"
        >
          <Plus className="h-3.5 w-3.5" /> Add Booking
        </button>
      </form>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Calendar className="h-4 w-4 text-indigo-500" />
          Upcoming Service Bookings
        </h2>
        <div className="mt-3 space-y-2">
          {bookings.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-lg border border-zinc-100 p-3 text-xs dark:border-zinc-800">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {b.customerName} ({b.customerEmail})
                </p>
                <p className="text-zinc-500">
                  {new Date(b.scheduledAt).toLocaleString()} • {b.durationMin}m • {b.productId}
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                {b.status}
              </span>
            </div>
          ))}
          {bookings.length === 0 && (
            <p className="text-xs text-zinc-500">No service bookings scheduled yet.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Download className="h-4 w-4 text-emerald-500" />
          Digital Asset Delivery API
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          Digital products automatically issue tokenized download links via <code className="font-mono">POST /api/commerce/digital-assets</code> with configurable download limits and expiry.
        </p>
      </div>
    </div>
  );
}
