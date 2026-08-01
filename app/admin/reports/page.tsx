'use client';

import { useEffect, useState } from 'react';

type Invoice = { total_amount: number; total_weight_kg: number; created_at: string };
type Booking = { status: string; created_at: string; scrap_types: string[] };

export default function AdminReportsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('week');

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [invRes, bookRes] = await Promise.all([fetch('/api/billing'), fetch('/api/bookings')]);
        const invData = await invRes.json();
        const bookData = await bookRes.json();
        if (isMounted) {
          setInvoices(invData.invoices || []);
          setBookings(bookData.bookings || []);
        }
      } catch {
        if (isMounted) { setInvoices([]); setBookings([]); }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  function inPeriod(dateStr: string): boolean {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
    if (period === 'daily') return diffDays <= 1;
    if (period === 'weekly') return diffDays <= 7;
    if (period === 'monthly') return diffDays <= 31;
    if (period === 'yearly') return diffDays <= 365;
    return true;
  }

  const filteredInvoices = invoices.filter((inv) => inPeriod(inv.created_at));
  const filteredBookings = bookings.filter((b) => inPeriod(b.created_at));

  const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0);
  const totalWeight = filteredInvoices.reduce((sum, inv) => sum + Number(inv.total_weight_kg), 0);
  const totalPickups = filteredBookings.length;

  const categoryCount: Record<string, number> = {};
  filteredBookings.forEach((b) => {
    (b.scrap_types || []).forEach((type) => {
      categoryCount[type] = (categoryCount[type] || 0) + 1;
    });
  });
  let topCategory = '-';
  let topCount = 0;
  Object.keys(categoryCount).forEach((key) => {
    if (categoryCount[key] > topCount) {
      topCount = categoryCount[key];
      topCategory = key;
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Reports</h1>
      <p className="text-gray-500 mb-6">Business performance summary</p>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={'px-4 py-2 rounded-xl text-sm font-medium border ' + (period === p ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300')}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-gray-400">Loading report...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500 mb-1">Total Pickups</p>
            <p className="text-2xl font-bold text-gray-900">{totalPickups}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500 mb-1">Total Weight</p>
            <p className="text-2xl font-bold text-gray-900">{totalWeight.toFixed(1)} kg</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500 mb-1">Revenue</p>
            <p className="text-2xl font-bold text-green-600">₹{totalRevenue.toFixed(0)}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-gray-500 mb-1">Top Category</p>
            <p className="text-2xl font-bold text-gray-900">{topCategory}</p>
          </div>
        </div>
      )}
    </div>
  );
}