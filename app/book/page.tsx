'use client';

import { useEffect, useState } from 'react';
import BookingForm from '@/components/customer/BookingForm';
import InfoBanner from '@/components/customer/InfoBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import PopupBanner from '@/components/customer/PopupBanner';
import Link from 'next/link';

const TRUST = [
  { icon: '⚡', text: 'Fast Pickup' },
  { icon: '💰', text: 'Cash on Spot' },
  { icon: '🔒', text: 'OTP Verified' },
 // { icon: '🌿', text: 'Since 2013' },
];

export default function BookPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(170deg,#f0f9ff 0%,#ffffff 55%,#f0fdf4 100%)', position: 'relative', overflowX: 'hidden' }}>
      <div style={{ position: 'fixed', top: '-100px', right: '-100px', width: '450px', height: '450px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(14,165,233,0.08) 0%,transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-80px', left: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(34,197,94,0.07) 0%,transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <InfoBanner page="book" />

        <div style={{ maxWidth: '580px', margin: '0 auto', padding: '1.25rem 1rem 0' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none', marginBottom: '1.5rem', opacity: 0.85 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Home
          </Link>

          <div style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)', transition: 'all 0.5s cubic-bezier(0.16,1,0.3,1)', marginBottom: '1.5rem' }}>
         {   /*<div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '999px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', marginBottom: '12px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'float 1.5s ease-in-out infinite' }} />
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', letterSpacing: '0.06em' }}>PICKUP AVAILABLE TODAY</span>
            </div>  */}

            <h1 style={{ fontSize: 'clamp(1.6rem,5.5vw,2.2rem)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: '6px' }}>
              Book Your Free
              <span style={{ display: 'block', background: 'linear-gradient(135deg,#0ea5e9,#22c55e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Scrap Pickup</span>
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '16px' }}>
              In &amp; around <strong style={{ color: '#0f172a' }}>Thazhambur</strong> · 2 min to schedule
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {TRUST.map(({ icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '999px', background: '#fff', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <span style={{ fontSize: '0.85rem' }}>{icon}</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(24px)', transition: 'all 0.6s cubic-bezier(0.16,1,0.3,1) 0.1s' }}>
          <BookingForm />
        </div>
      </div>

      <FloatingButtons page="book" />
      <PopupBanner page="book" />
    </div>
  );
}