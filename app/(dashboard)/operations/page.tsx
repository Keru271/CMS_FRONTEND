import React from 'react';
import { Metadata } from 'next';
import { OperationsCenterStudio } from '@/src/components/cms/OperationsCenterStudio';

export const metadata: Metadata = {
  title: 'Managed Operations & Backups | miordr',
  description: 'Store health, deployment rollback, tenant-scoped backups, and audit logs.',
};

export default function OperationsPage() {
  return <OperationsCenterStudio />;
}
