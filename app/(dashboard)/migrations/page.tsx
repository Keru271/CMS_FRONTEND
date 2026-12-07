import React from 'react';
import { Metadata } from 'next';
import { MigrationCenterStudio } from '@/src/components/cms/MigrationCenterStudio';

export const metadata: Metadata = {
  title: 'Migration & Portability Center | miordr',
  description: 'Import stores from Shopify, WooCommerce, Wix, or CSV and manage SEO URL redirects.',
};

export default function MigrationsPage() {
  return <MigrationCenterStudio />;
}
