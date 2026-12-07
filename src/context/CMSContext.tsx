'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cmsService } from '@/src/services/cmsService';
import { getCurrencySymbol, formatPrice } from '@/src/lib/currency';
import {
  CMSProduct,
  CMSCategory,
  CMSOrder,
  DashboardStats,
  MerchantOnboardingData,
  CMSStore,
  CreateStorePayload,
} from '@/src/types';

interface CMSContextType {
  merchantData: MerchantOnboardingData | null;
  setMerchantData: React.Dispatch<React.SetStateAction<MerchantOnboardingData | null>>;

  // Multi-Store Portfolio Management
  stores: CMSStore[];
  activeStore: CMSStore | null;
  switchActiveStore: (storeId: string, directStore?: CMSStore) => Promise<void>;
  createNewStore: (storeData: CreateStorePayload) => Promise<CMSStore>;
  refreshStores: () => Promise<CMSStore[]>;
  isCreateStoreModalOpen: boolean;
  setIsCreateStoreModalOpen: (open: boolean) => void;

  products: CMSProduct[];
  setProducts: React.Dispatch<React.SetStateAction<CMSProduct[]>>;
  categories: CMSCategory[];
  setCategories: React.Dispatch<React.SetStateAction<CMSCategory[]>>;
  orders: CMSOrder[];
  setOrders: React.Dispatch<React.SetStateAction<CMSOrder[]>>;
  stats: DashboardStats | null;
  setStats: React.Dispatch<React.SetStateAction<DashboardStats | null>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  fetchDashboardDetails: () => Promise<void>;

  // Store Suspension & Lifecycle State
  isSuspended: boolean;
  storeStatus: string;
  setStoreStatus: React.Dispatch<React.SetStateAction<string>>;
  setActiveStore: React.Dispatch<React.SetStateAction<CMSStore | null>>;
  updateActiveStoreStatus: (newStatus: string) => void;
  isCheckingStatus: boolean;
  refreshStoreStatus: () => Promise<void>;
  isGoLiveModalOpen: boolean;
  setIsGoLiveModalOpen: (open: boolean) => void;

  // Product Modal State
  isProductModalOpen: boolean;
  setIsProductModalOpen: (open: boolean) => void;
  editingProduct: CMSProduct | null;
  setEditingProduct: (product: CMSProduct | null) => void;
  openAddProductModal: () => void;
  openEditProductModal: (product: CMSProduct) => void;

  // Currency & Formatting
  currency: string;
  currencySymbol: string;
  formatCurrency: (amount: number | string | undefined | null) => string;

  // Actions
  handleLogout: () => void;

  // Sidebar State
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();

  const [merchantData, setMerchantData] = useState<MerchantOnboardingData | null>(null);
  const [stores, setStores] = useState<CMSStore[]>([]);
  const [activeStore, setActiveStore] = useState<CMSStore | null>(null);
  const [isCreateStoreModalOpen, setIsCreateStoreModalOpen] = useState<boolean>(false);

