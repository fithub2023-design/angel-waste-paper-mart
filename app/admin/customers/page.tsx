'use client';

import { useEffect, useState } from 'react';

type Customer = {
  id: string;
  name: string;
  mobile: string;
  address: string | null;
  total_pickups: number;
  total_weight_kg: number;
  total_earnings: number;
  last_pickup_date: string | null;
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetch('/api/customers')
      .then((res) => res.json())
      .then((data) => { if (isMounted) setCustomers(data.customers || []); })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  const filtered = customers.filter((c) => {
    if (searchTerm.trim() === '') return true;
    const term = searchTerm.toLowerCase();
    return c.name.toLowerCase().includes(term) || c.mobile.includes(searchTerm);
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Customers</h1>
      <p className="text-gray-500 mb-6">All registered customers</p>

      <input
        type="text"
        placeholder="Search by name or mobile"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="border border-gray-300 rounded-xl p-2.5 text-sm w-full mb-4"
      />

      {loading ? (
        <div className="text-gray-400">Loading customers...</div>
      ) : filtered.length === 0 ? (
        <div className="text-gray-400 text-center py-12">No customers found</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{c.name}</p>
                  <p className="text-sm text-gray-500">{c.mobile}</p>
                </div>
                <a href={'tel:+91' + c.mobile} className="bg-gray-900 text-white text-xs font-medium px-3 py-2 rounded-lg">Call</a>
              </div>
              {c.address && <p className="text-xs text-gray-500 mb-2">{c.address}</p>}
              <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-2 border-t border-gray-100">
                <span>Pickups: {c.total_pickups}</span>
                <span>Total Weight: {c.total_weight_kg} kg</span>
                <span>Earnings: ₹{c.total_earnings}</span>
                {c.last_pickup_date && <span>Last Pickup: {c.last_pickup_date}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}