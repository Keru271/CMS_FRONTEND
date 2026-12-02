'use client';

import { SwipeToast } from '@/src/components/ui/SwipeToast';
import React, { useState, useEffect } from 'react';
import { TablePagination } from '@/src/components/ui/TablePagination';
import { TableRefreshButton } from '@/src/components/ui/TableRefreshButton';
import { CMSStoreMember, CreateStoreMemberPayload, StoreMemberRole } from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import { usePlanAccess } from '@/src/hooks/usePlanAccess';
import {
  Users,
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Crown,
  KeyRound,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Package,
  Truck,
  Headphones,
  Palette,
  Settings,
  DollarSign,
  BarChart3,
  X,
  RefreshCw,
  Search,
  ArrowRightLeft,
  Lock,
  Mail,
  UserCheck,
  Boxes,
  CircleHelp,
  FileCheck,
  Check,
  Sparkles,
  Wand2,
} from 'lucide-react';

const GRANULAR_PERMISSION_OPTIONS: {
  pageId: string;
  label: string;
  boolKey:
    | 'canManageProducts'
    | 'canManageInventory'
    | 'canManageOrders'
    | 'canManageCustomers'
    | 'canManageThemes'
    | 'canManageSettings'
    | 'canManagePayments'
    | 'canManageLogistics'
    | 'canManageAnalytics'
    | 'canManage3DModels'
    | 'canManageAiPageBuilder';
}[] = [
  { pageId: 'dashboard', label: 'Dashboard Overview', boolKey: 'canManageAnalytics' },
  { pageId: 'products', label: 'Products & Catalog', boolKey: 'canManageProducts' },
  { pageId: 'categories', label: 'Categories', boolKey: 'canManageProducts' },
  { pageId: 'product-notifications', label: 'Back-in-Stock Alerts', boolKey: 'canManageProducts' },
  { pageId: 'inventory-prediction', label: 'Stock & Inventory Prediction', boolKey: 'canManageInventory' },
  { pageId: '3d', label: '3D AI Modeling & AR', boolKey: 'canManage3DModels' },
  { pageId: 'image-studio', label: 'AI Image Studio', boolKey: 'canManage3DModels' },
  { pageId: 'orders', label: 'Orders & Returns', boolKey: 'canManageOrders' },
  { pageId: 'shipping', label: 'Shipping & Fulfillment', boolKey: 'canManageLogistics' },
  { pageId: 'customers', label: 'Customers & Profiles', boolKey: 'canManageCustomers' },
  { pageId: 'reviews', label: 'Reviews & Ratings', boolKey: 'canManageCustomers' },
  { pageId: 'loyalty', label: 'Loyalty & Rewards', boolKey: 'canManageCustomers' },
  { pageId: 'payments', label: 'Payments & Gateways', boolKey: 'canManagePayments' },
  { pageId: 'tax', label: 'Tax & GST', boolKey: 'canManagePayments' },
  { pageId: 'discounts', label: 'Discounts & Coupons', boolKey: 'canManageAnalytics' },
  { pageId: 'gift-cards', label: 'Gift Cards', boolKey: 'canManageAnalytics' },
  { pageId: 'marketing', label: 'Campaigns & Marketing', boolKey: 'canManageAnalytics' },
  { pageId: 'notifications', label: 'Notifications', boolKey: 'canManageAnalytics' },
  { pageId: 'email-templates', label: 'Email Templates', boolKey: 'canManageAnalytics' },
  { pageId: 'blog', label: 'Blog & Articles', boolKey: 'canManageThemes' },
  { pageId: 'forms', label: 'Forms & Survey', boolKey: 'canManageThemes' },
  { pageId: 'pages', label: 'Custom Pages', boolKey: 'canManageThemes' },
  { pageId: 'navigation', label: 'Menus & Navigation', boolKey: 'canManageThemes' },
  { pageId: 'themes', label: 'Storefront Themes', boolKey: 'canManageThemes' },
  { pageId: 'website', label: 'Website Builder', boolKey: 'canManageThemes' },
  { pageId: 'ai-builder', label: 'AI Website Builder', boolKey: 'canManageThemes' },
  { pageId: 'ai-page-builder', label: 'AI Page Builder', boolKey: 'canManageAiPageBuilder' },
  { pageId: 'commerce-engine', label: 'Commerce Engine', boolKey: 'canManageAiPageBuilder' },
  { pageId: 'seo', label: 'SEO & Schema Markup', boolKey: 'canManageThemes' },
  { pageId: 'analytics', label: 'Analytics & Reports', boolKey: 'canManageAnalytics' },
  { pageId: 'ai-analytics', label: 'AI Insights', boolKey: 'canManageAnalytics' },
  { pageId: 'forecasting', label: 'Sales Forecasting', boolKey: 'canManageAnalytics' },
  { pageId: 'pricing-insights', label: 'Pricing Insights', boolKey: 'canManageAnalytics' },
  { pageId: 'customer-segmentation', label: 'Customer Segmentation', boolKey: 'canManageAnalytics' },
  { pageId: 'campaign-optimization', label: 'Campaign Optimization', boolKey: 'canManageAnalytics' },
  { pageId: 'store-setup', label: 'Store Setup', boolKey: 'canManageSettings' },
  { pageId: 'domains', label: 'Domains & DNS', boolKey: 'canManageSettings' },
  { pageId: 'apps', label: 'Apps & Integrations', boolKey: 'canManageSettings' },
  { pageId: 'channels', label: 'Selling Channels', boolKey: 'canManageSettings' },
  { pageId: 'billing', label: 'Subscription & Billing', boolKey: 'canManageSettings' },
  { pageId: 'team', label: 'Team & Access', boolKey: 'canManageSettings' },
  { pageId: 'developer', label: 'Developer Studio', boolKey: 'canManageSettings' },
  { pageId: 'docs', label: 'API Docs', boolKey: 'canManageSettings' },
  { pageId: 'settings', label: 'General Settings', boolKey: 'canManageSettings' },
];

