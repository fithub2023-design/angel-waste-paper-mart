'use client';

import { useEffect, useState } from 'react';
import StatsCard from '@/components/admin/StatsCard';

type Booking = { status: string; preferred_date: string; estimated_weight_kg: number | null; created_at: string };
type Invoice = { total_amount: number; created_at: string };

const PERIODS = ['Today', 'Week', 'Month', 'Year', 'All'];

function inRange(dateStr: string, period: string, customStart: string, customEnd: string): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  if (period === 'Today')  return dateStr.startsWith(todayStr);
  if (period === 'Week')   return (now.getTime() - date.getTime()) / 86400000 <= 7;
  if (period === 'Month')  return (now.getTime() - date.getTime()) / 86400000 <= 31;
  if (period === 'Year')   return (now.getTime() - date.getTime()) / 86400000 <= 365;
  if (period === 'Custom') return dateStr >= customStart && dateStr <= customEnd;
  return true;
}

export default function AdminDashboard() {
  const [bookings,    setBookings]    = useState<Booking[]>([]);
  const [invoices,    setInvoices]    = useState<Invoice[]>([]);
  const [customers,   setCustomers]   = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [period,      setPeriod]      = useState('Today');
  const [customStart, setCustomStart] = useState('');
  const [customEnd,   setCustomEnd]   = useState('');

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [bRes, iRes, cRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/billing'),
          fetch('/api/customers'),
        ]);
        const [bData, iData, cData] = await Promise.all([bRes.json(), iRes.json(), cRes.json()]);
        if (isMounted) {
          setBookings(bData.bookings || []);
          setInvoices(iData.invoices || []);
          setCustomers((cData.customers || []).length);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  const filtered   = bookings.filter((b) => inRange(b.created_at, period, customStart, customEnd));
  const filteredInv = invoices.filter((i) => inRange(i.created_at, period, customStart, customEnd));

  const pendingCount   = filtered.filter((b) => b.status === 'pending').length;
  const completedCount = filtered.filter((b) => b.status === 'completed').length;
  const cancelledCount = filtered.filter((b) => b.status === 'cancelled').length;
  const totalRevenue   = filteredInv.reduce((s, i) => s + Number(i.total_amount), 0);
  const totalWeight    = filtered.reduce((s, b) => s + Number(b.estimated_weight_kg || 0), 0);

  const btnStyle = (active: boolean) => ({
    padding: '7px 16px', borderRadius: '10px', border: 'none', fontWeight: 600,
    fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s ease',
    background: active ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#fff',
    color: active ? '#fff' : '#475569',
    boxShadow: active ? '0 4px 12px rgba(14,165,233,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
    border: active ? 'none' : '1px solid #e2e8f0',
  } as React.CSSProperties);

  return (
    <div style={{ maxWidth: '960px' }}>
      <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0ea5e9', marginBottom: '4px' }}>Angel Waste Paper Mart</p>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Dashboard</h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.25rem' }}>Overview of your business</p>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.25rem', alignItems: 'center' }}>
        {PERIODS.map((p) => (
          <button key={p} onClick={() => setPeriod(p)} style={btnStyle(period === p)}>{p}</button>
        ))}
        {period === 'Custom' && (
          <>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', fontSize: '0.8rem', fontFamily: 'inherit', outline: 'none' }} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>to</span>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', fontSize: '0.8rem', fontFamily: 'inherit', outline: 'none' }} />
          </>
        )}
      </div>

      {loading ? (
        <div style={{ color: '#94a3b8', padding: '2rem' }}>Loading...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
          <StatsCard label="Total Pickups"    value={filtered.length}               accent="text-sky-600" />
          <StatsCard label="Pending"          value={pendingCount}                   accent="text-yellow-600" />
          <StatsCard label="Completed"        value={completedCount}                 accent="text-green-600" />
          <StatsCard label="Cancelled"        value={cancelledCount}                 accent="text-red-500" />
          <StatsCard label="Total Customers"  value={customers} />
          <StatsCard label="Revenue"          value={'Rs.' + totalRevenue.toFixed(0)} accent="text-green-600" />
          <StatsCard label="Weight Collected" value={totalWeight.toFixed(1) + ' kg'} accent="text-sky-600" />
        </div>
      )}
    </div>
  );
}