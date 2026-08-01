'use client';

import { useState, useEffect, useRef } from 'react';

type OTPModalProps = { mobile: string; onVerified: () => void; onClose: () => void };

export default function OTPModal({ mobile, onVerified, onClose }: OTPModalProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { setCanResend(true); clearInterval(timer); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputs.current[index - 1]?.focus();
  }

  async function handleVerify() {
    const code = otp.join('');
    if (code.length !== 6) { setError('Enter 6-digit OTP'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp: code }),
      });
      if (res.ok) {
        onVerified();
      } else {
        const d = await res.json();
        setError(d.error || 'Invalid OTP. Please try again.');
      }
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setCanResend(false);
    setCountdown(60);
    try {
      await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile }),
      });
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) { setCanResend(true); clearInterval(timer); return 0; }
          return c - 1;
        });
      }, 1000);
    } catch {
      setError('Failed to resend OTP');
      setCanResend(true);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(8px)' }}>
      <div style={{ background: '#fff', borderRadius: '1.5rem', padding: '2rem', width: '100%', maxWidth: '380px', boxShadow: '0 24px 80px rgba(0,0,0,0.2)', animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Verify OTP</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8', lineHeight: 1, padding: '0 4px' }}>&times;</button>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>
          6-digit code sent to <strong style={{ color: '#0f172a' }}>+91 {mobile}</strong>
        </p>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '1rem' }}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              style={{ width: '48px', height: '56px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 700, border: digit ? '2px solid #0ea5e9' : '2px solid #e2e8f0', borderRadius: '12px', outline: 'none', background: digit ? '#f0f9ff' : '#fff', color: '#0f172a', transition: 'all 0.15s ease', fontFamily: 'inherit' }}
            />
          ))}
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '10px 14px', color: '#dc2626', fontSize: '0.8rem', marginBottom: '1rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <button
          onClick={handleVerify}
          disabled={loading || otp.join('').length !== 6}
          className="btn-green"
          style={{ marginBottom: '12px', opacity: (loading || otp.join('').length !== 6) ? 0.5 : 1 }}
        >
          {loading ? 'Verifying...' : 'Verify & Continue'}
        </button>

        <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8' }}>
          {canResend ? (
            <button onClick={handleResend} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0ea5e9', fontWeight: 600, fontSize: '0.8rem' }}>
              Resend OTP
            </button>
          ) : (
            <span>Resend OTP in <strong style={{ color: '#0ea5e9' }}>{countdown}s</strong></span>
          )}
        </div>
      </div>
    </div>
  );
}