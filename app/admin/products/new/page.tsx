'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewProductPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [condition, setCondition] = useState('used');
  const [category, setCategory] = useState('');
  const [stockCount, setStockCount] = useState('1');
  const [imageUrls, setImageUrls] = useState(['']);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function addImageField() { setImageUrls(imageUrls.concat([''])); }
  function removeImageField(i: number) { setImageUrls(imageUrls.filter((_, idx) => idx !== i)); }
  function updateImageUrl(i: number, val: string) { setImageUrls(imageUrls.map((u, idx) => idx === i ? val : u)); }

  async function handleSubmit() {
    if (!name.trim() || !price) { setError('Name and price are required'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, price: Number(price), originalPrice: originalPrice ? Number(originalPrice) : null, condition, category, stockCount: Number(stockCount), imageUrls: imageUrls.filter(Boolean), whatsappNumber }),
      });
      const data = await res.json();
      if (res.ok) router.push('/admin/products');
      else setError(data.error || 'Failed');
    } finally { setSubmitting(false); }
  }

  const discount = price && originalPrice && Number(originalPrice) > Number(price)
    ? Math.round((1 - Number(price) / Number(originalPrice)) * 100)
    : null;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Add Product</h1>
      <p className="text-gray-500 mb-6">List a second-hand or new item for sale</p>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}

      <div className="space-y-4">
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HP Laptop Core i5" className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Condition, features, any defects..." className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price (Rs.)</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price</label>
            <input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" />
          </div>
        </div>
        {discount && <p className="text-green-600 text-sm font-medium">{discount}% off on original price</p>}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base">
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="new">New</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label><input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Electronics" className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>
        </div>

        <div><label className="block text-sm font-medium text-gray-700 mb-1">Stock Count</label><input type="number" value={stockCount} onChange={(e) => setStockCount(e.target.value)} min="0" className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Product Images (paste direct image URLs)</label>
          <div className="space-y-2">
            {imageUrls.map((url, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input type="url" value={url} onChange={(e) => updateImageUrl(i, e.target.value)} placeholder={'Image URL ' + (i + 1)} className="flex-1 border border-gray-300 rounded-xl p-3 text-base" />
                {imageUrls.length > 1 && <button type="button" onClick={() => removeImageField(i)} className="text-red-400 text-lg w-8 shrink-0">&times;</button>}
              </div>
            ))}
            {imageUrls[imageUrls.length - 1] && (
              <button type="button" onClick={addImageField} className="text-green-600 text-sm font-medium">+ Add another image</button>
            )}
          </div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {imageUrls.filter(Boolean).map((url, i) => (
              <img key={i} src={url} alt={'preview ' + (i + 1)} className="h-16 w-16 object-cover rounded-xl border border-gray-200" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            ))}
          </div>
        </div>

        <div><label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number for Enquiries</label><input type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="919876543210" className="w-full border border-gray-300 rounded-xl p-3 text-base" /></div>

        <button onClick={handleSubmit} disabled={submitting} className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl disabled:opacity-50 text-base">
          {submitting ? 'Adding...' : 'Add Product'}
        </button>
      </div>
    </div>
  );
}