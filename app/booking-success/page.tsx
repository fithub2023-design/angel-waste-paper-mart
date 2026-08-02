'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { COMPANY_CONFIG } from '@/lib/config';

function SuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id') ?? '-';
  const businessWhatsapp =  COMPANY_CONFIG.whatsapp;
  const waText = 'Hi, I just booked a scrap pickup with Angel Waste Paper Mart. My booking ID is ' + bookingId + '.';
  const waUrl = 'https://wa.me/' + businessWhatsapp + '?text=' + encodeURIComponent(waText);

  return (
    <div className="customer-page">
      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem 1rem 2rem', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg,#22c55e,#16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" width="32" height="32"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>

        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Pickup Scheduled!</h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '20px' }}>We will see you soon at your doorstep</p>

        <div className="fresh-card" style={{ padding: '1.25rem', marginBottom: '16px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Your Booking ID</p>
          <p style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', letterSpacing: '0.04em' }}>{bookingId}</p>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '20px', lineHeight: 1.6 }}>
          Keep this ID handy. Our team will contact you before pickup to confirm timing.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-green" style={{ textDecoration: 'none' }}>
            Send Confirmation on WhatsApp
          </a>
          <Link href="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
            Back to Home
          </Link>
        </div>

        <div className="fresh-card" style={{ padding: '1.25rem', textAlign: 'left', background: 'linear-gradient(135deg, rgba(124,58,237,0.06), rgba(14,165,233,0.06))' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ fontSize: '1.5rem' }}>🛍️</span>
            <div>
              <p style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem', margin: 0 }}>Looking for affordable used products?</p>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Quality second-hand items at great prices</p>
            </div>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#475569', lineHeight: 1.6, marginBottom: '12px' }}>
            While you wait for your pickup, check out our collection of refurbished electronics, furniture, and more — all at unbeatable prices!
          </p>
          <Link href="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', textDecoration: 'none', padding: '10px 20px', borderRadius: '12px', fontSize: '0.875rem', fontWeight: 700, boxShadow: '0 4px 14px rgba(124,58,237,0.3)' }}>
            Browse Used Products
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={<div className="customer-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#94a3b8' }}>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}