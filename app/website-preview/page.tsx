'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { LiveStorefrontPreview } from '@/src/components/cms/LiveStorefrontPreview';

function PreviewContent() {
  const searchParams = useSearchParams();
  const pageSlug = searchParams.get('page') || '/';
  const storeId = searchParams.get('storeId') || undefined;

  return <LiveStorefrontPreview pageSlug={pageSlug} storeIdParam={storeId} />;
}

export default function WebsitePreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-xs text-slate-500">
          Loading Storefront Preview...
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
