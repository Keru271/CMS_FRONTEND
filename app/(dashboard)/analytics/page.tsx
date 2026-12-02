'use client';

import React, { useState } from 'react';
import { AiAnalyticsStudio } from '@/src/components/cms/AiAnalyticsStudio';
import { ConversionDashboardPanel } from '@/src/components/cms/ConversionDashboardPanel';

export default function AnalyticsPage() {
  const [tab, setTab] = useState<'conversion' | 'ai'>('conversion');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setTab('conversion')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'conversion'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          Conversion &amp; Funnel
        </button>
        <button
          type="button"
          onClick={() => setTab('ai')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'ai'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          AI Analytics Studio
        </button>
      </div>

      {tab === 'conversion' ? <ConversionDashboardPanel /> : <AiAnalyticsStudio />}
    </div>
  );
}
