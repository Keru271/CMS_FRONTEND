'use client';

import React from 'react';
import { OrderStudio } from '@/src/components/cms/OrderStudio';
import { CoreCommerceControlsPanel } from '@/src/components/cms/CoreCommerceControlsPanel';

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <CoreCommerceControlsPanel />
      <OrderStudio />
    </div>
  );
}
