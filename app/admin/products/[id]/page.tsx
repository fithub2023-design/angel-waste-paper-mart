'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EditProductPage() {
  const params  = useParams();
  const router  = useRouter();
  const id      = params.id as string;

  const [name,            setName]            = useState('');
  const [description,     setDescription]     = useState('');
  const [price,           setPrice]           = useState('');
  const [originalPrice,   setOriginalPrice]   = useState('');
  const [condition,       setCondition]       = useState('used');
  const [category,        setCategory]        = useState('');
  const [stockCount,      setStockCount]      = useState('1');
  const [imageUrls,       setImageUrls]       = useState<string[]>(['']);
  const [youtubeUrl,      setYoutubeUrl]      = useState('');
  const [whatsappNumber,  setWhatsappNumber]  = useState('');
  const [loading,         setLoading]         = useState(true);
  const [submitting,      setSubmitting]      = useState(false);
  const [message,         setMessage]         = useState('');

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
      setStockCount(String(p.stock_count ?? 1));
      setImageUrls(p.image_urls && p.image_urls.length > 0 ? p.image_urls : ['']);
      setYoutubeUrl(p.youtube_url || '');
      setWhatsappNumber(p.whatsapp_number || '');
    }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [id]);

  function addImageField() { setImageUrls(imageUrls.concat([''])); }
  function removeImageField(i: number) { setImageUrls(imageUrls.filter((_, idx) => idx !== i)); }
  function updateImageUrl(i: number, val: string) { setImageUrls(imageUrls.map((u, idx) => idx === i ? val : u)); }

  async function handleSave() {
    setSubmitting(true);
    try {
      await fetch('/api/products/' + id, {
        method: 'PUT',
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
      setMessage('Saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } finally { setSubmitting(false); }
  }

  async function handleDelete() {
    if (!confirm('Remove this product from the store?')) return;
    await fetch('/api/products/' + id, { method: 'DELETE' });
    router.push('/admin/products');
  }

  if (loading) return <div style={{ color: '#94a3b8', padding: '2rem' }}>Loading...</div>;

  const inp: React.CSSProperties = { border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box' };
  const lbl: React.CSSProperties = { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '5px' };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <Link href="/admin/products" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none' }}>&#8592; All Products</Link>
        <button onClick={handleDelete} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Remove Product</button>
      </div>

      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.5rem' }}>Edit Product</h1>

      {message && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '10px 14px', color: '#16a34a', fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 600 }}>{message}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div><label style={lbl}>Product Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inp} /></div>
        <div><label style={lbl}>Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} style={{ ...inp, resize: 'vertical' }} /></div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div><label style={lbl}>Sale Price (Rs.)</label><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={inp} /></div>
          <div><label style={lbl}>Original Price</label><input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} style={inp} /></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={lbl}>Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} style={{ ...inp, appearance: 'none' }}>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="new">New</option>
            </select>
          </div>
          <div><label style={lbl}>Category</label><input type="text" value={category} onChange={(e) => setCategory(e.target.value)} style={inp} /></div>
        </div>

        <div><label style={lbl}>Stock Count</label><input type="number" value={stockCount} onChange={(e) => setStockCount(e.target.value)} min="0" style={{ ...inp, width: '120px' }} /></div>

        <div>
          <label style={lbl}>Product Images</label>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '8px' }}>Paste direct image URLs (from Cloudinary, ImgBB, Google Photos, etc.)</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {imageUrls.map((url, i) => (
              <div key={i}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="url" value={url} onChange={(e) => updateImageUrl(i, e.target.value)} placeholder={'Image ' + (i + 1) + ' URL'} style={{ ...inp, flex: 1 }} />
                  {imageUrls.length > 1 && <button type="button" onClick={() => removeImageField(i)} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600 }}>Remove</button>}
                </div>
                {url && <img src={url} alt={'preview ' + (i + 1)} style={{ marginTop: '6px', height: '80px', width: '80px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #e2e8f0' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
              </div>
            ))}
            <button type="button" onClick={addImageField} style={{ alignSelf: 'flex-start', background: 'none', border: '1.5px dashed #94a3b8', borderRadius: '8px', padding: '6px 14px', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>+ Add another image</button>
          </div>
        </div>

        <div>
          <label style={lbl}>YouTube Video URL (optional)</label>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px' }}>Upload as <strong>Unlisted</strong> on YouTube, then paste the video URL here</p>
          <input type="url" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." style={inp} />
          {youtubeUrl && (
            <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '10px', background: '#f0fdf4', border: '1px solid #86efac', fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
              ✓ YouTube video will appear in the product detail view
            </div>
          )}
        </div>

        <div><label style={lbl}>WhatsApp Number for Enquiries</label><input type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="919876543210" style={inp} /></div>

        <button onClick={handleSave} disabled={submitting} style={{ background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: '#fff', border: 'none', borderRadius: '12px', padding: '12px 24px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', opacity: submitting ? 0.6 : 1, fontFamily: 'inherit', transition: 'all 0.2s ease' }}>
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}