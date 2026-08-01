'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Invoice = { id: string; invoice_number: string; customer_name: string; customer_mobile: string; total_amount: number; total_weight_kg: number; created_at: string };

const PAGE_SIZE = 10;

export default function AdminBillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [specificDate, setSpecificDate] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/billing').then((r) => r.json()).then((d) => { if (isMounted) setInvoices(d.invoices || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  function isInRange(dateStr: string): boolean {
    if (specificDate) return dateStr.startsWith(specificDate);
    if (dateFilter === 'all') return true;
    const diffDays = (Date.now() - new Date(dateStr).getTime()) / 86400000;
    if (dateFilter === 'week') return diffDays <= 7;
    if (dateFilter === 'month') return diffDays <= 31;
    return true;
  }

  const filtered = invoices.filter((inv) => {
    const term = searchTerm.toLowerCase();
    const matchSearch = !searchTerm || inv.invoice_number.toLowerCase().includes(term) || inv.customer_name.toLowerCase().includes(term) || inv.customer_mobile.includes(searchTerm);
    return matchSearch && isInRange(inv.created_at);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalRevenue = filtered.reduce((s, inv) => s + Number(inv.total_amount), 0);

  function downloadCSV() {
    const rows = [['Invoice No', 'Customer', 'Mobile', 'Weight (kg)', 'Total (Rs)', 'Date']];
    filtered.forEach((inv) => rows.push([inv.invoice_number, inv.customer_name, inv.customer_mobile, String(inv.total_weight_kg), String(inv.total_amount), new Date(inv.created_at).toLocaleDateString('en-IN')]));
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'bills.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Billing</h1>
          <p className="text-gray-500 text-sm">{filtered.length} bills · Rs.{totalRevenue.toFixed(0)} total</p>
        </div>
        <Link href="/admin/billing/new" className="bg-green-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">+ New Bill</Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input type="text" placeholder="Search bill ID, name, mobile" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} className="border border-gray-300 rounded-xl p-2.5 text-sm flex-1 min-w-[160px]" />

        <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
          {[['all', 'All'], ['week', '7 days'], ['month', '30 days']].map(([val, label]) => (
            <button key={val} onClick={() => { setDateFilter(val); setSpecificDate(''); setPage(1); }} className={'px-3 py-1.5 rounded-lg text-xs font-medium transition ' + (dateFilter === val && !specificDate ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="date"
            value={specificDate}
            onChange={(e) => { setSpecificDate(e.target.value); setDateFilter(''); setPage(1); }}
            className={'border rounded-xl p-2.5 text-sm ' + (specificDate ? 'border-green-500 bg-green-50' : 'border-gray-300')}
          />
          {specificDate && (
            <button onClick={() => { setSpecificDate(''); setDateFilter('all'); }} className="absolute -top-1.5 -right-1.5 bg-gray-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
              &times;
            </button>
          )}
        </div>

        <button onClick={downloadCSV} className="bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl">CSV</button>
      </div>

      {loading ? <div className="text-gray-400">Loading...</div> : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No bills found</div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Invoice #</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Mobile</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell text-right">Weight</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="px-4 py-3 font-medium">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pageItems.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900 text-xs sm:text-sm">{inv.invoice_number}</td>
                    <td className="px-4 py-3 text-gray-700 text-xs sm:text-sm">{inv.customer_name}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden sm:table-cell">{inv.customer_mobile}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden sm:table-cell text-right">{inv.total_weight_kg} kg</td>
                    <td className="px-4 py-3 font-semibold text-green-700 text-xs sm:text-sm text-right">Rs.{Number(inv.total_amount).toFixed(0)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden sm:table-cell">{new Date(inv.created_at).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3"><Link href={'/admin/billing/' + inv.id} className="text-green-600 text-xs font-medium">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4 text-sm">
            <span className="text-gray-500 text-xs">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40">Prev</button>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40">Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}