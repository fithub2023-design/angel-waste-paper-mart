'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import BillingForm from '@/components/admin/BillingForm';

function BillingNewContent() {
  const searchParams = useSearchParams();
  const prefillName    = searchParams.get('name')    || '';
  const prefillMobile  = searchParams.get('mobile')  || '';
  const prefillAddress = searchParams.get('address') || '';
  return <BillingForm prefillName={prefillName} prefillMobile={prefillMobile} prefillAddress={prefillAddress} />;
}

export default function NewBillingPage() {
  return (
    <div style={{ maxWidth: '900px' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Create New Bill</h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>Add scrap items and generate an invoice</p>
      <Suspense fallback={<div style={{ color: '#94a3b8' }}>Loading...</div>}>
        <BillingNewContent />
      </Suspense>
    </div>
  );
}