  const [products, setProducts] = useState<CMSProduct[]>([]);
  const [categories, setCategories] = useState<CMSCategory[]>([]);
  const [orders, setOrders] = useState<CMSOrder[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Store Suspension State
  const [storeStatus, setStoreStatus] = useState<string>('ACTIVE');
  const [isSuspended, setIsSuspended] = useState<boolean>(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState<boolean>(false);
  const [isGoLiveModalOpen, setIsGoLiveModalOpen] = useState<boolean>(false);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CMSProduct | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Fetch Dashboard Details via /api/analytics/dashboard-details scoped to active store
  const fetchDashboardDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const details = await cmsService.getDashboardDetails();
      setStats(details.stats);
      setProducts(details.products);
      setCategories(details.categories);
      setOrders(details.orders);
    } catch (err) {
      console.error('Failed to load dashboard details:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const syncUserAndStoreStatus = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (!token) {
      // Don't redirect during the registration onboarding flow pages
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      const onboardingPaths = ['/onboarding', '/store-setup', '/verify-email', '/register', '/setup'];
      const isOnboarding = onboardingPaths.some((p) => currentPath.startsWith(p));
      if (!isOnboarding) {
        router.push('/login');
      }
      return;
    }

    try {
      const backendUser = await cmsService.getCurrentUser();
      const nameParts = (backendUser.name || 'Merchant Owner').split(' ');
      const firstName = nameParts[0] || 'Merchant';
      const lastName = nameParts.slice(1).join(' ') || 'Owner';

      const user = {
        firstName,
        lastName,
        mobileNumber: (backendUser as any).phone || (backendUser as any).mobileNumber || '',
        email: backendUser.email,
        role: backendUser.role,
      };

      // Collect all stores owned or accessible by merchant
      const ownedStores = backendUser.stores || [];
      const memberStores = (backendUser.storeMemberships || [])
        .map((m) => m.store)
        .filter((s): s is CMSStore => Boolean(s));

      const storeMap = new Map<string, CMSStore>();
      [...ownedStores, ...memberStores].forEach((st) => {
        if (st && st.id) storeMap.set(st.id, st);
      });
      const allStores = Array.from(storeMap.values());
      setStores(allStores);

      // Determine active store from in-memory cmsService, or default to first store
      const storedStoreId = cmsService.getActiveStoreId();
      let currentActiveStore =
        allStores.find((s) => s.id === storedStoreId) || allStores[0] || null;

      if (currentActiveStore) {
        cmsService.setActiveStoreId(currentActiveStore.id);
        setActiveStore(currentActiveStore);
        const currentStatus = (currentActiveStore.status || 'ACTIVE').toUpperCase();
        setStoreStatus(currentStatus);
        setIsSuspended(currentStatus === 'SUSPENDED');

        // Determine the user's role and permissions for currentActiveStore
        const isOwner = ownedStores.some((s) => s.id === currentActiveStore.id);
        const activeMembership =
          (backendUser.storeMemberships || []).find(
            (m) => m.storeId === currentActiveStore.id || m.store?.id === currentActiveStore.id,
          ) ||
          (backendUser.storeMemberships && backendUser.storeMemberships[0]);

        let effectiveRole = isOwner
          ? 'OWNER'
          : activeMembership
            ? (activeMembership.role || 'STAFF').toUpperCase()
            : (backendUser.role || 'STAFF').toUpperCase();

        let effectiveTitle = isOwner
          ? 'Store Owner'
          : activeMembership?.customRoleTitle || backendUser.customRoleTitle || effectiveRole;

        let effectivePermissions =
          isOwner || effectiveRole === 'ADMIN'
            ? {
                canManageProducts: true,
                canManageInventory: true,
                canManageOrders: true,
                canManageCustomers: true,
                canManageThemes: true,
                canManageSettings: true,
                canManagePayments: true,
                canManageLogistics: true,
                canManageAnalytics: true,
              }
            : activeMembership
              ? {
                  canManageProducts: !!activeMembership.canManageProducts,
                  canManageInventory: !!activeMembership.canManageInventory,
                  canManageOrders: !!activeMembership.canManageOrders,
                  canManageCustomers: !!activeMembership.canManageCustomers,
                  canManageThemes: !!activeMembership.canManageThemes,
                  canManageSettings: !!activeMembership.canManageSettings,
                  canManagePayments: !!activeMembership.canManagePayments,
                  canManageLogistics: !!activeMembership.canManageLogistics,
                  canManageAnalytics: !!activeMembership.canManageAnalytics,
                  canManage3DModels: (activeMembership as any).canManage3DModels !== false,
                  canManageAiPageBuilder: (activeMembership as any).canManageAiPageBuilder !== false,
                  allowedPages: Array.isArray((activeMembership as any).allowedPages)
                    ? (activeMembership as any).allowedPages
                    : Array.isArray((backendUser as any).allowedPages)
                      ? (backendUser as any).allowedPages
                      : undefined,
                }
              : {
                  canManageProducts: !!(backendUser as any).permissionsProducts,
                  canManageInventory: !!(backendUser as any).permissionsProducts,
                  canManageOrders: !!(backendUser as any).permissionsOrders,
                  canManageCustomers: !!(backendUser as any).permissionsCustomers,
                  canManageThemes: !!(backendUser as any).permissionsThemes,
                  canManageSettings: !!(backendUser as any).permissionsSettings,
                  canManagePayments: !!(backendUser as any).permissionsPayments,
                  canManageLogistics: false,
                  canManageAnalytics: !!(backendUser as any).permissionsAnalytics,
                };

        const session = cmsService.getMerchantSession();
        const apiTemplates = await cmsService.getStoreTemplates().catch(() => []);
        const activeTmpl =
          apiTemplates.find(
            (t) =>
              t.slug === currentActiveStore.activeTemplateSlug ||
              t.id === currentActiveStore.activeTemplateSlug,
          ) ||
          session?.selectedTemplate ||
          apiTemplates[0] ||
          null;

        const updatedSession: MerchantOnboardingData = {
          merchant: {
            ...user,
            role: effectiveRole,
            customRoleTitle: effectiveTitle,
            permissions: effectivePermissions,
          },
          store: {
            id: currentActiveStore.id,
            slug: currentActiveStore.slug,
            storeName: currentActiveStore.name,
            tagline: session?.store?.tagline || currentActiveStore.description || 'Official Store',
            category: session?.store?.category || 'Tech & Electronics',
            currency: currentActiveStore.currency || 'INR',
            status: currentStatus,
            supportEmail: user.email,
            supportPhone: user.mobileNumber,
            storeUrl: currentActiveStore.storeUrl || null,
            customDomain: currentActiveStore.customDomain || null,
            domainStatus: currentActiveStore.domainStatus || undefined,
            activeTemplateSlug: currentActiveStore.activeTemplateSlug || null,
          },
          selectedTemplate: (activeTmpl || session?.selectedTemplate) as any,
        };

        cmsService.saveMerchantSession(updatedSession);
        setMerchantData(updatedSession);
        return updatedSession;
      } else {
        // No store created yet. Keep store as null in state and session until user creates a store.
        cmsService.setActiveStoreId(null);
        setActiveStore(null);
        setStores([]);

        const session = cmsService.getMerchantSession();
        const apiTemplates = await cmsService.getStoreTemplates().catch(() => []);
        const fallbackTemplate = session?.selectedTemplate || apiTemplates[0] || null;

        const updatedSession: MerchantOnboardingData = {
          merchant: {
            ...user,
            ...(session?.merchant || {}),
            role: backendUser.role,
          },
          store: null,
          selectedTemplate: fallbackTemplate as any,
        };
        cmsService.saveMerchantSession(updatedSession);
        setMerchantData(updatedSession);
        return updatedSession;
      }
    } catch (err: any) {
      console.warn('Failed to sync store status:', err);
      if (err?.response?.status === 401 || err?.response?.status === 404) {
        cmsService.clearMerchantSession();
        setMerchantData(null);
        setActiveStore(null);
        setStores([]);
        const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
        const authPaths = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password'];
        const isAuth = authPaths.some((p) => currentPath.startsWith(p));
        if (!isAuth) {
          router.push('/login');
        }
      }
    }
  }, [router]);

