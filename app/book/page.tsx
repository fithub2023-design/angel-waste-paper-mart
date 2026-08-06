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

      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '1.5rem 1rem 0' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none', marginBottom: '1.25rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Back to Home
        </Link>

        <div style={{ marginBottom: '0.5rem' }}>
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#0ea5e9', marginBottom: '4px' }}>Angel Waste Paper Mart</p>
          <h1 style={{ fontSize: 'clamp(1.4rem, 5vw, 2rem)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: '4px' }}>Book a Pickup</h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>In and around Thazhambur — free doorstep service</p>
        </div>
      </div>

      <BookingForm />
      <FloatingButtons page="book" />
      <PopupBanner page="book" />
    </div>
  );
}