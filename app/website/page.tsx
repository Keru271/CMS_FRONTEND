'use client';

import React from 'react';
import { WebsiteBuilderStudio } from '@/src/components/cms/WebsiteBuilderStudio';
import { ProtectedRoute } from '@/src/components/auth/ProtectedRoute';

export default function StandaloneWebsiteBuilderPage() {
  return (
    <ProtectedRoute>
      <div className="w-screen h-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
        <WebsiteBuilderStudio />
      </div>
    </ProtectedRoute>
  );
}
