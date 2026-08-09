'use client';

import { useEffect, useState, useRef } from 'react';

function CountUp({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || target === 0) return;
    done.current = true;
    const start = Date.now();
    const timer = setInterval(() => {
      const p = Math.min((Date.now() - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <>{count.toLocaleString('en-IN')}</>;
}

export default function StatsBar() {
  const [bookings,  setBookings]  = useState(0);
  const [customers, setCustomers] = useState(0);
  const [loaded,    setLoaded]    = useState(false);
  const [showMeter, setShowMeter] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/stats').then((r) => r.json()).then((d) => {
      if (isMounted) {
        setBookings(d.bookings   || 0);
        setCustomers(d.customers || 0);
        setLoaded(true);
      }
    });
    return () => { isMounted = false; };
  }, []);

  if (!loaded) return null;

  const displayBookings  = Math.max(50, bookings);
  const displayCustomers = Math.max(50, customers);
  const fill = Math.min(100, Math.round((bookings / 500) * 100));

  return (
    <section style={{ padding: '0 1rem 3.5rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <span className="section-label">Our Impact</span>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>Trusted by our community</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        {[
          { value: displayBookings,  label: 'Pickups Completed', icon: '📦', color: '#0ea5e9', delay: '0s' },
          { value: displayCustomers, label: 'Happy Customers',   icon: '🤝', color: '#22c55e', delay: '0.8s' },
        ].map(({ value, label, icon, color, delay }) => (
          <div key={label} className="fresh-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px', display: 'inline-block', animation: 'float 3s ease-in-out infinite', animationDelay: delay }}>{icon}</div>
            <p style={{ fontSize: 'clamp(1.6rem,4vw,2.25rem)', fontWeight: 800, color, marginBottom: '4px' }}>
              <CountUp target={value} />+
            </p>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{label}</p>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <button
          onClick={() => setShowMeter(!showMeter)}
          style={{ fontSize: '0.75rem', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {/*showMeter ? 'Hide capacity meter' : 'Show monthly capacity' */}
        </button>
      </div>

      {showMeter && (
        <div className="fresh-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>Monthly pickup capacity</p>
            <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0ea5e9' }}>{bookings} / 500</p>
          </div>
          <div style={{ height: '10px', borderRadius: '999px', overflow: 'hidden', background: '#f1f5f9' }}>
            <div style={{ height: '100%', borderRadius: '999px', width: fill + '%', background: 'linear-gradient(90deg, #0ea5e9, #22c55e)', transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
          </div>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '6px' }}>{fill}% of monthly capacity booked</p>
        </div>
      )}
    </section>
  );
}