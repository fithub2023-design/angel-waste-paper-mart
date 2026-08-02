'use client';

import BookingForm from '@/components/customer/BookingForm';
import InfoBanner from '@/components/customer/InfoBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import PopupBanner from '@/components/customer/PopupBanner';
 import Link from 'next/link';

export default function BookPage() {
  return (
    
    <div className="customer-page">
      <InfoBanner page="book" />
      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '1rem 1rem 0' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Back to Home
        </Link>
      </div>
      <BookingForm />
      <FloatingButtons />
      <PopupBanner page="book" />
    </div>
  );
}