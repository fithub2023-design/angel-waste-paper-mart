'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Quotation = { id: string; quotation_number: string; party_name: string; party_mobile: string | null; total_amount: number; valid_days: number; status: string; created_at: string };

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/quotations').then((r) => r.json()).then((d) => { if (isMounted) setQuotations(d.quotations || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Quotations</h1>
          <p className="text-gray-500">Purchase quotations for scrap acquisition</p>
        </div>
        <Link href="/admin/quotations/new" className="bg-green-600 text-white font-semibold px-5 py-2.5 rounded-xl">+ New Quotation</Link>
      </div>

      {loading ? <div className="text-gray-400">Loading...</div> : quotations.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No quotations yet</div>
      ) : (
        <div className="space-y-3">
          {quotations.map((q) => (
            <Link key={q.id} href={'/admin/quotations/' + q.id} className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-green-300 transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{q.party_name}</p>
                  <p className="text-xs text-gray-400">{q.quotation_number}</p>
                </div>
                <span className={'px-2 py-1 rounded-full text-xs font-medium ' + (q.status === 'accepted' ? 'bg-green-100 text-green-700' : q.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700')}>
                  {q.status}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm text-gray-500">Valid {q.valid_days} days · {new Date(q.created_at).toLocaleDateString('en-IN')}</p>
                <p className="font-bold text-green-700">Rs.{Number(q.total_amount).toFixed(2)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}