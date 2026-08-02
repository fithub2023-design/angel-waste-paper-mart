'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import OTPModal from './OTPModal';
import DatePicker from './DatePicker';

const SCRAP_OPTIONS = ['Iron', 'Paper', 'Books', 'Notebook', 'Color Paper', 'Cardboard', 'Plastic', 'Wire', 'Brass', 'Copper', 'E-Waste'];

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

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [sRes, dRes, pRes] = await Promise.all([
          fetch('/api/slots'),
          fetch('/api/blocked-dates'),
          fetch('/api/admin/pincodes'),
        ]);
        const [sData, dData, pData] = await Promise.all([sRes.json(), dRes.json(), pRes.json()]);
        if (isMounted) {
          setAvailableSlots((sData.slots || []).filter((s: { is_active: boolean }) => s.is_active).map((s: { slot_label: string }) => s.slot_label));
          setBlockedDates((dData.dates || []).map((d: { blocked_date: string }) => d.blocked_date));
          setAllowedPincodes(pData.pincodes || []);
        }
      } catch {
        if (isMounted) {
          setAvailableSlots(['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM']);
        }
      }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest('[data-pin]')) setShowPinDrop(false);
    }
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  function getAvailableSlots(): string[] {
    if (preferredDate !== todayStr) return availableSlots;
    const now = new Date();
    const cur = now.getHours() + now.getMinutes() / 60;
    const START: Record<string, number> = {
      '9:00 AM - 11:00 AM': 9,
      '11:00 AM - 1:00 PM': 11,
      '2:00 PM - 4:00 PM':  14,
      '4:00 PM - 6:00 PM':  16,
    };
    return availableSlots.filter((s) => (START[s] ?? 99) > cur + 0.5);
  }

  function toggleScrap(type: string) {
    setScrapTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : prev.concat([type])
    );
  }

  function addCustomType() {
    const t = customType.trim();
    if (t && !scrapTypes.includes(t)) setScrapTypes((p) => p.concat([t]));
    setCustomType('');
    setShowCustom(false);
  }

  async function validate(): Promise<string | null> {
    if (!customerName.trim())          return 'Please enter your name';
    if (!/^[6-9]\d{9}$/.test(mobile)) return 'Enter a valid 10-digit mobile number';
    if (!address.trim())               return 'Please enter your address';
    if (allowedPincodes.length > 0) {
      if (!pincode)                    return 'Please select your service area / pincode';
      if (!allowedPincodes.find((p) => p.code === pincode)) return 'Sorry, we do not currently service this pincode.';
    }
    if (scrapTypes.length === 0)       return 'Select at least one scrap type';
    if (!preferredDate)                return 'Select a pickup date';
    if (!timeSlot)                     return 'Select a time slot';
    return null;
  }

  async function handleSendOtp() {
    const err = await validate();
    if (err) { setError(err); return; }
    setError('');
    setOtpSending(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile }),
      });
      if (res.ok) {
        setShowOtp(true);
      } else {
        const d = await res.json();
        setError(d.error || 'Failed to send OTP');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setOtpSending(false);
    }
  }

  async function handleOtpVerified() {
    setShowOtp(false);
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, mobile, address, landmark, pincode, scrapTypes, preferredDate, timeSlot, notes }),
      });
      const d = await res.json();
      if (res.ok && d.booking) {
        router.push('/booking-success?id=' + d.booking.booking_id);
      } else {
        setError(d.error || 'Failed to create booking. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const selectedArea = allowedPincodes.find((p) => p.code === pincode)?.area;

  const filteredPins = allowedPincodes.filter(
    (p) => !pincodeSearch ||
      p.code.includes(pincodeSearch) ||
      p.area.toLowerCase().includes(pincodeSearch.toLowerCase())
  );

  const slots = getAvailableSlots();

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#374151',
    marginBottom: '6px',
  };

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Book a Pickup</h1>
      <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.95rem' }}>Fill in your details and we will come to your doorstep</p>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.875rem', padding: '12px 16px', color: '#dc2626', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {allowedPincodes.length > 0 && (
          <div data-pin style={{ position: 'relative' }}>
            <label style={labelStyle}>Service Area / Pincode</label>
            {pincode ? (
              <div className="pincode-confirmed">
                <div>
                  <p style={{ fontWeight: 700, color: '#15803d', fontSize: '0.9rem' }}>{pincode}{selectedArea ? ' — ' + selectedArea : ''}</p>
                  <p style={{ fontSize: '0.75rem', color: '#22c55e' }}>&#10003; We service your area</p>
                </div>
                <button type="button" onClick={() => { setPincode(''); setPincodeSearch(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0ea5e9', fontWeight: 600, fontSize: '0.8rem' }}>
                  Change
                </button>
              </div>
            ) : (
              <>
                <input type="text" value={pincodeSearch} onChange={(e) => { setPincodeSearch(e.target.value); setShowPinDrop(true); }} onFocus={() => setShowPinDrop(true)} placeholder="Search pincode or area name" className="fresh-input" />
                {showPinDrop && (
                  <div className="animate-slide-down" style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0, right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '0.875rem', boxShadow: '0 8px 30px rgba(0,0,0,0.1)', maxHeight: '200px', overflowY: 'auto' }}>
                    {filteredPins.length === 0 ? (
                      <div style={{ padding: '14px 16px', fontSize: '0.875rem', color: '#ef4444' }}>Not in our service area — call us to check</div>
                    ) : (
                      filteredPins.map((p) => (
                        <button key={p.code} type="button" onClick={() => { setPincode(p.code); setPincodeSearch(''); setShowPinDrop(false); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '12px 16px', border: 'none', borderBottom: '1px solid #f1f5f9', background: 'none', cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left', fontFamily: 'inherit' }} onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#f0f9ff'; }} onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{p.code}</span>
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{p.area}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div>
          <label style={labelStyle}>Your Name</label>
          <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" className="fresh-input" />
        </div>

        <div>
          <label style={labelStyle}>Mobile Number</label>
          <div style={{ display: 'flex', border: '1.5px solid #e2e8f0', borderRadius: '0.875rem', overflow: 'hidden', background: '#fff', transition: 'all 0.2s ease' }} onFocusCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#38bdf8'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 3px rgba(14,165,233,0.12)'; }} onBlurCapture={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}>
            <span style={{ padding: '0.875rem', background: '#f8fafc', color: '#94a3b8', borderRight: '1.5px solid #e2e8f0', fontSize: '0.95rem', flexShrink: 0 }}>+91</span>
            <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" style={{ flex: 1, padding: '0.875rem 1rem', border: 'none', outline: 'none', fontSize: '1rem', color: '#1e293b', background: 'transparent', fontFamily: 'inherit' }} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no, street, area, city" rows={2} className="fresh-textarea" />
        </div>

        <div>
          <label style={labelStyle}>Landmark (optional)</label>
          <input type="text" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near school, temple, bus stop..." className="fresh-input" />
        </div>

        <div>
          <label style={{ ...labelStyle, marginBottom: '10px' }}>Scrap Type (select all that apply)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {SCRAP_OPTIONS.map((type) => (
              <button key={type} type="button" onClick={() => toggleScrap(type)} className={'chip-fresh' + (scrapTypes.includes(type) ? ' selected' : '')}>
                {type}
              </button>
            ))}
            {scrapTypes.filter((t) => !SCRAP_OPTIONS.includes(t)).map((t) => (
              <button key={t} type="button" onClick={() => toggleScrap(t)} className="chip-fresh selected">{t}</button>
            ))}
            {!showCustom && (
              <button type="button" onClick={() => setShowCustom(true)} style={{ padding: '0.5rem 1rem', borderRadius: '999px', fontSize: '0.875rem', border: '1.5px dashed #94a3b8', background: 'transparent', color: '#64748b', cursor: 'pointer' }}>
                + Other
              </button>
            )}
          </div>
          {showCustom && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <input type="text" value={customType} onChange={(e) => setCustomType(e.target.value)} placeholder="Enter scrap type" className="fresh-input" style={{ flex: 1 }} onKeyDown={(e) => { if (e.key === 'Enter') addCustomType(); }} />
              <button type="button" onClick={addCustomType} className="btn-primary" style={{ padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem', width: 'auto' }}>Add</button>
            </div>
          )}
        </div>

        <div>
          <label style={labelStyle}>Pickup Date</label>
          <DatePicker value={preferredDate} onChange={(date) => { setPreferredDate(date); setError(''); setTimeSlot(''); }} blockedDates={blockedDates} minDate={todayStr} />
        </div>

        <div>
          <label style={labelStyle}>Time Slot</label>
          {!preferredDate ? (
            <div style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#94a3b8', fontSize: '0.9rem' }}>
              Select a pickup date first
            </div>
          ) : slots.length === 0 ? (
            <div style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #fed7aa', background: '#fff7ed', color: '#c2410c', fontSize: '0.875rem' }}>
              No slots available for this date. Please select another date.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {slots.map((slot) => (
                <button key={slot} type="button" onClick={() => setTimeSlot(slot)} className={'slot-btn' + (timeSlot === slot ? ' selected' : '')}>
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label style={labelStyle}>Notes (optional)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything else we should know?" rows={2} className="fresh-textarea" />
        </div>

        <button onClick={handleSendOtp} disabled={otpSending || submitting} className="btn-green">
          {otpSending ? 'Sending OTP...' : submitting ? 'Booking...' : 'Verify & Book Pickup'}
        </button>
      </div>

      {showOtp && <OTPModal mobile={mobile} onVerified={handleOtpVerified} onClose={() => setShowOtp(false)} />}
    </div>
  );
}