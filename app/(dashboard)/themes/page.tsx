'use client';

import React from 'react';
import { ThemeManager } from '@/src/components/cms/ThemeManager';
import { ThemePortabilityPanel } from '@/src/components/cms/ThemePortabilityPanel';

export default function ThemesPage() {
  return (
    <div className="space-y-6">
      <ThemeManager />
      <div className="max-w-7xl mx-auto px-6 pb-8">
        <ThemePortabilityPanel />
      </div>
    </div>
  );
}
