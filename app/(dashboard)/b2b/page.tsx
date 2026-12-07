import React from 'react';
import { Metadata } from 'next';
import { B2BStudio } from '@/src/components/cms/B2BStudio';

export const metadata: Metadata = {
  title: 'B2B & Wholesale Commerce | miordr',
  description: 'Manage company accounts, buyer roles, price lists, and purchase orders.',
};

export default function B2BPage() {
  return <B2BStudio />;
}
