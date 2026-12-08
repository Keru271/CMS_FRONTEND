'use client';
import { SwipeToast } from '@/src/components/ui/SwipeToast';

import React, { useState, useEffect } from 'react';
import { TablePagination } from '@/src/components/ui/TablePagination';
import { TableRefreshButton } from '@/src/components/ui/TableRefreshButton';
import { CMSOrder, OrderStatus, PaymentStatus, OrderNote } from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import { OrderStudioSkeleton } from '@/src/components/ui/Skeleton';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  Truck,
  Printer,
  Ban,
  RotateCcw,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Clock,
  Package,
  User,
  MapPin,
  CreditCard,
  X,
  Plus,
  Send,
  ExternalLink,
  Download,
  Tag,
  RefreshCw,
} from 'lucide-react';

export const OrderStudio: React.FC = () => {
  const [orders, setOrders] = useState<CMSOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    | 'ALL'
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'REFUNDED'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  // Selected Order Drawer / Modal States
  const [selectedOrder, setSelectedOrder] = useState<CMSOrder | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Action Modals
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [trackingCarrier, setTrackingCarrier] = useState('');
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [installedShippingCarriers, setInstalledShippingCarriers] = useState<
    Array<{ id: string; name: string; slug: string; isPrimary?: boolean; status?: string }>
  >([]);
  const [isLoadingCarriers, setIsLoadingCarriers] = useState(false);

  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundAmountInput, setRefundAmountInput] = useState('');
  const [refundReasonInput, setRefundReasonInput] = useState('');

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState('');

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [storeCurrency, setStoreCurrency] = useState<string>('INR');

  // Prevent background body scroll when any modal is active
  useEffect(() => {
    if (isDetailsOpen || isTrackingModalOpen || isRefundModalOpen || isCancelModalOpen || isInvoiceModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isDetailsOpen, isTrackingModalOpen, isRefundModalOpen, isCancelModalOpen, isInvoiceModalOpen]);

  // Pagination
  const [orderPage, setOrderPage] = useState(1);
  const [orderPageSize, setOrderPageSize] = useState(10);

  const getCurrencySymbol = (currency?: string): string => {
    const c = (currency || storeCurrency || 'INR').toUpperCase();
    switch (c) {
      case 'INR':
        return '₹';
      case 'EUR':
        return '€';
      case 'GBP':
        return '£';
      case 'JPY':
        return '¥';
      case 'CAD':
        return 'CA$';
      case 'AUD':
        return 'A$';
      case 'SGD':
        return 'S$';
      case 'AED':
        return 'AED ';
      case 'USD':
      default:
        return '$';
    }
  };

  const formatPrice = (amount: number, currency?: string): string => {
    const curr = (currency || storeCurrency || 'INR').toUpperCase();
    const sym = getCurrencySymbol(curr);
    return `${sym}${Number(amount || 0).toFixed(2)}`;
  };

  const loadInstalledCarriers = async () => {
    setIsLoadingCarriers(true);
    try {
      const [apps, credentials] = await Promise.all([
        cmsService.getInstalledApps().catch(() => []),
        cmsService.getCarrierCredentials().catch(() => []),
      ]);

      const shippingApps = (apps || [])
        .filter((a: any) => a.category === 'SHIPPING' && a.status !== 'DISABLED')
        .map((a: any) => ({
          id: a.id || a.slug,
          name: a.name,
          slug: a.slug,
          isPrimary: !!a.isPrimary,
          status: a.status,
        }));

      const credCarriers = (credentials || [])
        .filter((c: any) => c.isActive !== false)
        .map((c: any) => ({
          id: c.id || c.carrierCode,
          name: c.carrierName,
          slug: (c.appSlug || c.carrierCode || '').toLowerCase(),
          isPrimary: !!c.isPrimary,
          status: c.status || 'ACTIVE',
        }));

      const carrierMap = new Map<
        string,
        { id: string; name: string; slug: string; isPrimary?: boolean; status?: string }
      >();
      [...shippingApps, ...credCarriers].forEach((c) => {
        const key = (c.slug || c.name).toLowerCase();
        if (!carrierMap.has(key)) {
          carrierMap.set(key, c);
        }
      });

      const uniqueCarriers = Array.from(carrierMap.values());
      setInstalledShippingCarriers(uniqueCarriers);
      return uniqueCarriers;
    } catch (err) {
      console.warn('Could not load installed shipping apps:', err);
      return [];
    } finally {
      setIsLoadingCarriers(false);
    }
  };

  useEffect(() => {
    loadOrders();
    loadInstalledCarriers();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const [data, setup] = await Promise.all([
        cmsService.getOrders(),
        cmsService.getStoreSetup().catch(() => null),
      ]);
      setOrders(data);
      if (setup?.currency) {
        setStoreCurrency(setup.currency);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      setIsSaving(true);
      const updated = await cmsService.updateOrderStatus(orderId, newStatus as any);
      showToast(`Order #${updated.orderNumber} status updated to ${newStatus}!`, 'success');
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update order status.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (!trackingCarrier.trim()) {
      showToast('Please select an installed shipping carrier', 'error');
      return;
    }
    if (!trackingNumberInput.trim()) {
      showToast('Please enter a tracking number code', 'error');
      return;
    }
    try {
      setIsSaving(true);
      const updated = await cmsService.updateOrderTracking(
        selectedOrder.id,
        trackingCarrier.trim(),
        trackingNumberInput.trim(),
      );
      showToast(`Tracking number assigned to #${selectedOrder.orderNumber}!`, 'success');
      setIsTrackingModalOpen(false);
      await loadOrders();
      setSelectedOrder(updated);
    } catch (err: any) {
      showToast(err.message || 'Failed to assign tracking.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProcessRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setIsSaving(true);
      const remainingRefundable = Number(
        Math.max(0, selectedOrder.totalAmount - (selectedOrder.refundAmount || 0)).toFixed(2),
      );
      const amount = parseFloat(refundAmountInput) || remainingRefundable;
      if (amount <= 0 || amount > remainingRefundable) {
        showToast(
          `Refund amount must be between 0.01 and ${remainingRefundable}.`,
          'error',
        );
        return;
      }
      const updated = await cmsService.refundOrder(
        selectedOrder.id,
        amount,
        refundReasonInput || 'Customer requested return.',
      );
      const sym = getCurrencySymbol(selectedOrder.currency || storeCurrency);
      showToast(
        `Refund of ${sym}${amount.toFixed(2)} processed for #${selectedOrder.orderNumber}!`,
        'success',
      );
      setIsRefundModalOpen(false);
      await loadOrders();
      setSelectedOrder(updated);
    } catch (err: any) {
      showToast(
        err?.response?.data?.message || err.message || 'Failed to process refund.',
        'error',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setIsSaving(true);
      const updated = await cmsService.cancelOrder(
        selectedOrder.id,
        cancelReasonInput || 'Order cancelled by store merchant.',
      );
      showToast(`Order #${selectedOrder.orderNumber} has been cancelled.`, 'success');
      setIsCancelModalOpen(false);
      await loadOrders();
      setSelectedOrder(updated);
    } catch (err: any) {
      showToast(err.message || 'Failed to cancel order.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !noteInput.trim()) return;
    try {
      setIsSaving(true);
      const updated = await cmsService.addOrderNote(selectedOrder.id, noteInput.trim());
      setNoteInput('');
      showToast('Staff order note added!', 'success');
      await loadOrders();
      setSelectedOrder(updated);
    } catch (err: any) {
      showToast(err.message || 'Failed to add note.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter Orders Logic
  const filteredOrders = orders.filter((o) => {
    const statusMatch =
      activeTab === 'ALL'
        ? true
        : o.orderStatus.toUpperCase() === activeTab ||
        o.fulfillmentStatus?.toUpperCase() === activeTab;

    const query = searchQuery.toLowerCase().trim();
    const searchMatch =
      !query ||
      o.orderNumber.toLowerCase().includes(query) ||
      o.customerName.toLowerCase().includes(query) ||
      o.customerEmail.toLowerCase().includes(query) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(query));

    return statusMatch && searchMatch;
  });

  // Calculate status counts
  const statusCounts = {
    ALL: orders.length,
    PENDING: orders.filter((o) => o.orderStatus.toUpperCase() === 'PENDING').length,
    CONFIRMED: orders.filter((o) => o.orderStatus.toUpperCase() === 'CONFIRMED').length,
    PROCESSING: orders.filter((o) => o.orderStatus.toUpperCase() === 'PROCESSING').length,
    SHIPPED: orders.filter((o) => o.orderStatus.toUpperCase() === 'SHIPPED').length,
    DELIVERED: orders.filter((o) => o.orderStatus.toUpperCase() === 'DELIVERED').length,
    CANCELLED: orders.filter((o) => o.orderStatus.toUpperCase() === 'CANCELLED').length,
    REFUNDED: orders.filter((o) => o.orderStatus.toUpperCase() === 'REFUNDED').length,
  };

  if (isLoading) {
    return <OrderStudioSkeleton />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <SwipeToast
          open={!!toastMessage}
          type={toastMessage.type}
          title={toastMessage.type === 'success' ? 'Success' : 'Error'}
          description={toastMessage.text}
          onClose={() => setToastMessage(null)}
          duration={4000}
        />
      )}

      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-extrabold text-[11px] uppercase tracking-wider border border-indigo-200/80 dark:border-indigo-800/60">
                Fulfillment & Logistics
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200/80 dark:border-emerald-800/60 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {orders.length} Total Orders Registered
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-foreground flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              <span>Orders Management Studio</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Track customer orders, manage payment & fulfillment statuses, assign shipping tracking
              numbers, issue refunds, print invoices, and record staff notes.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">

            <button
              type="button"
              onClick={() => {
                const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/orders/export/excel`;
                window.open(url, '_blank');
                showToast('Downloading Orders Excel export...', 'success');
              }}
              className="px-4 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 dark:bg-accent dark:hover:bg-accent/80 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-border flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Export Orders (Excel)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 8 ORDER STATUS FILTER TABS */}
      <div className="p-4 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            {
              id: 'ALL',
              label: 'All Orders',
              count: statusCounts.ALL,
              color: 'bg-slate-900 text-white',
            },
            {
              id: 'PENDING',
              label: 'Pending',
              count: statusCounts.PENDING,
              color: 'bg-amber-500 text-white',
            },
            {
              id: 'CONFIRMED',
              label: 'Confirmed',
              count: statusCounts.CONFIRMED,
              color: 'bg-blue-600 text-white',
            },
            {
              id: 'PROCESSING',
              label: 'Processing',
              count: statusCounts.PROCESSING,
              color: 'bg-indigo-600 text-white',
            },
            {
              id: 'SHIPPED',
              label: 'Shipped',
              count: statusCounts.SHIPPED,
              color: 'bg-purple-600 text-white',
            },
            {
              id: 'DELIVERED',
              label: 'Delivered',
              count: statusCounts.DELIVERED,
              color: 'bg-emerald-600 text-white',
            },
            {
              id: 'CANCELLED',
              label: 'Cancelled',
              count: statusCounts.CANCELLED,
              color: 'bg-rose-600 text-white',
            },
            {
              id: 'REFUNDED',
              label: 'Refunded',
              count: statusCounts.REFUNDED,
              color: 'bg-slate-600 text-white',
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 shrink-0 ${isActive
                  ? `${tab.color} shadow-md scale-102`
                  : 'bg-slate-100 dark:bg-accent text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
              >
                <span>{tab.label}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 font-black">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* SEARCH BAR */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 dark:border-border pt-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order #, customer, email, tracking..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-card text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <TableRefreshButton onRefresh={loadOrders} isLoading={isLoading} size="sm" />
            <span className="text-xs font-bold text-slate-500 hidden sm:inline">
              Showing {filteredOrders.length} of {orders.length} Orders
            </span>
          </div>
        </div>
      </div>

      {/* ORDERS DATA TABLE */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-border bg-white dark:bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-accent border-b border-slate-200/80 dark:border-border text-slate-500 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Items</th>
                <th className="py-4 px-6">Total Amount</th>
                <th className="py-4 px-6">Payment</th>
                <th className="py-4 px-6">Fulfillment Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-border font-medium text-slate-800 dark:text-slate-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-slate-400 font-bold">
                    No orders found matching status tab "{activeTab}".
                  </td>
                </tr>
              ) : (
                filteredOrders
                  .slice((orderPage - 1) * orderPageSize, orderPage * orderPageSize)
                  .map((o) => {
                    const statusUpper = o.orderStatus.toUpperCase();
                    const payUpper = o.paymentStatus.toUpperCase();

                    return (
                      <tr
                        key={o.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-accent/50 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono font-black text-indigo-600 dark:text-indigo-400">
                          #{o.orderNumber}
                        </td>
                        <td className="py-4 px-6 text-slate-500 text-[11px] font-semibold">
                          {o.createdAt}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-extrabold text-slate-900 dark:text-foreground">
                            {o.customerName}
                          </div>
                          <div className="text-[11px] text-slate-400">{o.customerEmail}</div>
                        </td>
                        <td className="py-4 px-6 font-bold">{o.itemsCount} Items</td>
                        <td className="py-4 px-6 font-black text-sm text-slate-900 dark:text-foreground">
                          {formatPrice(o.totalAmount, o.currency)}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            {o.currency || storeCurrency}
                          </span>
                          {o.couponCode && (
                            <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/60 w-max">
                              <Tag className="w-2.5 h-2.5 shrink-0" />
                              <span>{o.couponCode}</span>
                              {o.discountAmount ? <span>(-{formatPrice(o.discountAmount, o.currency)})</span> : null}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2.5 py-1 rounded-full font-black text-[10px] uppercase ${payUpper === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : payUpper === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                              }`}
                          >
                            {payUpper}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2.5 py-1 rounded-full font-black text-[10px] uppercase flex items-center gap-1 w-max ${statusUpper === 'DELIVERED'
                              ? 'bg-emerald-500 text-white'
                              : statusUpper === 'SHIPPED'
                                ? 'bg-purple-600 text-white'
                                : statusUpper === 'PROCESSING'
                                  ? 'bg-indigo-600 text-white'
                                  : statusUpper === 'CONFIRMED'
                                    ? 'bg-blue-600 text-white'
                                    : statusUpper === 'CANCELLED'
                                      ? 'bg-rose-600 text-white'
                                      : statusUpper === 'REFUNDED'
                                        ? 'bg-slate-700 text-white'
                                        : 'bg-amber-500 text-white'
                              }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            {statusUpper}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(o);
                              setIsDetailsOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-accent hover:bg-indigo-100 text-indigo-700 dark:text-indigo-400 font-extrabold text-[11px] inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Details</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <TablePagination
          currentPage={orderPage}
          totalItems={filteredOrders.length}
          pageSize={orderPageSize}
          onPageChange={(p) => setOrderPage(p)}
          onPageSizeChange={(s) => { setOrderPageSize(s); setOrderPage(1); }}
          itemName="orders"
        />
      </div>

      {/* ORDER DETAILS DRAWER / MODAL */}
      {isDetailsOpen && selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          data-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-in fade-in w-full h-full min-h-screen h-[100dvh]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDetailsOpen(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
            {/* Modal Header per design.md (light mode) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Package className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    Order #{selectedOrder.orderNumber}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px] font-bold uppercase shrink-0">
                    {selectedOrder.orderStatus}
                  </span>
                  <span className="text-xs text-slate-400">
                    • Placed on {selectedOrder.createdAt}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Drawer */}
            <div className="p-4 sm:p-6 space-y-6 overflow-y-auto">
              {/* STATUS CHANGE ACTION BAR */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span>Change Fulfillment Status:</span>
                  <select
                    value={selectedOrder.orderStatus.toUpperCase()}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-black text-indigo-600"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      let carriers = installedShippingCarriers;
                      if (carriers.length === 0) {
                        carriers = await loadInstalledCarriers();
                      }
                      const initialCarrier =
                        selectedOrder.carrier ||
                        carriers.find((c) => c.isPrimary)?.name ||
                        carriers[0]?.name ||
                        '';
                      setTrackingCarrier(initialCarrier);
                      setTrackingNumberInput(selectedOrder.trackingNumber || '');
                      setIsTrackingModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Assign Tracking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsInvoiceModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>

                  {selectedOrder.paymentStatus !== 'REFUNDED' &&
                    selectedOrder.orderStatus.toUpperCase() !== 'REFUNDED' && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = Math.max(
                            0,
                            selectedOrder.totalAmount - (selectedOrder.refundAmount || 0),
                          );
                          setRefundAmountInput(remaining.toFixed(2));
                          setRefundReasonInput('');
                          setIsRefundModalOpen(true);
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Refund</span>
                      </button>
                    )}

                  <button
                    type="button"
                    onClick={() => {
                      setCancelReasonInput('');
                      setIsCancelModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>

              {/* GRID: CUSTOMER INFO + SHIPPING INFO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Details */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <User className="w-4 h-4 text-indigo-600" />
                    <span>Customer Information</span>
                  </h4>
                  <div className="space-y-1.5 text-xs text-slate-700 font-semibold">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Full Name:</span>
                      <span className="font-extrabold text-slate-900">
                        {selectedOrder.customerName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Email Address:</span>
                      <span className="font-mono text-indigo-600">
                        {selectedOrder.customerEmail}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Phone Number:</span>
                      <span>{selectedOrder.customerPhone || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping & Tracking Info */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    <span>Shipping Address & Logistics</span>
                  </h4>
                  <div className="space-y-1.5 text-xs text-slate-700 font-semibold">
                    <div>
                      <span className="font-extrabold text-slate-900 block">
                        {selectedOrder.shippingAddress?.street || '742 Evergreen Terrace'}
                      </span>
                      <span className="text-slate-500 block">
                        {selectedOrder.shippingAddress?.city || 'Springfield'},{' '}
                        {selectedOrder.shippingAddress?.state || 'IL'}{' '}
                        {selectedOrder.shippingAddress?.zip || '62704'}
                      </span>
                      <span className="text-slate-500 block">
                        {selectedOrder.shippingAddress?.country || 'United States'}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">Tracking Number:</span>
                      {selectedOrder.trackingNumber ? (
                        <span className="font-mono font-extrabold text-purple-600 flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" />
                          {selectedOrder.carrier}: {selectedOrder.trackingNumber}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-bold">Unassigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ORDER ITEMS TABLE */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <span>Purchased Order Items</span>
                </h4>

                <div className="divide-y divide-slate-100">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, i) => {
                      const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
                      const quantity = Number(item.quantity ?? 1);
                      const subtotal = Number(item.subtotal ?? unitPrice * quantity);
                      const productName = item.productName || item.name || 'Ordered Item';

                      return (
                        <div key={i} className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden border shrink-0">
                              <img
                                src={
                                  item.image ||
                                  'https://d3np7brhs8m17p.cloudfront.net/assets/unsplash/photo-1505740420928-5e560c06d30e.jpg'
                                }
                                alt={productName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <span className="font-extrabold text-xs text-slate-900 block">
                                {productName}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 block">
                                SKU: {item.sku || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-extrabold text-xs text-slate-900 block">
                              {formatPrice(unitPrice, selectedOrder.currency)} x {quantity}
                            </span>
                            <span className="font-black text-xs text-indigo-600 block">
                              {formatPrice(subtotal, selectedOrder.currency)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-4 text-center text-slate-400 font-semibold text-xs">
                      No item breakdown available.
                    </div>
                  )}
                </div>

                {/* TOTAL BREAKDOWN */}
                <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal:</span>
                    <span className="font-bold">
                      {formatPrice(
                        selectedOrder.subtotalAmount || selectedOrder.totalAmount * 0.9,
                        selectedOrder.currency,
                      )}
                    </span>
                  </div>
                  {((selectedOrder.discountAmount && selectedOrder.discountAmount > 0) || selectedOrder.couponCode) && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-800/40">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Coupon Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}:</span>
                      </span>
                      <span className="font-bold">
                        -{formatPrice(selectedOrder.discountAmount || 0, selectedOrder.currency)}
                      </span>
                    </div>
                  )}
                  {selectedOrder.shippingAmount !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Shipping:</span>
                      <span className="font-bold">
                        {formatPrice(selectedOrder.shippingAmount || 0, selectedOrder.currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tax Fee:</span>
                    <span className="font-bold">
                      {formatPrice(selectedOrder.taxAmount || 0, selectedOrder.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-sm text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Paid by Customer:</span>
                    <span className="text-indigo-600 font-mono">
                      {formatPrice(selectedOrder.totalAmount, selectedOrder.currency)}{' '}
                      {selectedOrder.currency || storeCurrency}
                    </span>
                  </div>

                  {/* Platform Fee Settlement Breakdown */}
                  {selectedOrder.platformFeeAmount !== undefined &&
                    selectedOrder.platformFeeAmount !== null &&
                    selectedOrder.platformFeeAmount > 0 ? (
                    <div className="mt-3 pt-3 border-t border-dashed border-indigo-200 bg-indigo-50/60 -mx-5 px-5 py-3 rounded-b-2xl space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                          <span>⚡ Platform Fee</span>
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-indigo-100 text-indigo-700 uppercase">
                            {selectedOrder.platformFeePercent ?? 0.0}% Tier Rate
                          </span>
                        </div>
                        <span className="font-mono font-bold text-rose-600">
                          - {formatPrice(selectedOrder.platformFeeAmount, selectedOrder.currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-black text-emerald-700 pt-1 border-t border-indigo-100">
                        <span>💵 Net Merchant Payout:</span>
                        <span className="font-mono">
                          {formatPrice(selectedOrder.netMerchantAmount ?? selectedOrder.totalAmount, selectedOrder.currency)}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* INTERNAL STAFF NOTES TIMELINE */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <span>Internal Staff Notes Timeline</span>
                </h4>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add staff comment or log customer request..."
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Add Note</span>
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {selectedOrder.notes && selectedOrder.notes.length > 0 ? (
                    selectedOrder.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3 rounded-xl bg-white border border-slate-200 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                          <span className="text-indigo-600 font-extrabold">{note.author}</span>
                          <span>{note.createdAt}</span>
                        </div>
                        <p className="text-xs text-slate-800 font-medium">{note.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      No internal staff notes recorded yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRACKING NUMBER ASSIGNMENT MODAL */}
      {isTrackingModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden animate-in fade-in">
          <div className="bg-white dark:bg-card border border-slate-200/80 dark:border-border rounded-2xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 sm:p-6 bg-slate-50/80 dark:bg-accent/40 border-b border-slate-200/80 dark:border-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-foreground">
                    Assign Carrier & Tracking
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-muted-foreground">
                    Order #{selectedOrder.orderNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTrackingModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTracking} className="p-5 sm:p-6 space-y-4">
              {isLoadingCarriers ? (
                <div className="py-6 flex flex-col items-center justify-center text-slate-400 text-xs">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2" />
                  <span>Loading installed shipping plugins...</span>
                </div>
              ) : installedShippingCarriers.length === 0 && !selectedOrder.carrier ? (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-xs space-y-2.5">
                  <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>No Shipping Carrier Installed</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
                    You have not installed any shipping carrier plugins yet. Install a shipping provider (e.g. Shiprocket, Delhivery, BlueDart, FedEx, DHL) from the Apps Marketplace to assign carrier tracking.
                  </p>
                  <a
                    href="/apps?category=SHIPPING"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-colors shadow-xs"
                  >
                    <span>Browse Shipping Apps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700 dark:text-foreground">
                      Installed Shipping Carrier <span className="text-rose-500">*</span>
                    </label>
                    <a
                      href="/apps?category=SHIPPING"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <span>Manage Apps</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                  <select
                    value={trackingCarrier}
                    onChange={(e) => setTrackingCarrier(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-bold text-slate-900 dark:text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="" disabled>-- Select Installed Carrier Plugin --</option>
                    {installedShippingCarriers.map((carrier) => (
                      <option key={carrier.id} value={carrier.name}>
                        {carrier.name} {carrier.isPrimary ? '★ Primary Active' : '✓ Installed'}
                      </option>
                    ))}
                    {selectedOrder.carrier &&
                      !installedShippingCarriers.some(
                        (c) => c.name.toLowerCase() === selectedOrder.carrier?.toLowerCase()
                      ) && (
                        <option value={selectedOrder.carrier}>
                          {selectedOrder.carrier} (Previously Assigned)
                        </option>
                      )}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-foreground">
                  Tracking Number / Waybill ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={trackingNumberInput}
                  onChange={(e) => setTrackingNumberInput(e.target.value)}
                  placeholder="e.g. TRK-88912344-SR or AWB-1029384"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80 dark:border-border">
                <button
                  type="button"
                  onClick={() => setIsTrackingModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-accent dark:hover:bg-accent/80 text-slate-700 dark:text-foreground text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || (installedShippingCarriers.length === 0 && !selectedOrder.carrier)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Save & Update Order</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REFUND MODAL */}
      {isRefundModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden animate-in fade-in">
          <div className="bg-white dark:bg-card border border-slate-200/80 dark:border-border rounded-2xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 sm:p-6 bg-slate-50/80 dark:bg-accent/40 border-b border-slate-200/80 dark:border-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-800/60 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-foreground">
                    Process Refund
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-muted-foreground">
                    Order #{selectedOrder.orderNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRefundModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProcessRefund} className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-foreground">
                  Refund Amount ({getCurrencySymbol(selectedOrder?.currency || storeCurrency)}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedOrder?.totalAmount}
                  required
                  value={refundAmountInput}
                  onChange={(e) => setRefundAmountInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-black text-rose-600 dark:text-rose-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-foreground">
                  Refund Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={refundReasonInput}
                  onChange={(e) => setRefundReasonInput(e.target.value)}
                  placeholder="Customer returned item, damaged in transit..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium text-slate-900 dark:text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80 dark:border-border">
                <button
                  type="button"
                  onClick={() => setIsRefundModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-accent dark:hover:bg-accent/80 text-slate-700 dark:text-foreground text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Confirm Refund</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL MODAL */}
      {isCancelModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden animate-in fade-in">
          <div className="bg-white dark:bg-card border border-slate-200/80 dark:border-border rounded-2xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 sm:p-6 bg-slate-50/80 dark:bg-accent/40 border-b border-slate-200/80 dark:border-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-800/60 flex items-center justify-center shrink-0">
                  <Ban className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-foreground">
                    Cancel Order #{selectedOrder.orderNumber}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-muted-foreground">
                    Restore inventory items to stock
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCancelOrder} className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-foreground">
                  Cancellation Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={cancelReasonInput}
                  onChange={(e) => setCancelReasonInput(e.target.value)}
                  placeholder="Customer requested cancellation, item out of stock..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium text-slate-900 dark:text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80 dark:border-border">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-accent dark:hover:bg-accent/80 text-slate-700 dark:text-foreground text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Cancelling...</span>
                    </>
                  ) : (
                    <span>Cancel Order & Restock</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE INVOICE MODAL */}
      {isInvoiceModalOpen && selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          data-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-in fade-in w-full h-full min-h-screen h-[100dvh]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsInvoiceModalOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-slate-900">
            {/* Invoice Top Action Bar */}
            <div className="flex items-center justify-between border-b pb-4">
              <span className="text-xs font-black uppercase text-indigo-600 tracking-wider">
                Official Merchant Printable Order Invoice
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print PDF Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Body */}
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">INVOICE</h1>
                  <span className="text-xs font-mono font-bold text-indigo-600">
                    Order ID: #{selectedOrder.orderNumber}
                  </span>
                </div>
                <div className="text-right text-xs">
                  <span className="font-extrabold text-slate-900 block">
                    miordr Merchant Platform
                  </span>
                  <span className="text-slate-500 block">Date: {selectedOrder.createdAt}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border text-xs">
                <div>
                  <span className="font-black text-slate-500 uppercase tracking-wider block mb-1">
                    Billed & Shipped To:
                  </span>
                  <span className="font-extrabold text-slate-900 block">
                    {selectedOrder.customerName}
                  </span>
                  <span className="text-slate-600 block">{selectedOrder.customerEmail}</span>
                  <span className="text-slate-600 block">
                    {selectedOrder.shippingAddress?.street || '742 Evergreen Terrace'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-black text-slate-500 uppercase tracking-wider block mb-1">
                    Payment Details:
                  </span>
                  <span className="font-extrabold text-slate-900 block">
                    Status: {selectedOrder.paymentStatus}
                  </span>
                  <span className="text-slate-600 block">
                    Carrier: {selectedOrder.carrier || 'Standard Shipping'}
                  </span>
                  <span className="text-slate-600 block">
                    Tracking: {selectedOrder.trackingNumber || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b font-extrabold uppercase text-[10px] text-slate-500">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-800">
                  {selectedOrder.items?.map((item, i) => {
                    const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
                    const quantity = Number(item.quantity ?? 1);
                    const subtotal = Number(item.subtotal ?? unitPrice * quantity);
                    const productName = item.productName || item.name || 'Ordered Item';

                    return (
                      <tr key={i}>
                        <td className="py-3 font-bold">{productName}</td>
                        <td className="py-3 text-center">{quantity}</td>
                        <td className="py-3 text-right">
                          {formatPrice(unitPrice, selectedOrder.currency)}
                        </td>
                        <td className="py-3 text-right font-bold">
                          {formatPrice(subtotal, selectedOrder.currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Summary */}
              <div className="flex justify-end pt-4 border-t">
                <div className="w-60 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold">
                      {formatPrice(
                        selectedOrder.subtotalAmount || selectedOrder.totalAmount * 0.9,
                        selectedOrder.currency,
                      )}
                    </span>
                  </div>
                  {((selectedOrder.discountAmount && selectedOrder.discountAmount > 0) || selectedOrder.couponCode) && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}:</span>
                      <span className="font-bold">
                        -{formatPrice(selectedOrder.discountAmount || 0, selectedOrder.currency)}
                      </span>
                    </div>
                  )}
                  {selectedOrder.shippingAmount !== undefined && (
                    <div className="flex justify-between">
                      <span>Shipping:</span>
                      <span className="font-bold">
                        {formatPrice(selectedOrder.shippingAmount || 0, selectedOrder.currency)}
                      </span>
                    </div>
                  )}
                  {selectedOrder.taxAmount !== undefined && (
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span className="font-bold">
                        {formatPrice(selectedOrder.taxAmount || 0, selectedOrder.currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-sm text-slate-900 pt-2 border-t">
                    <span>Grand Total:</span>
                    <span className="text-indigo-600 font-mono">
                      {formatPrice(selectedOrder.totalAmount, selectedOrder.currency)}{' '}
                      {selectedOrder.currency || storeCurrency}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