function deriveBooleansFromPages(pages: string[]) {
  const set = new Set(pages);
  const hasAny = (boolKey: string) =>
    GRANULAR_PERMISSION_OPTIONS.some((opt) => opt.boolKey === boolKey && set.has(opt.pageId));
  return {
    canManageProducts: hasAny('canManageProducts'),
    canManageInventory: hasAny('canManageInventory'),
    canManageOrders: hasAny('canManageOrders'),
    canManageCustomers: hasAny('canManageCustomers'),
    canManageThemes: hasAny('canManageThemes'),
    canManageSettings: hasAny('canManageSettings'),
    canManagePayments: hasAny('canManagePayments'),
    canManageLogistics: hasAny('canManageLogistics'),
    canManageAnalytics: hasAny('canManageAnalytics'),
    canManage3DModels: hasAny('canManage3DModels'),
    canManageAiPageBuilder: hasAny('canManageAiPageBuilder'),
  };
}

const ROLE_PRESETS: {
  role: StoreMemberRole;
  title: string;
  desc: string;
  badgeColor: string;
  icon: any;
  permissions: {
    canManageProducts: boolean;
    canManageInventory: boolean;
    canManageOrders: boolean;
    canManageCustomers: boolean;
    canManageThemes: boolean;
    canManageSettings: boolean;
    canManagePayments: boolean;
    canManageLogistics: boolean;
    canManageAnalytics: boolean;
    canManage3DModels: boolean;
    canManageAiPageBuilder: boolean;
  };
}[] = [
  {
    role: 'ADMIN',
    title: 'Store Administrator',
    desc: 'Full administrative access across all products, orders, settings, payments, themes, and team members.',
    badgeColor:
      'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800',
    icon: ShieldCheck,
    permissions: {
      canManageProducts: true,
      canManageInventory: true,
      canManageOrders: true,
      canManageCustomers: true,
      canManageThemes: true,
      canManageSettings: true,
      canManagePayments: true,
      canManageLogistics: true,
      canManageAnalytics: true,
      canManage3DModels: true,
      canManageAiPageBuilder: true,
    },
  },
  {
    role: 'STOCK_CHECKER',
    title: 'Stock Checker & Inventory Clerk',
    desc: 'Manage catalog products, stock levels, warehouse inventory audits, SKUs, and variant quantities.',
    badgeColor:
      'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800',
    icon: Boxes,
    permissions: {
      canManageProducts: true,
      canManageInventory: true,
      canManageOrders: false,
      canManageCustomers: false,
      canManageThemes: false,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: false,
      canManageAnalytics: false,
      canManage3DModels: true,
      canManageAiPageBuilder: false,
    },
  },
  {
    role: 'FULFILLMENT',
    title: 'Logistics & Fulfillment Specialist',
    desc: 'Access orders, packing slips, carrier shipping rates, tracking numbers, and fulfillment status updates.',
    badgeColor:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    icon: Truck,
    permissions: {
      canManageProducts: false,
      canManageInventory: true,
      canManageOrders: true,
      canManageCustomers: false,
      canManageThemes: false,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: true,
      canManageAnalytics: false,
      canManage3DModels: false,
      canManageAiPageBuilder: false,
    },
  },
  {
    role: 'SUPPORT',
    title: 'Customer Support Agent',
    desc: 'View customer accounts, lookup order details, process refunds, and respond to support queries.',
    badgeColor:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    icon: Headphones,
    permissions: {
      canManageProducts: false,
      canManageInventory: false,
      canManageOrders: true,
      canManageCustomers: true,
      canManageThemes: false,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: true,
      canManageAnalytics: false,
      canManage3DModels: false,
      canManageAiPageBuilder: false,
    },
  },
  {
    role: 'EDITOR',
    title: 'Theme & Content Designer',
    desc: 'Customize storefront templates, landing pages, marketing banners, navigation menus, and media.',
    badgeColor:
      'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
    icon: Palette,
    permissions: {
      canManageProducts: true,
      canManageInventory: false,
      canManageOrders: false,
      canManageCustomers: false,
      canManageThemes: true,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: false,
      canManageAnalytics: false,
      canManage3DModels: true,
      canManageAiPageBuilder: true,
    },
  },
  {
    role: 'CUSTOM',
    title: 'Custom Staff Role',
    desc: 'Define custom access permissions tailored to your exact store workflow requirements.',
    badgeColor:
      'bg-slate-100 text-slate-800 border-slate-200 dark:bg-accent dark:text-slate-300 dark:border-border',
    icon: Settings,
    permissions: {
      canManageProducts: true,
      canManageInventory: true,
      canManageOrders: false,
      canManageCustomers: false,
      canManageThemes: false,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: false,
      canManageAnalytics: false,
      canManage3DModels: true,
      canManageAiPageBuilder: true,
    },
  },
];

