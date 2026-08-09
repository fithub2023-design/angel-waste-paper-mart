'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import OTPModal from './OTPModal';
import DatePicker from './DatePicker';

const SCRAP_OPTIONS = ['Iron', 'Paper', 'Books', 'Notebook', 'Color Paper', 'Cardboard', 'Plastic', 'Wire', 'Brass', 'Copper', 'E-Waste'];

const FIELD_STYLE: React.CSSProperties = {
  background: '#fff',
  border: '1.5px solid #e8eef4',
  borderRadius: '14px',
  padding: '13px 16px',
  fontSize: '1rem',
  color: '#0f172a',
  width: '100%',
  fontFamily: 'inherit',
  outline: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
  boxSizing: 'border-box' as const,
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 700,
  color: '#374151',
  marginBottom: '6px',
  letterSpacing: '0.01em',
};

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label style={LABEL_STYLE}>{label}</label>
      {children}
      {hint && <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>{hint}</p>}
    </div>
  );
}

function FocusInput({ type = 'text', value, onChange, placeholder, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ ...FIELD_STYLE, borderColor: focused ? '#0ea5e9' : '#e8eef4', boxShadow: focused ? '0 0 0 3px rgba(14,165,233,0.1)' : 'none', background: focused ? '#f8fcff' : '#fff' }}
      {...rest}
    />
  );
}

function FocusTextarea({ value, onChange, placeholder, rows = 2 }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      value={value as string}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ ...FIELD_STYLE, resize: 'vertical', borderColor: focused ? '#0ea5e9' : '#e8eef4', boxShadow: focused ? '0 0 0 3px rgba(14,165,233,0.1)' : 'none', background: focused ? '#f8fcff' : '#fff' }}
    />
  );
}

