'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [condition, setCondition] = useState('used');
  const [category, setCategory] = useState('');
  const [stockCount, setStockCount] = useState('1');
  const [imageUrl, setImageUrl] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products/' + id).then((r) => r.json()).then((d) => {
      if (!isMounted || !d.product) return;
      const p = d.product;
      setName(p.name || '');
      setDescription(p.description || '');
      setPrice(String(p.price || ''));
      setOriginalPrice(p.original_price ? String(p.original_price) : '');
      setCondition(p.condition || 'used');
      setCategory(p.category || '');
      setStockCount(String(p.stock_count || 1));
      setImageUrl((p.image_urls || [])[0] || '');
      setWhatsappNumber(p.whatsapp_number || '');
    }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [id]);

  async function handleSave() {
    setSubmitting(true);
    try {
      await fetch('/api/products/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, price: Number(price), originalPrice: originalPrice ? Number(originalPrice) : null, condition, category, stockCount: Number(stockCount), imageUrls: imageUrl ? [imageUrl] : [], whatsappNumber }),
      });
      setMessage('Product updated successfully');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Remove this product from the store?')) return;
    await fetch('/api/products/' + id, { method: 'DELETE' });
    router.push('/admin/products');
  }

  if (loading) return <div className="text-gray-400 p-4">Loading...</div>;

  return (
    <div className="max-w-xl">
      <div className="flex justify-between items-center mb-6">
        <Link href="/admin/products" className="text-green-600 text-sm font-medium">‹ All Products</Link>
        <button onClick={handleDelete} className="text-red-500 text-sm font-medium">Remove Product</button>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-5">Edit Product</h1>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm">{message}</div>}

      <div className="space-y-4">
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Sale Price (Rs.)</label><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Original Price</label><input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base">
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="new">New</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label><input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        </div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Stock Count</label><input type="number" value={stockCount} onChange={(e) => setStockCount(e.target.value)} min="0" className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label><input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" />{imageUrl && <img src={imageUrl} alt="preview" className="mt-2 h-32 object-cover rounded-xl w-full" />}</div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label><input type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        <button onClick={handleSave} disabled={submitting} className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl disabled:opacity-50 text-base">
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}