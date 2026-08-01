'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Product = { id: string; name: string; price: number; original_price: number | null; condition: string; category: string | null; stock_count: number; is_active: boolean; image_urls: string[]; created_at: string };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products').then((r) => r.json()).then((d) => { if (isMounted) setProducts(d.products || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  async function toggleActive(id: string, current: boolean) {
    await fetch('/api/products/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !current }) });
    setProducts((prev) => prev.map((p) => p.id === id ? Object.assign({}, p, { is_active: !current }) : p));
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Products</h1>
          <p className="text-gray-500">Manage second-hand and new products for sale</p>
        </div>
        <Link href="/admin/products/new" className="bg-green-600 text-white font-semibold px-5 py-2.5 rounded-xl">+ Add Product</Link>
      </div>

      {loading ? <div className="text-gray-400">Loading...</div> : products.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No products yet. Add your first product.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {p.image_urls && p.image_urls.length > 0 && (
                <img src={p.image_urls[0]} alt={p.name} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.condition} {p.category ? '· ' + p.category : ''}</p>
                  </div>
                  <span className={'px-2 py-1 rounded-full text-xs font-medium ' + (p.stock_count > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                    {p.stock_count > 0 ? 'In Stock (' + p.stock_count + ')' : 'Out of Stock'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <p className="font-bold text-gray-900">Rs.{Number(p.price).toFixed(0)}</p>
                  {p.original_price && <p className="text-sm text-gray-400 line-through">Rs.{Number(p.original_price).toFixed(0)}</p>}
                </div>
                <div className="flex gap-2">
                  <Link href={'/admin/products/' + p.id} className="flex-1 text-center bg-gray-50 border border-gray-200 text-gray-700 text-xs font-medium py-2 rounded-lg">Edit</Link>
                  <button onClick={() => toggleActive(p.id, p.is_active)} className={'flex-1 text-xs font-medium py-2 rounded-lg ' + (p.is_active ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600')}>
                    {p.is_active ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}