  // 1-Click Store Switcher
  const switchActiveStore = async (storeId: string, directStore?: CMSStore) => {
    const targetStore = directStore || stores.find((s) => s.id === storeId);
    if (!targetStore) return;

    cmsService.setActiveStoreId(targetStore.id);
    setActiveStore(targetStore);
    const currentStatus = (targetStore.status || 'ACTIVE').toUpperCase();
    setStoreStatus(currentStatus);
    setIsSuspended(currentStatus === 'SUSPENDED');

    if (merchantData) {
      const updatedSession: MerchantOnboardingData = {
        ...merchantData,
        store: {
          ...merchantData.store,
          id: targetStore.id,
          slug: targetStore.slug,
          storeName: targetStore.name,
          currency: targetStore.currency || 'USD',
          status: currentStatus,
        },
      };
      cmsService.saveMerchantSession(updatedSession);
      setMerchantData(updatedSession);
    }

    // Refresh all store-scoped resources
    await fetchDashboardDetails();
  };

  // Create New Store for Merchant Portfolio
  const createNewStore = async (storePayload: CreateStorePayload): Promise<CMSStore> => {
    setIsLoading(true);
    try {
      const newStore = await cmsService.createStore(storePayload);
      const updatedStores = [newStore, ...stores.filter((s) => s.id !== newStore.id)];
      setStores(updatedStores);
      await switchActiveStore(newStore.id, newStore);
      setIsCreateStoreModalOpen(false);
      return newStore;
    } catch (err) {
      console.error('Failed to create store:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateActiveStoreStatus = useCallback((newStatus: string) => {
    const normalized = newStatus.toUpperCase();
    setStoreStatus(normalized);
    setIsSuspended(normalized === 'SUSPENDED');
    setActiveStore((prev) => (prev ? { ...prev, status: normalized } : null));
    setStores((prevStores) =>
      prevStores.map((st) =>
        st.id === cmsService.getActiveStoreId() ? { ...st, status: normalized } : st
      )
    );
    setMerchantData((prev) => {
      if (!prev || !prev.store) return prev;
      const updated: MerchantOnboardingData = {
        ...prev,
        store: {
          ...prev.store,
          status: normalized,
        },
      };
      cmsService.saveMerchantSession(updated);
      return updated;
    });
  }, []);

  const refreshStores = async (): Promise<CMSStore[]> => {
    try {
      const fetchedStores = await cmsService.getMerchantStores();
      if (fetchedStores && fetchedStores.length > 0) {
        setStores(fetchedStores);
        const currentActiveId = cmsService.getActiveStoreId();
        const currentInFetched =
          fetchedStores.find((s) => s.id === currentActiveId) ||
          (activeStore?.id ? fetchedStores.find((s) => s.id === activeStore.id) : null);
        if (currentInFetched) {
          setActiveStore(currentInFetched);
          const currentStatus = (currentInFetched.status || 'PENDING').toUpperCase();
          setStoreStatus(currentStatus);
          setIsSuspended(currentStatus === 'SUSPENDED');
        }
      }
      return fetchedStores;
    } catch {
      return stores;
    }
  };

  const refreshStoreStatus = async () => {
    setIsCheckingStatus(true);
    try {
      await syncUserAndStoreStatus();
    } finally {
      setIsCheckingStatus(false);
    }
  };

  useEffect(() => {
    const initCMS = async () => {
      // First populate from local session if available to avoid flash
      const session = cmsService.getMerchantSession();
      if (session && session.merchant && session.store) {
        setMerchantData(session);
        const localStatus = (session.store.status || 'ACTIVE').toUpperCase();
        setStoreStatus(localStatus);
        setIsSuspended(localStatus === 'SUSPENDED');
      }

      // Skip full backend sync during store-setup onboarding (user has no store yet)
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      const isOnboarding = ['/store-setup', '/setup'].some((p) => currentPath.startsWith(p));
      if (!isOnboarding) {
        await syncUserAndStoreStatus();
        await fetchDashboardDetails();
      }
      setIsLoading(false);
    };

    initCMS();
  }, [syncUserAndStoreStatus, fetchDashboardDetails]);

  // Synchronize state across all components when a 401 or manual logout occurs
  useEffect(() => {
    const handleMerchantLogout = () => {
      setMerchantData(null);
      setActiveStore(null);
      setStores([]);
      setStoreStatus('ACTIVE');
      setIsSuspended(false);
      setIsLoading(false);
    };

    window.addEventListener('merchant:logout', handleMerchantLogout);
    return () => {
      window.removeEventListener('merchant:logout', handleMerchantLogout);
    };
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      // Clear all localStorage
      localStorage.clear();

      // Clear all sessionStorage
      sessionStorage.clear();

      // Clear all cookies (for current domain and path)
      document.cookie.split(';').forEach((cookie) => {
        const name = cookie.split('=')[0].trim();
        // Expire the cookie across common paths and domain variations
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname}`;
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${window.location.hostname}`;
      });
    }
    cmsService.clearMerchantSession();
    setMerchantData(null);
    setActiveStore(null);
    setStores([]);
    setStoreStatus('ACTIVE');
    setIsSuspended(false);
    router.push('/login');
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: CMSProduct) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const storeCurrency = activeStore?.currency || merchantData?.store?.currency || 'INR';
  const currencySymbol = getCurrencySymbol(storeCurrency);
  const formatCurrency = useCallback(
    (amount: number | string | undefined | null) => formatPrice(amount, storeCurrency),
    [storeCurrency],
  );

  return (
    <CMSContext.Provider
      value={{
        merchantData,
        setMerchantData,
        stores,
        activeStore,
        switchActiveStore,
        createNewStore,
        refreshStores,
        isCreateStoreModalOpen,
        setIsCreateStoreModalOpen,
        products,
        setProducts,
        categories,
        setCategories,
        orders,
        setOrders,
        stats,
        setStats,
        isLoading,
        setIsLoading,
        fetchDashboardDetails,
        isSuspended,
        storeStatus,
        setStoreStatus,
        setActiveStore,
        updateActiveStoreStatus,
        isCheckingStatus,
        refreshStoreStatus,
        isGoLiveModalOpen,
        setIsGoLiveModalOpen,
        isProductModalOpen,
        setIsProductModalOpen,
        editingProduct,
        setEditingProduct,
        openAddProductModal,
        openEditProductModal,
        currency: storeCurrency,
        currencySymbol,
        formatCurrency,
        handleLogout,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileSidebarOpen,
        setMobileSidebarOpen,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMSContext = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMSContext must be used within a CMSProvider');
  }
  return context;
};

export const useCMS = useCMSContext;
