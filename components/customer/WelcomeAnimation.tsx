'use client';

import { useEffect, useState } from 'react';

const STEPS = [
  { emoji: '♻️', title: 'Sell your scrap', color: '#0ea5e9' },
  { emoji: '🚛', title: 'Free pickup at door', color: '#22c55e' },
  { emoji: '💰', title: 'Get paid instantly', color: '#f59e0b' },
];

export default function WelcomeAnimation() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem('welcome_seen');
    if (seen) { setDismissed(true); return; }

    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setVisible(false);
            setTimeout(() => {
              setDismissed(true);
              sessionStorage.setItem('welcome_seen', '1');
            }, 500);
          }, 1200);
          return s;
        }
        return s + 1;
      });
    }, 900);

    return () => clearInterval(interval);
  }, []);

  if (dismissed) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9990, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(10px)', transition: 'opacity 0.5s ease', opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }}>
      <div style={{ textAlign: 'center', maxWidth: '320px', padding: '2rem 1.5rem', animation: 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', boxShadow: '0 0 40px rgba(14,165,233,0.4)', animation: 'float 2s ease-in-out infinite' }}>
          {STEPS[step].emoji}
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginBottom: '8px', transition: 'all 0.3s ease' }}>
          {STEPS[step].title}
        </h2>

        <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)', marginBottom: '28px' }}>
          Angel Waste Paper Mart — Thazhambur
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
          {STEPS.map((_, i) => (
            <div key={i} style={{ height: '4px', borderRadius: '999px', transition: 'all 0.4s ease', background: i === step ? STEPS[step].color : 'rgba(255,255,255,0.2)', width: i === step ? '28px' : '8px' }} />
          ))}
        </div>

        <button onClick={() => { setVisible(false); setTimeout(() => { setDismissed(true); sessionStorage.setItem('welcome_seen', '1'); }, 500); }} style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '999px', padding: '8px 20px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s ease' }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.2)'; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)'; }}>
          Skip →
        </button>
      </div>
    </div>
  );
}