'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import InfoBanner from '@/components/customer/InfoBanner';
import PopupBanner from '@/components/customer/PopupBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import { COMPANY_CONFIG } from '@/lib/config';

type Product = { id: string; name: string; description: string | null; price: number; original_price: number | null; condition: string; category: string | null; stock_count: number; image_urls: string[]; whatsapp_number: string | null };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [activeImage, setActiveImage] = useState<Record<string, number>>({});

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products').then((r) => r.json()).then((d) => { if (isMounted) setProducts(d.products || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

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

 const chipStyle = (active: boolean): React.CSSProperties => ({
  padding: '7px 16px',
  borderRadius: '999px',
  fontSize: '0.8rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  flexShrink: 0,
  background: active
    ? 'linear-gradient(135deg,#0ea5e9,#0284c7)'
    : '#fff',
  color: active ? '#fff' : '#475569',
  boxShadow: active
    ? '0 4px 12px rgba(14,165,233,0.3)'
    : '0 1px 3px rgba(0,0,0,0.06)',
  border: active ? 'none' : '1px solid #e2e8f0',
});

  return (
    <div className="customer-page">
      <InfoBanner page="products" />

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem 1rem 4rem' }}>
        <div style={{ marginBottom: '12px' }}>
          <Link href="/" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0ea5e9', textDecoration: 'none' }}>&#8592; Home</Link>
        </div>

        <h1 style={{ fontSize: 'clamp(1.4rem,4vw,2rem)', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>Used &amp; Refurbished Products</h1>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '1.5rem' }}>Quality second-hand items at great prices from Angel Waste Paper Mart</p>

        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '4px' }}>
            <button onClick={() => setFilter('all')} style={chipStyle(filter === 'all')}>All</button>
            {categories.map((cat) => (
              <button key={cat} onClick={() => setFilter(cat)} style={chipStyle(filter === cat)}>{cat}</button>
            ))}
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
              const imgs = p.image_urls || [];
              const activeIdx = activeImage[p.id] || 0;

              return (
                <div key={p.id} className="fresh-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0, background: '#fff' }}>
                  <div style={{ position: 'relative' }}>
                    {imgs.length > 0 ? (
                      <div style={{ position: 'relative' }}>
                        <img src={imgs[activeIdx]} alt={p.name} style={{ width: '100%', height: '150px', objectFit: 'cover', display: 'block' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        {imgs.length > 1 && (
                          <div style={{ position: 'absolute', bottom: '8px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '4px' }}>
                            {imgs.map((_, i) => (
                              <button key={i} onClick={() => setActiveImage((prev) => ({ ...prev, [p.id]: i }))} style={{ width: '6px', height: '6px', borderRadius: '50%', border: 'none', cursor: 'pointer', background: i === activeIdx ? '#fff' : 'rgba(255,255,255,0.5)', padding: 0 }} />
                            ))}
                          </div>
                        )}
                        {imgs.length > 1 && activeIdx < imgs.length - 1 && (
                          <button onClick={() => setActiveImage((prev) => ({ ...prev, [p.id]: activeIdx + 1 }))} style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', color: '#fff', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
                        )}
                        {imgs.length > 1 && activeIdx > 0 && (
                          <button onClick={() => setActiveImage((prev) => ({ ...prev, [p.id]: activeIdx - 1 }))} style={{ position: 'absolute', left: '6px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', color: '#fff', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
                        )}
                      </div>
                    ) : (
                      <div style={{ width: '100%', height: '150px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>📦</div>
                    )}

                    {discount && (
                      <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#ef4444', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>{discount}% OFF</div>
                    )}

                    {p.stock_count <= 0 && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: '0.75rem', padding: '6px 14px', borderRadius: '999px' }}>Out of Stock</span>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ fontSize: '0.7rem', background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: '999px', display: 'inline-block', marginBottom: '6px', alignSelf: 'flex-start' }}>{p.condition}</span>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a', lineHeight: 1.3, marginBottom: '4px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</p>
                    {p.description && <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '8px', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.description}</p>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                      <p style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>Rs.{Number(p.price).toFixed(0)}</p>
                      {p.original_price && <p style={{ fontSize: '0.75rem', color: '#94a3b8', textDecoration: 'line-through' }}>Rs.{Number(p.original_price).toFixed(0)}</p>}
                    </div>
                    {p.stock_count > 0 ? (
                      <button onClick={() => enquireWhatsApp(p)} className="btn-green" style={{ fontSize: '0.8rem', padding: '0.625rem 1rem' }}>Enquire on WhatsApp</button>
                    ) : (
                      <button disabled style={{ width: '100%', background: '#f1f5f9', color: '#94a3b8', border: 'none', borderRadius: '10px', padding: '0.625rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'not-allowed' }}>Out of Stock</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <FloatingButtons page="products" />
      <PopupBanner page="products" />
    </div>
  );
}