export const UserManagementStudio: React.FC = () => {
  const { planName, maxStaff } = usePlanAccess();
  const [members, setMembers] = useState<CMSStoreMember[]>([]);
  const [owner, setOwner] = useState<CMSStoreMember | null>(null);
  const [storeName, setStoreName] = useState('OmniStore');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<CMSStoreMember | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Add Member Form
  const [addForm, setAddForm] = useState<{
    name: string;
    email: string;
    password: string;
    role: StoreMemberRole;
    customRoleTitle: string;
    canManageProducts: boolean;
    canManageInventory: boolean;
    canManageOrders: boolean;
    canManageCustomers: boolean;
    canManageThemes: boolean;
    canManageSettings: boolean;
    canManagePayments: boolean;
    canManageLogistics: boolean;
    canManageAnalytics: boolean;
    canManage3DModels: boolean;
    canManageAiPageBuilder: boolean;
    allowedPages: string[];
  }>({
    name: '',
    email: '',
    password: 'Staff@12345',
    role: 'CUSTOM',
    customRoleTitle: 'Custom Staff Role',
    canManageProducts: false,
    canManageInventory: false,
    canManageOrders: false,
    canManageCustomers: false,
    canManageThemes: false,
    canManageSettings: false,
    canManagePayments: false,
    canManageLogistics: false,
    canManageAnalytics: false,
    canManage3DModels: false,
    canManageAiPageBuilder: false,
    allowedPages: [],
  });

  // Created Credentials Popup
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    email: string;
    password: string;
    role: string;
  } | null>(null);

  // Transfer Ownership Form
  const [transferTargetEmail, setTransferTargetEmail] = useState('');
  const [retainAsAdmin, setRetainAsAdmin] = useState(true);
  const [transferConfirmText, setTransferConfirmText] = useState('');

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const data = await cmsService.getStoreMembers();
      setStoreName(data.storeName || 'OmniStore');
      setOwner(data.owner || null);
      setMembers(data.members || []);
    } catch (err) {
      console.error('Failed to load store members:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Handle Preset Role Selection
  const handleSelectRolePreset = (role: StoreMemberRole) => {
    const preset = ROLE_PRESETS.find((p) => p.role === role);
    if (!preset) return;

    setAddForm((prev) => ({
      ...prev,
      role,
      customRoleTitle: preset.title,
      ...preset.permissions,
    }));
  };

  // Open Add Member Modal
  const handleOpenAddModal = () => {
    if (members.length >= maxStaff) {
      showToast(
        `Team member quota reached (${maxStaff} seats) for ${planName}. Please upgrade your plan to add more staff.`,
        'error',
      );
      return;
    }
    setAddForm({
      name: '',
      email: '',
      password: 'Staff@12345',
      role: 'CUSTOM',
      customRoleTitle: 'Custom Staff Role',
      canManageProducts: false,
      canManageInventory: false,
      canManageOrders: false,
      canManageCustomers: false,
      canManageThemes: false,
      canManageSettings: false,
      canManagePayments: false,
      canManageLogistics: false,
      canManageAnalytics: false,
      canManage3DModels: false,
      canManageAiPageBuilder: false,
      allowedPages: [],
    });
    setIsAddModalOpen(true);
  };

  // Submit Add Member
  const handleSubmitAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.allowedPages || addForm.allowedPages.length === 0) {
      showToast('Please select at least one permission for this user.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      const booleans = deriveBooleansFromPages(addForm.allowedPages);
      const payload = {
        ...addForm,
        role: 'CUSTOM',
        customRoleTitle: addForm.customRoleTitle || 'Custom Staff Role',
        ...booleans,
      };
      await cmsService.addStoreMember(payload);
      showToast(`User "${addForm.name}" added with ${addForm.allowedPages.length} selected permission(s)!`, 'success');
      setIsAddModalOpen(false);
      setCreatedCredentials({
        name: addForm.name,
        email: addForm.email,
        password: addForm.password,
        role: payload.customRoleTitle,
      });
      await loadMembers();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || 'Failed to add user.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Open Edit Member Modal
  const handleOpenEditModal = (member: CMSStoreMember) => {
    const fallbackPages = Array.isArray(member.allowedPages)
      ? member.allowedPages
      : GRANULAR_PERMISSION_OPTIONS.filter((opt) => Boolean((member as any)[opt.boolKey])).map(
          (opt) => opt.pageId
        );
    setEditingMember({ ...member, allowedPages: fallbackPages });
    setIsEditModalOpen(true);
  };

  // Submit Edit Member
  const handleSubmitEditMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setIsSaving(true);
    try {
      const selectedPages = editingMember.allowedPages || [];
      const booleans = deriveBooleansFromPages(selectedPages);
      await cmsService.updateStoreMember(editingMember.id, {
        name: editingMember.name,
        role: 'CUSTOM',
        customRoleTitle: editingMember.customRoleTitle,
        status: editingMember.status,
        ...booleans,
        allowedPages: selectedPages,
      });
      showToast(`Updated permissions for "${editingMember.name}".`, 'success');
      setIsEditModalOpen(false);
      await loadMembers();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || 'Failed to update member.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete / Revoke Member
  const handleDeleteMember = async (member: CMSStoreMember) => {
    if (member.isOwner || member.role === 'OWNER') {
      alert('The primary Store Owner account cannot be deleted. Use "Transfer Ownership" instead.');
      return;
    }

    if (confirm(`Revoke store access for "${member.name}" (${member.email})?`)) {
      try {
        setIsSaving(true);
        await cmsService.deleteStoreMember(member.id);
        showToast(`Access revoked for "${member.name}".`, 'success');
        await loadMembers();
      } catch (err: any) {
        showToast(
          err.response?.data?.message || err.message || 'Failed to delete member.',
          'error',
        );
      } finally {
        setIsSaving(false);
      }
    }
  };

  // Submit Transfer Ownership
  const handleSubmitTransferOwnership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (transferConfirmText.trim().toUpperCase() !== 'TRANSFER') {
      showToast('Please type "TRANSFER" to confirm account handover.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const res = await cmsService.transferStoreOwnership({
        targetEmail: transferTargetEmail.trim(),
        retainAsAdmin,
      });
      showToast(res.message || 'Store ownership transferred successfully!', 'success');
      setIsTransferModalOpen(false);
      setTransferConfirmText('');
      setTransferTargetEmail('');
      await loadMembers();
    } catch (err: any) {
      showToast(
        err.response?.data?.message || err.message || 'Failed to transfer store ownership.',
        'error',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.customRoleTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const adminCount = members.filter((m) => m.role === 'ADMIN' || m.isOwner).length;
  const stockCheckerCount = members.filter((m) => m.role === 'STOCK_CHECKER').length;
  const opsCount = members.filter(
    (m) =>
      m.role === 'FULFILLMENT' ||
      m.role === 'SUPPORT' ||
      m.role === 'EDITOR' ||
      m.role === 'MANAGER',
  ).length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-bold text-slate-500 animate-pulse">
          Loading Store Team & Access Control...
        </span>
      </div>
    );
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
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm relative overflow-hidden space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-extrabold text-[11px] uppercase tracking-wider border border-indigo-200/80 dark:border-indigo-800/60 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Store Team & Access Control</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  members.length >= maxStaff
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
                }`}
              >
                👥 {members.length} / {maxStaff >= 999 ? 'Unlimited' : maxStaff} Seats ({planName})
              </span>
              {owner && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-bold border border-amber-200/80 dark:border-amber-800/60 flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-500" />
                  <span>Owner: {owner.email}</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-foreground flex items-center gap-3">
              <KeyRound className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              <span>User Management & Roles</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
              Add team members to <strong>{storeName}</strong>, assign granular roles (Admin, Stock
              Checker, Logistics, Support, Designer), and safely transfer store ownership.
            </p>
          </div>

          {/* Header Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsTransferModalOpen(true)}
              className="px-4 py-3 rounded-2xl bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-accent text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer transform active:scale-95 shadow-xs"
            >
              <ArrowRightLeft className="w-4 h-4 text-amber-500" />
              <span>Transfer Store Ownership</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm hover:shadow flex items-center gap-2 transition-all cursor-pointer transform active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Staff Member</span>
            </button>
          </div>
        </div>

        {/* Overview Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-100 dark:border-border/60">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-accent/40 border border-slate-200/60 dark:border-border/60 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Total Members
            </span>
            <span className="text-xl font-black text-slate-900 dark:text-foreground">{members.length}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-accent/40 border border-slate-200/60 dark:border-border/60 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Admins & Owners
            </span>
            <span className="text-xl font-black text-purple-600 dark:text-purple-400">{adminCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-accent/40 border border-slate-200/60 dark:border-border/60 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Stock Checkers
            </span>
            <span className="text-xl font-black text-cyan-600 dark:text-cyan-400">{stockCheckerCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-accent/40 border border-slate-200/60 dark:border-border/60 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Operations & Support
            </span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{opsCount}</span>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search staff by name, email, or role..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">
            Showing <strong>{filteredMembers.length}</strong> active team members
          </span>
          <TableRefreshButton onRefresh={loadMembers} isLoading={isLoading} size="sm" />
        </div>
      </div>

      {/* TEAM MEMBERS TABLE */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-border bg-white dark:bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-border bg-slate-50/50 dark:bg-accent/40 text-slate-500 dark:text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="py-4 px-6">User & Email</th>
                <th className="py-4 px-6">Assigned Role</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Access Permissions</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-border font-medium">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 font-bold">
                    No team members found matching your search.
                  </td>
                </tr>
              ) : (
                filteredMembers
                  .slice((page - 1) * pageSize, page * pageSize)
                  .map((member) => {
                const isOwner = member.isOwner || member.role === 'OWNER';
                return (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-accent/20 transition-colors"
                  >
                    {/* User & Email */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-xs ${
                            isOwner
                              ? 'bg-amber-500 text-white shadow-amber-500/30'
                              : member.role === 'ADMIN'
                                ? 'bg-purple-600 text-white'
                                : member.role === 'STOCK_CHECKER'
                                  ? 'bg-cyan-600 text-white'
                                  : 'bg-indigo-600 text-white'
                          }`}
                        >
                          {isOwner ? (
                            <Crown className="w-5 h-5" />
                          ) : (
                            member.name.charAt(0).toUpperCase() || 'U'
                          )}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <span className="font-extrabold text-sm text-slate-900 dark:text-foreground block truncate">
                            {member.name}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block truncate">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Assigned Role */}
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                            isOwner
                              ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700'
                              : member.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-700'
                                : member.role === 'STOCK_CHECKER'
                                  ? 'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-700'
                                  : member.role === 'FULFILLMENT'
                                    ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700'
                                    : 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-accent dark:text-slate-200'
                          }`}
                        >
                          {isOwner && <Crown className="w-3 h-3 text-amber-600" />}
                          <span>{member.customRoleTitle || member.role}</span>
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          member.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : member.status === 'INVITED'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            member.status === 'ACTIVE'
                              ? 'bg-emerald-500 animate-pulse'
                              : 'bg-slate-400'
                          }`}
                        />
                        <span>{member.status}</span>
                      </span>
                    </td>

                    {/* Access Permissions Badges */}
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1 max-w-sm">
                        {isOwner ? (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold">
                            Full Unrestricted Access
                          </span>
                        ) : (
                          <>
                            {member.canManageProducts && (
                              <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                                Products
                              </span>
                            )}
                            {member.canManageInventory && (
                              <span className="px-2 py-0.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">
                                Inventory
                              </span>
                            )}
                            {member.canManageOrders && (
                              <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                Orders
                              </span>
                            )}
                            {member.canManageCustomers && (
                              <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                Customers
                              </span>
                            )}
                            {member.canManageThemes && (
                              <span className="px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 text-[10px] font-bold">
                                Themes & Pages
                              </span>
                            )}
                            {member.canManageSettings && (
                              <span className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                                Settings
                              </span>
                            )}
                            {member.canManagePayments && (
                              <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                Payments
                              </span>
                            )}
                            {member.canManage3DModels && (
                              <span className="px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                                3D Studio
                              </span>
                            )}
                            {member.canManageAiPageBuilder && (
                              <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/40 dark:to-purple-950/40 text-pink-700 dark:text-pink-300 text-[10px] font-black border border-pink-200/50 dark:border-pink-800/40">
                                ✨ Page Builder AI
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isOwner ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(member)}
                              title="Edit Member Permissions"
                              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-accent text-slate-700 dark:text-slate-200 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(member)}
                              title="Revoke Access"
                              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-xl">
                            Primary Account
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <TablePagination
          currentPage={page}
          totalItems={filteredMembers.length}
          pageSize={pageSize}
          onPageChange={(p) => setPage(p)}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
          itemName="team members"
        />
      </div>

      {/* ADD / INVITE MEMBER MODAL */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-in fade-in w-full h-full min-h-screen h-[100dvh]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[88vh] sm:max-h-[90vh] flex flex-col">
            {/* Modal Header per design.md (light mode) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Add Staff Member
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitAddMember}
              className="flex flex-col flex-1 overflow-hidden"
            >
              {/* Scrollable Form Body */}
              <div className="p-6 space-y-6 overflow-y-auto flex-1 scrollbar-thin">
                {/* Member Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                      Staff Member Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={addForm.name}
                      onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                      placeholder="e.g. Alex Morgan"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                      Work Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={addForm.email}
                      onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                      placeholder="alex@omnistore.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>

                {/* Initial Password */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Initial Login Password</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">Min 6 characters</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    placeholder="Staff@12345"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                {/* Granular Permission Checkboxes (All Pages) */}
                <div className="p-5 rounded-xl bg-slate-50/80 dark:bg-accent/40 border border-slate-200/80 dark:border-[#2C2C2E] space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-foreground flex items-center gap-2">
                      <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Granular Access Permissions ({addForm.allowedPages.length} selected)</span>
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAddForm((prev) => ({
                            ...prev,
                            allowedPages: GRANULAR_PERMISSION_OPTIONS.map((o) => o.pageId),
                          }))
                        }
                        className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Select All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAddForm((prev) => ({
                            ...prev,
                            allowedPages: [],
                          }))
                        }
                        className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Only the selected pages below will be visible and accessible when this user logs in.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {GRANULAR_PERMISSION_OPTIONS.map((perm) => {
                      const isChecked = addForm.allowedPages.includes(perm.pageId);
                      return (
                        <label
                          key={perm.pageId}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-white dark:bg-[#1E1E1E] border-indigo-300 dark:border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-2xs'
                              : 'bg-white/60 dark:bg-[#1E1E1E]/60 border-slate-200/80 dark:border-[#2C2C2E] opacity-75 text-slate-600 dark:text-slate-400 hover:opacity-100 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...addForm.allowedPages, perm.pageId]
                                : addForm.allowedPages.filter((id) => id !== perm.pageId);
                              setAddForm({ ...addForm, allowedPages: next });
                            }}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                          />
                          <span className="text-xs font-semibold">{perm.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Fixed Modal Actions Footer */}
              <div className="p-4 sm:px-6 sm:py-4 border-t border-slate-100 dark:border-[#2C2C2E] bg-slate-50/60 dark:bg-[#161616] flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#1E1E1E] dark:hover:bg-[#252525] border border-slate-200 dark:border-[#2C2C2E] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Adding User...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Add & Grant Access</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MEMBER PERMISSIONS MODAL */}
      {isEditModalOpen && editingMember && (
        <div
          role="dialog"
          aria-modal="true"
          data-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-in fade-in w-full h-full min-h-screen h-[100dvh]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditModalOpen(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden my-auto max-h-[88vh] sm:max-h-[90vh] flex flex-col">
            {/* Modal Header per design.md (light mode) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <Edit2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Edit Access: {editingMember.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitEditMember}
              className="flex flex-col flex-1 overflow-hidden"
            >
              <div className="p-6 space-y-6 overflow-y-auto flex-1 scrollbar-thin">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                      Role Title
                    </label>
                    <input
                      type="text"
                      value={editingMember.customRoleTitle || ''}
                      onChange={(e) =>
                        setEditingMember({ ...editingMember, customRoleTitle: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                      Account Status
                    </label>
                    <select
                      value={editingMember.status}
                      onChange={(e) => setEditingMember({ ...editingMember, status: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INVITED">INVITED</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="p-5 rounded-xl bg-slate-50/80 dark:bg-accent/40 border border-slate-200/80 dark:border-[#2C2C2E] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-foreground">
                      Granular Access Permissions ({(editingMember.allowedPages || []).length} selected)
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingMember({
                            ...editingMember,
                            allowedPages: GRANULAR_PERMISSION_OPTIONS.map((o) => o.pageId),
                          })
                        }
                        className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Select All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingMember({
                            ...editingMember,
                            allowedPages: [],
                          })
                        }
                        className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {GRANULAR_PERMISSION_OPTIONS.map((p) => {
                      const currentPages = editingMember.allowedPages || [];
                      const isChecked = currentPages.includes(p.pageId);
                      return (
                        <label
                          key={p.pageId}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-white dark:bg-[#1E1E1E] border-indigo-300 dark:border-indigo-600 text-indigo-900 dark:text-indigo-200 shadow-2xs'
                              : 'bg-white/60 dark:bg-[#1E1E1E]/60 border-slate-200/80 dark:border-[#2C2C2E] opacity-75 text-slate-600 dark:text-slate-400 hover:opacity-100 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...currentPages, p.pageId]
                                : currentPages.filter((id) => id !== p.pageId);
                              setEditingMember({ ...editingMember, allowedPages: next });
                            }}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                          />
                          <span className="text-xs font-semibold">{p.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Fixed Modal Actions Footer */}
              <div className="p-4 sm:px-6 sm:py-4 border-t border-slate-100 dark:border-[#2C2C2E] bg-slate-50/60 dark:bg-[#161616] flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#1E1E1E] dark:hover:bg-[#252525] border border-slate-200 dark:border-[#2C2C2E] text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-2xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRANSFER STORE OWNERSHIP MODAL */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-in fade-in w-full h-full min-h-screen h-[100dvh]">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[88vh] sm:max-h-[90vh] flex flex-col">
            {/* Modal Header per design.md (light mode) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <ArrowRightLeft className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Transfer Store Ownership
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitTransferOwnership}
              className="flex flex-col flex-1 overflow-hidden"
            >
              <div className="p-6 space-y-5 overflow-y-auto flex-1 scrollbar-thin">
                {/* Warning Alert */}
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Important Security Notice</span>
                  </div>
                  <p className="leading-relaxed">
                    Transferring ownership grants the recipient full primary authority over{' '}
                    <strong className="font-semibold">{storeName}</strong>, billing subscriptions, domain configurations, and
                    team members.
                  </p>
                </div>

                {/* Recipient Email */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    New Owner's Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={transferTargetEmail}
                    onChange={(e) => setTransferTargetEmail(e.target.value)}
                    placeholder="new-owner@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2C2C2E] bg-slate-50/60 dark:bg-[#161616] text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white dark:focus:bg-[#1E1E1E] transition-all"
                  />
                </div>

                {/* Quick Pick From Existing Members */}
                {members.filter((m) => !m.isOwner).length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Or select from existing team:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {members
                        .filter((m) => !m.isOwner)
                        .map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setTransferTargetEmail(m.email)}
                            className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-all ${
                              transferTargetEmail === m.email
                                ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-2xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            {m.name} ({m.email})
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {/* Retain as Admin checkbox */}
                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50/80 dark:bg-accent/40 border border-slate-200/80 dark:border-[#2C2C2E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retainAsAdmin}
                    onChange={(e) => setRetainAsAdmin(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300"
                  />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-foreground block">
                      Keep previous owner as Store Administrator
                    </span>
                    <p className="text-[11px] text-slate-500">
                      If unchecked, the current owner's access will be removed completely.
                    </p>
                  </div>
                </label>

                {/* Confirmation Input */}
                <div className="space-y-1.5 p-4 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
                  <label className="block text-[11px] font-bold text-rose-900 dark:text-rose-300">
                    Type <strong className="font-mono">TRANSFER</strong> to confirm:
                  </label>
                  <input
                    type="text"
                    required
                    value={transferConfirmText}
                    onChange={(e) => setTransferConfirmText(e.target.value)}
                    placeholder="TRANSFER"
                    className="w-full px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-card text-xs font-mono font-bold text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              {/* Fixed Modal Actions Footer */}
              <div className="p-4 sm:px-6 sm:py-4 border-t border-slate-100 dark:border-[#2C2C2E] bg-slate-50/60 dark:bg-[#161616] flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#1E1E1E] dark:hover:bg-[#252525] border border-slate-200 dark:border-[#2C2C2E] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || transferConfirmText.trim().toUpperCase() !== 'TRANSFER'}
                  className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm shadow-amber-200 disabled:opacity-40 flex items-center gap-2 cursor-pointer transition-all"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Transferring...</span>
                    </>
                  ) : (
                    <>
                      <ArrowRightLeft className="w-4 h-4" />
                      <span>Handover Ownership</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STAFF LOGIN CREDENTIALS CREATED MODAL */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            {/* Modal Header per design.md (light mode) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Staff Account Created
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                The user <strong className="text-slate-900 dark:text-white font-semibold">{createdCredentials.name}</strong> can now log in to the CMS
                dashboard using the following credentials:
              </p>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/80 dark:border-[#2C2C2E] space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-[#2C2C2E]">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-sans">
                    Role
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white font-sans text-xs">
                    {createdCredentials.role}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-[#2C2C2E]">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-sans">
                    Login Email
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-200 select-all">
                    {createdCredentials.email}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-[#2C2C2E]">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-sans">
                    Password
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-emerald-400 bg-white dark:bg-[#1E1E1E] px-2.5 py-1 rounded-md border border-slate-200 dark:border-emerald-800 text-xs tracking-wide select-all shadow-2xs">
                    {createdCredentials.password}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-sans">
                    CMS Portal URL
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                    {typeof window !== 'undefined' ? `${window.location.origin}/login` : 'http://localhost:3000/login'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : 'http://localhost:3000/login';
                    navigator.clipboard.writeText(
                      `OmniStore CMS Login Credentials:\nRole: ${createdCredentials.role}\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nPortal: ${portalUrl}`,
                    );
                    showToast('Credentials copied to clipboard!', 'success');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-[#2C2C2E] hover:bg-slate-50 dark:hover:bg-[#252525] text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-xs"
                >
                  Copy Credentials
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedCredentials(null)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white dark:bg-[#00E5FF] dark:text-[#121212] text-xs font-bold transition-all shadow-xs"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
