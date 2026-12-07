'use client';

import React, { Suspense } from 'react';
import { useCMSContext } from '@/src/context/CMSContext';
import { StoreSetup } from '@/src/components/cms/StoreSetup';
import { StoreSetupData } from '@/src/types';

function StoreSetupContent() {
  const { merchantData, setMerchantData, activeStore, setActiveStore, refreshStores } = useCMSContext();

  const handleSaved = (updated: StoreSetupData) => {
    if (activeStore) {
      setActiveStore({
        ...activeStore,
        name: updated.name || activeStore.name,
        slug: updated.slug || activeStore.slug,
        currency: updated.currency || activeStore.currency,
        description: updated.description ?? activeStore.description,
        storeUrl: updated.storeUrl ?? null,
        customDomain: updated.customDomain ?? activeStore.customDomain,
        domainStatus: updated.domainStatus ?? activeStore.domainStatus,
        activeTemplateSlug: updated.activeTemplateSlug ?? activeStore.activeTemplateSlug,
      });
    }
    void refreshStores().catch(() => {});

    if (merchantData) {
      setMerchantData({
        ...merchantData,
        store: {
          id: merchantData.store?.id || undefined,
          slug: updated.slug || merchantData.store?.slug || 'store',
          storeName: updated.name,
          currency: updated.currency,
          tagline: updated.description || merchantData.store?.tagline || 'Official Store',
          category: merchantData.store?.category || 'General',
          status: merchantData.store?.status || 'ACTIVE',
          supportEmail: updated.contactEmail || merchantData.store?.supportEmail || '',
          supportPhone: updated.contactPhone || merchantData.store?.supportPhone || '',
          storeUrl: updated.storeUrl ?? null,
          customDomain: updated.customDomain ?? merchantData.store?.customDomain ?? null,
          activeTemplateSlug: updated.activeTemplateSlug || merchantData.store?.activeTemplateSlug,
        },
        ...(updated.activeTemplateSlug ? {
          selectedTemplate: {
            ...merchantData.selectedTemplate,
            id: updated.activeTemplateSlug,
            slug: updated.activeTemplateSlug,
          } as any,
        } : {}),
      });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <StoreSetup onSaved={handleSaved} />
    </div>
  );
}

export default function StoreSetupPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-20 bg-white rounded-2xl border border-[#cbd5e0]" />
          <div className="h-96 bg-white rounded-2xl border border-[#cbd5e0]" />
        </div>
      }
    >
      <StoreSetupContent />
    </Suspense>
  );
}

