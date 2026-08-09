'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewProductPage() {
  const router = useRouter();
  const [name,           setName]           = useState('');
  const [description,    setDescription]    = useState('');
  const [price,          setPrice]          = useState('');
  const [originalPrice,  setOriginalPrice]  = useState('');
  const [condition,      setCondition]      = useState('used');
  const [category,       setCategory]       = useState('');
  const [stockCount,     setStockCount]     = useState('1');
  const [imageUrls,      setImageUrls]      = useState(['']);
  const [youtubeUrl,     setYoutubeUrl]     = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [submitting,     setSubmitting]     = useState(false);
  const [error,          setError]          = useState('');

  function addImageField() { setImageUrls(imageUrls.concat([''])); }
  function removeImageField(i: number) { setImageUrls(imageUrls.filter((_, idx) => idx !== i)); }
  function updateImageUrl(i: number, val: string) { setImageUrls(imageUrls.map((u, idx) => idx === i ? val : u)); }

  const discount = price && originalPrice && Number(originalPrice) > Number(price)
    ? Math.round((1 - Number(price) / Number(originalPrice)) * 100) : null;

  async function handleSubmit() {
    if (!name.trim() || !price) { setError('Name and price are required'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, description,
          price: Number(price),
          originalPrice: originalPrice ? Number(originalPrice) : null,
          condition, category,
          stockCount: Number(stockCount),
          imageUrls: imageUrls.filter(Boolean),
          youtubeUrl: youtubeUrl || null,
          whatsappNumber,
        }),
      });
      const data = await res.json();
      if (res.ok) router.push('/admin/products');
      else setError(data.error || 'Failed to add product');
    } finally { setSubmitting(false); }
  }

  const inp: React.CSSProperties = { border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box' };
  const lbl: React.CSSProperties = { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '5px' };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <Link href="/admin/products" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none' }}>&#8592; All Products</Link>
      </div>

      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Add New Product</h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>List a second-hand or refurbished item for sale</p>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '10px 14px', color: '#dc2626', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div><label style={lbl}>Product Name *</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HP Laptop Core i5 8th Gen" style={inp} /></div>

        <div><label style={lbl}>Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Condition details, features, any defects to mention..." style={{ ...inp, resize: 'vertical' }} /></div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={lbl}>Sale Price (Rs.) *</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" style={inp} />
          </div>
          <div>
            <label style={lbl}>Original Price (Rs.)</label>
            <input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="0" style={inp} />
          </div>
        </div>
        {discount && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '7px 12px', fontSize: '0.8rem', color: '#16a34a', fontWeight: 700 }}>✓ {discount}% discount will show on product card</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={lbl}>Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} style={{ ...inp, appearance: 'none' }}>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="new">New</option>
            </select>
          </div>
          <div><label style={lbl}>Category</label><input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Electronics" style={inp} /></div>
        </div>

        <div><label style={lbl}>Stock Count</label><input type="number" value={stockCount} onChange={(e) => setStockCount(e.target.value)} min="0" style={{ ...inp, width: '120px' }} /></div>

        <div>
          <label style={lbl}>Product Images</label>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', marginBottom: '8px', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>
            <strong style={{ color: '#334155' }}>Where to upload images:</strong><br />
            • <strong>Cloudinary</strong> (best) — cloudinary.com → Upload → Copy URL<br />
            • <strong>ImgBB</strong> (simple) — imgbb.com → Upload → Direct link<br />
            • <strong>Google Photos</strong> — Right-click image → Copy image address
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {imageUrls.map((url, i) => (
              <div key={i}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="url" value={url} onChange={(e) => updateImageUrl(i, e.target.value)} placeholder={'Image ' + (i + 1) + ' URL (paste direct link)'} style={{ ...inp, flex: 1 }} />
                  {imageUrls.length > 1 && <button type="button" onClick={() => removeImageField(i)} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>Remove</button>}
                </div>
                {url && <img src={url} alt={'preview ' + (i + 1)} style={{ marginTop: '6px', height: '72px', width: '72px', objectFit: 'cover', borderRadius: '10px', border: '2px solid #e2e8f0' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
              </div>
            ))}
            {imageUrls[imageUrls.length - 1] !== '' || imageUrls.length === 0 ? null : null}
            <button type="button" onClick={addImageField} style={{ alignSelf: 'flex-start', background: 'none', border: '1.5px dashed #94a3b8', borderRadius: '8px', padding: '6px 14px', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>+ Add another image</button>
          </div>
        </div>

        <div>
          <label style={lbl}>YouTube Video URL (optional)</label>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', marginBottom: '8px', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>
            <strong style={{ color: '#334155' }}>How to add a video:</strong><br />
            1. Go to YouTube → Upload your product video<br />
            2. Set visibility to <strong style={{ color: '#dc2626' }}>Unlisted</strong> (not Private — Private won&apos;t embed)<br />
            3. Copy the video URL and paste below
          </div>
          <input type="url" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." style={inp} />
          {youtubeUrl && (
            <div style={{ marginTop: '6px', padding: '7px 12px', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #86efac', fontSize: '0.78rem', color: '#16a34a', fontWeight: 600 }}>
              ✓ Video will be embedded in the product detail modal on the customer page
            </div>
          )}
        </div>

        <div><label style={lbl}>WhatsApp Number for Enquiries</label><input type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="919876543210 (with country code)" style={inp} /></div>

        <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
          <button onClick={handleSubmit} disabled={submitting} style={{ flex: 1, background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: '#fff', border: 'none', borderRadius: '12px', padding: '12px 24px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', opacity: submitting ? 0.6 : 1, fontFamily: 'inherit', transition: 'all 0.2s ease' }}>
            {submitting ? 'Adding Product...' : 'Add Product'}
          </button>
          <Link href="/admin/products" style={{ padding: '12px 20px', border: '1.5px solid #e2e8f0', borderRadius: '12px', color: '#475569', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center' }}>
            Cancel
          </Link>
        </div>
      </div>
    </div>
  );
}