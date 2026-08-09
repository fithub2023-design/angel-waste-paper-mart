'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import InfoBanner from '@/components/customer/InfoBanner';
import PopupBanner from '@/components/customer/PopupBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import { COMPANY_CONFIG } from '@/lib/config';

type Product = { id: string; name: string; description: string | null; price: number; original_price: number | null; condition: string; category: string | null; stock_count: number; image_urls: string[]; youtube_url: string | null; whatsapp_number: string | null };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products').then((r) => r.json()).then((d) => { if (isMounted) setProducts(d.products || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  function openProduct(p: Product) { setSelected(p); setActiveImage(0); }
  function closeProduct() { setSelected(null); }

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[];
  const filtered = filter === 'all' ? products : products.filter((p) => p.category === filter);

  function enquireWhatsApp(product: Product) {
    const number = product.whatsapp_number || COMPANY_CONFIG.whatsapp;
    const msg = 'Hello, I am interested in: *' + product.name + '*\nPrice: Rs.' + Number(product.price).toFixed(0) + '\nCondition: ' + product.condition + '\n\nPlease share more details.';
    window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(msg), '_blank');
  }

  function getDiscount(p: Product): number | null {
    if (!p.original_price || p.original_price <= p.price) return null;
    return Math.round((1 - p.price / p.original_price) * 100);
  }

  function getYouTubeEmbedUrl(url: string | null): string | null {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&\n?#]+)/);
    return match ? 'https://www.youtube.com/embed/' + match[1] + '?rel=0' : null;
  }

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '7px 16px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
    border: 'none', transition: 'all 0.2s ease', flexShrink: 0,
    background: active ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#fff',
    color: active ? '#fff' : '#475569',
    boxShadow: active ? '0 4px 12px rgba(14,165,233,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
  });

  return (
    <div className="customer-page">
      <InfoBanner page="products" />

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem 1rem 5rem' }}>
        <div style={{ marginBottom: '12px' }}>
          <Link href="/" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none' }}>&#8592; Home</Link>
        </div>

        <h1 style={{ fontSize: 'clamp(1.4rem,4vw,2rem)', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Used &amp; Refurbished Products</h1>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '1.5rem' }}>Quality second-hand items at great prices — tap any product for full details</p>

        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '4px' }}>
            <button onClick={() => setFilter('all')} style={chipStyle(filter === 'all')}>All</button>
            {categories.map((cat) => <button key={cat} onClick={() => setFilter(cat)} style={chipStyle(filter === cat)}>{cat}</button>)}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>Loading products...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>No products available right now.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px' }}>
            {filtered.map((p) => {
              const discount = getDiscount(p);
              return (
                <div key={p.id} className="fresh-card" onClick={() => openProduct(p)} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0, background: '#fff', cursor: 'pointer' }}>
                  <div style={{ position: 'relative' }}>
                    {p.image_urls && p.image_urls.length > 0 ? (
                      <img src={p.image_urls[0]} alt={p.name} style={{ width: '100%', height: '150px', objectFit: 'cover', display: 'block' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <div style={{ width: '100%', height: '150px', background: 'linear-gradient(135deg,#f0f9ff,#f0fdf4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>📦</div>
                    )}
                    {discount && <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#ef4444', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>{discount}% OFF</div>}
                    {p.youtube_url && <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#ff0000', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '3px' }}>▶ Video</div>}
                    {p.stock_count <= 0 && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: '0.75rem', padding: '6px 14px', borderRadius: '999px' }}>Out of Stock</span></div>}
                    {p.image_urls && p.image_urls.length > 1 && <div style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: '0.65rem', fontWeight: 600, padding: '2px 6px', borderRadius: '6px' }}>+{p.image_urls.length - 1} more</div>}
                  </div>
                  <div style={{ padding: '10px 12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.68rem', background: '#f1f5f9', color: '#64748b', padding: '2px 7px', borderRadius: '999px', display: 'inline-block', marginBottom: '5px', alignSelf: 'flex-start' }}>{p.condition}</span>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a', lineHeight: 1.3, marginBottom: '6px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', marginTop: 'auto' }}>
                      <p style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>Rs.{Number(p.price).toFixed(0)}</p>
                      {p.original_price && <p style={{ fontSize: '0.75rem', color: '#94a3b8', textDecoration: 'line-through' }}>Rs.{Number(p.original_price).toFixed(0)}</p>}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#0ea5e9', fontWeight: 600 }}>Tap to view details →</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <div onClick={closeProduct} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: '100%', maxWidth: '600px', borderRadius: '1.5rem 1.5rem 0 0', maxHeight: '92vh', overflowY: 'auto', animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}>
            <div style={{ position: 'sticky', top: 0, background: '#fff', padding: '12px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderRadius: '1.5rem 1.5rem 0 0' }}>
              <p style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{selected.name}</p>
              <button onClick={closeProduct} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '1.2rem', color: '#475569' }}>&times;</button>
            </div>

            {selected.image_urls && selected.image_urls.length > 0 && (
              <div style={{ position: 'relative', background: '#f8fafc' }}>
                <img src={selected.image_urls[activeImage]} alt={selected.name} style={{ width: '100%', height: '280px', objectFit: 'contain', display: 'block' }} />
                {selected.image_urls.length > 1 && (
                  <>
                    {activeImage > 0 && <button onClick={() => setActiveImage(activeImage - 1)} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.4)', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>}
                    {activeImage < selected.image_urls.length - 1 && <button onClick={() => setActiveImage(activeImage + 1)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.4)', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>}
                    <div style={{ position: 'absolute', bottom: '10px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '6px' }}>
                      {selected.image_urls.map((_, i) => <button key={i} onClick={() => setActiveImage(i)} style={{ width: i === activeImage ? '20px' : '8px', height: '8px', borderRadius: '999px', border: 'none', background: i === activeImage ? '#0ea5e9' : 'rgba(0,0,0,0.3)', cursor: 'pointer', transition: 'all 0.2s ease', padding: 0 }} />)}
                    </div>
                  </>
                )}
              </div>
            )}

            {selected.image_urls && selected.image_urls.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', padding: '10px 16px', overflowX: 'auto' }}>
                {selected.image_urls.map((url, i) => (
                  <img key={i} src={url} alt={'img ' + (i + 1)} onClick={() => setActiveImage(i)} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '10px', cursor: 'pointer', border: i === activeImage ? '2px solid #0ea5e9' : '2px solid transparent', flexShrink: 0, transition: 'border 0.15s ease' }} />
                ))}
              </div>
            )}

            {getYouTubeEmbedUrl(selected.youtube_url) && (
              <div style={{ padding: '0 16px 12px' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ background: '#ff0000', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>YouTube</span>
                  Product Video
                </p>
                <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '12px', overflow: 'hidden' }}>
                  <iframe src={getYouTubeEmbedUrl(selected.youtube_url)!} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }} allowFullScreen title={selected.name} />
                </div>
              </div>
            )}

            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', background: '#f1f5f9', color: '#64748b', padding: '3px 10px', borderRadius: '999px', display: 'inline-block', marginBottom: '6px' }}>{selected.condition}{selected.category ? ' · ' + selected.category : ''}</span>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>{selected.name}</h2>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
                  <p style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>Rs.{Number(selected.price).toFixed(0)}</p>
                  {selected.original_price && (
                    <>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'line-through' }}>Rs.{Number(selected.original_price).toFixed(0)}</p>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ef4444' }}>{getDiscount(selected)}% OFF</p>
                    </>
                  )}
                </div>
              </div>

              {selected.description && <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.7, marginBottom: '16px' }}>{selected.description}</p>}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', padding: '10px 14px', borderRadius: '12px', background: selected.stock_count > 0 ? '#f0fdf4' : '#fef2f2', border: '1px solid ' + (selected.stock_count > 0 ? '#86efac' : '#fecaca') }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: selected.stock_count > 0 ? '#16a34a' : '#dc2626' }}>
                  {selected.stock_count > 0 ? '✓ In Stock (' + selected.stock_count + ' available)' : '✗ Out of Stock'}
                </span>
              </div>

              {selected.stock_count > 0 ? (
                <button onClick={() => enquireWhatsApp(selected)} className="btn-green" style={{ fontSize: '1rem', padding: '1rem' }}>
                  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 4c-4.93 0-8.93 4-8.93 8.94 0 1.58.41 3.12 1.2 4.47L3 21l3.7-1.26a8.92 8.92 0 0 0 4.35 1.13h.01c4.93 0 8.93-4 8.93-8.94 0-2.39-.93-4.63-2.39-6.31Z"/></svg>
                  Enquire on WhatsApp
                </button>
              ) : (
                <button disabled style={{ width: '100%', background: '#f1f5f9', color: '#94a3b8', border: 'none', borderRadius: '12px', padding: '1rem', fontSize: '1rem', fontWeight: 600, cursor: 'not-allowed' }}>Out of Stock</button>
              )}
            </div>
          </div>
        </div>
      )}

      <FloatingButtons page="products" />
      <PopupBanner page="products" />
    </div>
  );
}