export default function BookingForm() {
  const router = useRouter();

  const [availableSlots,  setAvailableSlots]  = useState<string[]>([]);
  const [blockedDates,    setBlockedDates]    = useState<string[]>([]);
  const [allowedPincodes, setAllowedPincodes] = useState<{ code: string; area: string }[]>([]);
  const [customerName,    setCustomerName]    = useState('');
  const [mobile,          setMobile]          = useState('');
  const [address,         setAddress]         = useState('');
  const [landmark,        setLandmark]        = useState('');
  const [pincode,         setPincode]         = useState('');
  const [pincodeSearch,   setPincodeSearch]   = useState('');
  const [showPinDrop,     setShowPinDrop]     = useState(false);
  const [scrapTypes,      setScrapTypes]      = useState<string[]>([]);
  const [customType,      setCustomType]      = useState('');
  const [showCustom,      setShowCustom]      = useState(false);
  const [preferredDate,   setPreferredDate]   = useState('');
  const [timeSlot,        setTimeSlot]        = useState('');
  const [notes,           setNotes]           = useState('');
  const [showOtp,         setShowOtp]         = useState(false);
  const [otpSending,      setOtpSending]      = useState(false);
  const [submitting,      setSubmitting]      = useState(false);
  const [error,           setError]           = useState('');
  const [mobileFocused,   setMobileFocused]   = useState(false);
  const pinRef = useRef<HTMLDivElement>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [sRes, dRes, pRes] = await Promise.all([fetch('/api/slots'), fetch('/api/blocked-dates'), fetch('/api/admin/pincodes')]);
        const [sData, dData, pData] = await Promise.all([sRes.json(), dRes.json(), pRes.json()]);
        if (isMounted) {
          setAvailableSlots((sData.slots || []).filter((s: { is_active: boolean }) => s.is_active).map((s: { slot_label: string }) => s.slot_label));
          setBlockedDates((dData.dates || []).map((d: { blocked_date: string }) => d.blocked_date));
          setAllowedPincodes(pData.pincodes || []);
        }
      } catch {
        if (isMounted) setAvailableSlots(['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM']);
      }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (pinRef.current && !pinRef.current.contains(e.target as Node)) setShowPinDrop(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function getAvailableSlots() {
    if (preferredDate !== todayStr) return availableSlots;
    const cur = new Date().getHours() + new Date().getMinutes() / 60;
    const START: Record<string, number> = { '9:00 AM - 11:00 AM': 9, '11:00 AM - 1:00 PM': 11, '2:00 PM - 4:00 PM': 14, '4:00 PM - 6:00 PM': 16 };
    return availableSlots.filter((s) => (START[s] ?? 99) > cur + 0.5);
  }

  function toggleScrap(type: string) {
    setScrapTypes((prev) => prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]);
  }

  function addCustomType() {
    const t = customType.trim();
    if (t && !scrapTypes.includes(t)) setScrapTypes((p) => [...p, t]);
    setCustomType(''); setShowCustom(false);
  }

  async function validate(): Promise<string | null> {
    if (!customerName.trim()) return 'Please enter your name';
    if (!/^[6-9]\d{9}$/.test(mobile)) return 'Enter a valid 10-digit mobile number';
    if (!address.trim()) return 'Please enter your address';
    if (allowedPincodes.length > 0) {
      if (!pincode) return 'Please select your service area / pincode';
      if (!allowedPincodes.find((p) => p.code === pincode)) return 'Sorry, we do not service this pincode.';
    }
    if (scrapTypes.length === 0) return 'Select at least one scrap type';
    if (!preferredDate) return 'Select a pickup date';
    if (!timeSlot) return 'Select a time slot';
    return null;
  }

  async function handleSendOtp() {
    const err = await validate();
    if (err) { setError(err); return; }
    setError(''); setOtpSending(true);
    try {
      const res = await fetch('/api/otp/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mobile }) });
      if (res.ok) setShowOtp(true);
      else { const d = await res.json(); setError(d.error || 'Failed to send OTP'); }
    } catch { setError('Something went wrong.'); }
    finally { setOtpSending(false); }
  }

  async function handleOtpVerified() {
    setShowOtp(false); setSubmitting(true); setError('');
    try {
      const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customerName, mobile, address, landmark, pincode, scrapTypes, preferredDate, timeSlot, notes }) });
      const d = await res.json();
      if (res.ok && d.booking) router.push('/booking-success?id=' + d.booking.booking_id);
      else setError(d.error || 'Failed to create booking.');
    } catch { setError('Something went wrong.'); }
    finally { setSubmitting(false); }
  }

  const selectedArea = allowedPincodes.find((p) => p.code === pincode)?.area;
  const filteredPins = allowedPincodes.filter((p) => !pincodeSearch || p.code.includes(pincodeSearch) || p.area.toLowerCase().includes(pincodeSearch.toLowerCase()));
  const slots = getAvailableSlots();

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto', padding: '0 1rem 4rem' }}>
      <div style={{ background: '#fff', borderRadius: '24px', boxShadow: '0 4px 40px rgba(14,165,233,0.08), 0 1px 8px rgba(0,0,0,0.06)', border: '1px solid rgba(14,165,233,0.1)', overflow: 'hidden' }}>

        <div style={{ background: 'linear-gradient(135deg,#0ea5e9 0%,#0284c7 100%)', padding: '20px 24px 18px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-30px', left: '30%', width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px', letterSpacing: '0.05em' }}>ANGEL WASTE PAPER MART</p>
            <p style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 800, marginBottom: '0' }}>Schedule a Pickup</p>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.8rem', marginTop: '2px' }}>Fill the form · Get OTP · We arrive at your door</p>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '11px 14px', color: '#dc2626', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>⚠</span> {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {allowedPincodes.length > 0 && (
              <Field label="Service Area">
                <div ref={pinRef} style={{ position: 'relative' }}>
                  {pincode ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', borderRadius: '14px', background: 'linear-gradient(135deg,rgba(34,197,94,0.06),rgba(16,185,129,0.04))', border: '1.5px solid rgba(34,197,94,0.35)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem' }}>✅</span>
                        <div>
                          <p style={{ fontWeight: 700, color: '#15803d', fontSize: '0.9rem', margin: 0 }}>{pincode}{selectedArea ? ' — ' + selectedArea : ''}</p>
                          <p style={{ fontSize: '0.72rem', color: '#22c55e', margin: 0 }}>We service your area</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => { setPincode(''); setPincodeSearch(''); }} style={{ background: 'rgba(34,197,94,0.1)', border: 'none', cursor: 'pointer', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem', padding: '4px 10px', borderRadius: '8px', fontFamily: 'inherit' }}>
                        Change
                      </button>
                    </div>
                  ) : (
                    <>
                      <FocusInput value={pincodeSearch} onChange={(e) => { setPincodeSearch(e.target.value); setShowPinDrop(true); }} onFocus={() => setShowPinDrop(true)} placeholder="Search by pincode or area name" />
                      {showPinDrop && (
                        <div style={{ position: 'absolute', zIndex: 50, top: 'calc(100% + 6px)', left: 0, right: 0, background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 12px 40px rgba(0,0,0,0.12)', maxHeight: '220px', overflowY: 'auto', animation: 'slideDown 0.2s ease both' }}>
                          {filteredPins.length === 0 ? (
                            <div style={{ padding: '16px', fontSize: '0.875rem', color: '#ef4444', textAlign: 'center' }}>Not in our service area — call us</div>
                          ) : filteredPins.map((p) => (
                            <button key={p.code} type="button" onClick={() => { setPincode(p.code); setPincodeSearch(''); setShowPinDrop(false); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '13px 16px', border: 'none', borderBottom: '1px solid #f8fafc', background: 'none', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'inherit', transition: 'background 0.15s' }} onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#f0f9ff'; }} onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}>
                              <span style={{ fontWeight: 700, color: '#0f172a' }}>{p.code}</span>
                              <span style={{ color: '#64748b', fontSize: '0.82rem', background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>{p.area}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </Field>
            )}

            <div style={{ height: '1px', background: 'linear-gradient(90deg,transparent,#e2e8f0,transparent)' }} />

            <Field label="Your Name">
              <FocusInput value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" />
            </Field>

            <Field label="Mobile Number">
              <div style={{ display: 'flex', border: '1.5px solid ' + (mobileFocused ? '#0ea5e9' : '#e8eef4'), borderRadius: '14px', overflow: 'hidden', background: mobileFocused ? '#f8fcff' : '#fff', boxShadow: mobileFocused ? '0 0 0 3px rgba(14,165,233,0.1)' : 'none', transition: 'all 0.2s ease' }}>
                <span style={{ padding: '13px 14px', background: '#f8fafc', color: '#64748b', borderRight: '1.5px solid #e8eef4', fontSize: '0.95rem', fontWeight: 600, flexShrink: 0, display: 'flex', alignItems: 'center' }}>+91</span>
                <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit number" onFocus={() => setMobileFocused(true)} onBlur={() => setMobileFocused(false)} style={{ flex: 1, padding: '13px 16px', border: 'none', outline: 'none', fontSize: '1rem', color: '#0f172a', background: 'transparent', fontFamily: 'inherit' }} />
                {mobile.length === 10 && <span style={{ padding: '0 14px', display: 'flex', alignItems: 'center', color: '#22c55e', fontSize: '1.1rem' }}>✓</span>}
              </div>
            </Field>

            <Field label="Address">
              <FocusTextarea value={address} onChange={(e) => setAddress((e.target as HTMLTextAreaElement).value)} placeholder="House no, street, area, city" rows={2} />
            </Field>

            <Field label="Landmark" hint="Optional — helps us find you faster">
              <FocusInput value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near school, temple, bus stop..." />
            </Field>

            <div style={{ height: '1px', background: 'linear-gradient(90deg,transparent,#e2e8f0,transparent)' }} />

            <Field label="What scrap do you have?">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '2px' }}>
                {SCRAP_OPTIONS.map((type) => {
                  const sel = scrapTypes.includes(type);
                  return (
                    <button key={type} type="button" onClick={() => toggleScrap(type)} style={{ padding: '8px 14px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600, border: sel ? 'none' : '1.5px solid #e2e8f0', background: sel ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#fff', color: sel ? '#fff' : '#475569', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)', boxShadow: sel ? '0 4px 12px rgba(14,165,233,0.3)' : '0 1px 3px rgba(0,0,0,0.05)', transform: sel ? 'scale(1.05)' : 'scale(1)' }}>
                      {type}
                    </button>
                  );
                })}
                {scrapTypes.filter((t) => !SCRAP_OPTIONS.includes(t)).map((t) => (
                  <button key={t} type="button" onClick={() => toggleScrap(t)} style={{ padding: '8px 14px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600, border: 'none', background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: '#fff', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 12px rgba(14,165,233,0.3)', transform: 'scale(1.05)' }}>
                    {t}
                  </button>
                ))}
                {!showCustom && (
                  <button type="button" onClick={() => setShowCustom(true)} style={{ padding: '8px 14px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600, border: '1.5px dashed #cbd5e1', background: 'transparent', color: '#64748b', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s ease' }}>
                    + Other
                  </button>
                )}
              </div>
              {showCustom && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <FocusInput value={customType} onChange={(e) => setCustomType(e.target.value)} placeholder="Enter scrap type" onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter') addCustomType(); }} />
                  <button type="button" onClick={addCustomType} style={{ background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: '#fff', border: 'none', borderRadius: '12px', padding: '0 18px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>Add</button>
                </div>
              )}
              {scrapTypes.length > 0 && (
                <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '10px', background: 'rgba(14,165,233,0.05)', border: '1px solid rgba(14,165,233,0.1)', fontSize: '0.75rem', color: '#0284c7', fontWeight: 600 }}>
                  ✓ {scrapTypes.length} type{scrapTypes.length > 1 ? 's' : ''} selected — {scrapTypes.join(', ')}
                </div>
              )}
            </Field>

            <div style={{ height: '1px', background: 'linear-gradient(90deg,transparent,#e2e8f0,transparent)' }} />

            <Field label="Pickup Date">
              <DatePicker value={preferredDate} onChange={(date) => { setPreferredDate(date); setError(''); setTimeSlot(''); }} blockedDates={blockedDates} minDate={todayStr} />
            </Field>

            <Field label="Time Slot">
              {!preferredDate ? (
                <div style={{ padding: '13px 16px', borderRadius: '14px', border: '1.5px solid #e8eef4', background: '#f8fafc', color: '#94a3b8', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1rem' }}>📅</span> Select a date first
                </div>
              ) : slots.length === 0 ? (
                <div style={{ padding: '13px 16px', borderRadius: '14px', border: '1.5px solid #fed7aa', background: '#fff7ed', color: '#c2410c', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>⚠</span> No slots left for this date — pick another
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '8px' }}>
                  {slots.map((slot) => {
                    const sel = timeSlot === slot;
                    return (
                      <button key={slot} type="button" onClick={() => setTimeSlot(slot)} style={{ padding: '13px 10px', borderRadius: '14px', border: sel ? 'none' : '1.5px solid #e2e8f0', background: sel ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#fff', color: sel ? '#fff' : '#475569', fontWeight: sel ? 700 : 500, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)', boxShadow: sel ? '0 4px 16px rgba(14,165,233,0.35)' : '0 1px 3px rgba(0,0,0,0.05)', transform: sel ? 'scale(1.03)' : 'scale(1)', textAlign: 'center' }}>
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </Field>

            <Field label="Notes" hint="Optional">
              <FocusTextarea value={notes} onChange={(e) => setNotes((e.target as HTMLTextAreaElement).value)} placeholder="Anything we should know?" rows={2} />
            </Field>

            <div style={{ paddingTop: '4px' }}>
              <button onClick={handleSendOtp} disabled={otpSending || submitting} style={{ width: '100%', padding: '16px', borderRadius: '16px', border: 'none', background: otpSending || submitting ? '#94a3b8' : 'linear-gradient(135deg,#22c55e 0%,#16a34a 100%)', color: '#fff', fontSize: '1.05rem', fontWeight: 800, cursor: otpSending || submitting ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.25s ease', boxShadow: otpSending || submitting ? 'none' : '0 6px 24px rgba(22,163,74,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', letterSpacing: '0.01em' }}>
                {otpSending ? (
                  <><span style={{ animation: 'float 1s ease-in-out infinite' }}>📱</span> Sending OTP...</>
                ) : submitting ? (
                  <><span style={{ animation: 'float 1s ease-in-out infinite' }}>⏳</span> Booking...</>
                ) : (
                  <><span>🔒</span> Verify &amp; Book Pickup</>
                )}
              </button>
              <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#94a3b8', marginTop: '10px' }}>
                We send a 6-digit OTP to verify your mobile number
              </p>
            </div>

          </div>
        </div>

        <div style={{ background: '#f8fafc', borderTop: '1px solid #f1f5f9', padding: '14px 24px', display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
          {[['⚡', 'Fast pickup'], ['💰', 'Cash on spot'], ['🔒', 'Secure & verified'], ['♻️', 'Eco-friendly']].map(([icon, text]) => (
            <span key={text} style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>{icon}</span>{text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}