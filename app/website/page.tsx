'use client';

import React from 'react';
import { WebsiteBuilderStudio } from '@/src/components/cms/WebsiteBuilderStudio';
import { ProtectedRoute } from '@/src/components/auth/ProtectedRoute';
import { CMSProvider } from '@/src/context/CMSContext';

export default function StandaloneWebsiteBuilderPage() {
  return (
    <ProtectedRoute>
      <CMSProvider>
        <div className="w-screen h-screen overflow-y-auto bg-slate-50 text-slate-900 font-sans">
          <WebsiteBuilderStudio />
        </div>
      </CMSProvider>
    </ProtectedRoute>
  );
}
