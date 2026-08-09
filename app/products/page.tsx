'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import InfoBanner from '@/components/customer/InfoBanner';
import PopupBanner from '@/components/customer/PopupBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import { COMPANY_CONFIG } from '@/lib/config';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  original_price: number | null;
  condition: string;
  category: string | null;
  stock_count: number;
  image_urls: string[];
  youtube_url?: string | null;
  whatsapp_number: string | null;
};

export default function ProductsPage() {
  const [products,     setProducts]     = useState<Product[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [filter,       setFilter]       = useState('all');
  const [selected,     setSelected]     = useState<Product | null>(null);
  const [activeImage,  setActiveImage]  = useState(0);
  const [shareToast,   setShareToast]   = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        if (!isMounted) return;
        const prods: Product[] = d.products || [];
        setProducts(prods);
        // Auto-open product from URL param
        const pid = new URLSearchParams(window.location.search).get('product');
        if (pid) {
          const found = prods.find((p) => p.id === pid);
          if (found) { setSelected(found); setActiveImage(0); }
        }
      })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  // Lock body scroll when modal open
  useEffect(() => {
    if (selected) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [selected]);

  function openProduct(p: Product) { setSelected(p); setActiveImage(0); }
  function closeProduct() { setSelected(null); }

  function getProductUrl(id: string): string {
    return window.location.origin + '/products?product=' + id;
  }

  function enquireWhatsApp(product: Product) {
    const number = product.whatsapp_number || COMPANY_CONFIG.whatsapp;
    const url = getProductUrl(product.id);
    const msg =
      'Hi! I am interested in:\n' +
      '*' + product.name + '*\n' +
      'Price: Rs.' + Number(product.price).toFixed(0) + '\n' +
      'Condition: ' + product.condition + '\n\n' +
      'Product link: ' + url + '\n\n' +
      'Please share more details.';
    window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(msg), '_blank');
  }

  async function shareProduct(product: Product) {
    const url = getProductUrl(product.id);
    const shareData = {
      title: product.name + ' — Angel Waste Paper Mart',
      text: product.name + ' at Rs.' + Number(product.price).toFixed(0) + ' — Quality used product from Angel Waste Paper Mart',
      url,
    };
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try { await navigator.share(shareData); return; } catch { /* cancelled */ }
    }
    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(url);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2500);
    } catch {
      prompt('Copy this product link:', url);
    }
  }

  function getDiscount(p: Product): number | null {
    if (!p.original_price || p.original_price <= p.price) return null;
    return Math.round((1 - p.price / p.original_price) * 100);
  }

  function getYouTubeEmbed(url: string | null | undefined): string | null {
    if (!url) return null;
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&\n?#]+)/);
    return m ? 'https://www.youtube.com/embed/' + m[1] + '?rel=0' : null;
  }

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[];
  const filtered = filter === 'all' ? products : products.filter((p) => p.category === filter);

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '7px 16px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600,
    cursor: 'pointer', border: active ? 'none' : '1px solid #e2e8f0', transition: 'all 0.2s ease', flexShrink: 0,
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
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '1.5rem' }}>Tap any product for full details · Quality items at great prices</p>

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
              const imgs = p.image_urls || [];
              return (
                <div key={p.id} className="fresh-card" onClick={() => openProduct(p)} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0, background: '#fff', cursor: 'pointer' }}>
                  <div style={{ position: 'relative' }}>
                    {imgs.length > 0 ? (
                      <img src={imgs[0]} alt={p.name} style={{ width: '100%', height: '150px', objectFit: 'cover', display: 'block' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <div style={{ width: '100%', height: '150px', background: 'linear-gradient(135deg,#f0f9ff,#f0fdf4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>📦</div>
                    )}
                    {discount && <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#ef4444', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>{discount}% OFF</div>}
                    {p.youtube_url && <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#ff0000', color: '#fff', fontSize: '0.62rem', fontWeight: 700, padding: '2px 6px', borderRadius: '5px' }}>▶ Video</div>}
                    {imgs.length > 1 && <div style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: '0.62rem', fontWeight: 600, padding: '2px 6px', borderRadius: '5px' }}>+{imgs.length - 1}</div>}
                    {p.stock_count <= 0 && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: '0.72rem', padding: '5px 12px', borderRadius: '999px' }}>Out of Stock</span></div>}
                  </div>
                  <div style={{ padding: '10px 12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.68rem', background: '#f1f5f9', color: '#64748b', padding: '2px 7px', borderRadius: '999px', display: 'inline-block', marginBottom: '5px', alignSelf: 'flex-start' }}>{p.condition}</span>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a', lineHeight: 1.3, marginBottom: '6px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', marginTop: 'auto' }}>
                      <p style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a', margin: 0 }}>Rs.{Number(p.price).toFixed(0)}</p>
                      {p.original_price && <p style={{ fontSize: '0.72rem', color: '#94a3b8', textDecoration: 'line-through', margin: 0 }}>Rs.{Number(p.original_price).toFixed(0)}</p>}
                    </div>
                    <p style={{ fontSize: '0.7rem', color: '#0ea5e9', fontWeight: 600, margin: 0 }}>Tap for details →</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── PRODUCT MODAL ── */}
      {selected && (
        <div
          onClick={closeProduct}
          style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 0 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', width: '100%', maxWidth: '600px', borderRadius: '1.5rem 1.5rem 0 0', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 -8px 40px rgba(0,0,0,0.2)' }}
          >
            {/* Modal top bar */}
            <div style={{ position: 'sticky', top: 0, background: '#fff', padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderRadius: '1.5rem 1.5rem 0 0' }}>
              <p style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', margin: 0, flex: 1, marginRight: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected.name}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                {/* Share button */}
                <button
                  onClick={() => shareProduct(selected)}
                  title="Share product"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', borderRadius: '10px', background: '#f0f9ff', border: '1px solid #bae6fd', cursor: 'pointer', color: '#0284c7', transition: 'all 0.2s ease' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#e0f2fe'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#f0f9ff'; }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="16 6 12 2 8 6" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="2" x2="12" y2="15" strokeLinecap="round"/>
                  </svg>
                </button>
                {/* Close button */}
                <button
                  onClick={closeProduct}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', borderRadius: '10px', background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#475569', fontSize: '1.2rem', lineHeight: 1 }}
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Image gallery */}
            {selected.image_urls && selected.image_urls.length > 0 && (
              <div style={{ position: 'relative', background: '#f8fafc' }}>
                <img
                  src={selected.image_urls[activeImage]}
                  alt={selected.name}
                  style={{ width: '100%', height: '280px', objectFit: 'contain', display: 'block' }}
                />
                {selected.image_urls.length > 1 && (
                  <>
                    {activeImage > 0 && (
                      <button onClick={() => setActiveImage(activeImage - 1)} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.4)', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
                    )}
                    {activeImage < selected.image_urls.length - 1 && (
                      <button onClick={() => setActiveImage(activeImage + 1)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.4)', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
                    )}
                    {/* Dots */}
                    <div style={{ position: 'absolute', bottom: '10px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '6px' }}>
                      {selected.image_urls.map((_, i) => (
                        <button key={i} onClick={() => setActiveImage(i)} style={{ width: i === activeImage ? '20px' : '8px', height: '8px', borderRadius: '999px', border: 'none', background: i === activeImage ? '#0ea5e9' : 'rgba(0,0,0,0.25)', cursor: 'pointer', transition: 'all 0.2s ease', padding: 0 }} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Thumbnail strip */}
            {selected.image_urls && selected.image_urls.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', padding: '10px 16px', overflowX: 'auto' }}>
                {selected.image_urls.map((url, i) => (
                  <img key={i} src={url} alt={i + ''} onClick={() => setActiveImage(i)} style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', cursor: 'pointer', border: i === activeImage ? '2.5px solid #0ea5e9' : '2px solid transparent', flexShrink: 0, transition: 'border 0.15s ease' }} />
                ))}
              </div>
            )}

            {/* YouTube embed */}
            {getYouTubeEmbed(selected.youtube_url) && (
              <div style={{ padding: '0 16px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ background: '#ff0000', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: '4px' }}>▶ YouTube</span>
                  <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>Product Video</span>
                </div>
                <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '12px', overflow: 'hidden' }}>
                  <iframe src={getYouTubeEmbed(selected.youtube_url)!} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }} allowFullScreen title={selected.name} />
                </div>
              </div>
            )}

            {/* Product details */}
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ flex: 1, marginRight: '12px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.72rem', background: '#f1f5f9', color: '#64748b', padding: '3px 10px', borderRadius: '999px' }}>{selected.condition}</span>
                    {selected.category && <span style={{ fontSize: '0.72rem', background: '#f0f9ff', color: '#0284c7', padding: '3px 10px', borderRadius: '999px' }}>{selected.category}</span>}
                  </div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3, margin: 0 }}>{selected.name}</h2>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1 }}>Rs.{Number(selected.price).toFixed(0)}</p>
                  {selected.original_price && (
                    <>
                      <p style={{ fontSize: '0.78rem', color: '#94a3b8', textDecoration: 'line-through', margin: '3px 0 0' }}>Rs.{Number(selected.original_price).toFixed(0)}</p>
                      {getDiscount(selected) && <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ef4444', margin: '1px 0 0' }}>{getDiscount(selected)}% OFF</p>}
                    </>
                  )}
                </div>
              </div>

              {selected.description && <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.7, marginBottom: '14px' }}>{selected.description}</p>}

              {/* Stock status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', padding: '10px 14px', borderRadius: '12px', background: selected.stock_count > 0 ? '#f0fdf4' : '#fef2f2', border: '1px solid ' + (selected.stock_count > 0 ? '#86efac' : '#fecaca') }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: selected.stock_count > 0 ? '#16a34a' : '#dc2626' }}>
                  {selected.stock_count > 0 ? '✓ In Stock (' + selected.stock_count + ' available)' : '✗ Out of Stock'}
                </span>
              </div>

              {/* Action buttons */}
              {selected.stock_count > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    onClick={() => enquireWhatsApp(selected)}
                    className="btn-green"
                    style={{ fontSize: '1rem', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 4c-4.93 0-8.93 4-8.93 8.94 0 1.58.41 3.12 1.2 4.47L3 21l3.7-1.26a8.92 8.92 0 0 0 4.35 1.13h.01c4.93 0 8.93-4 8.93-8.94 0-2.39-.93-4.63-2.39-6.31Z"/></svg>
                    Enquire on WhatsApp
                  </button>
                  <button
                    onClick={() => shareProduct(selected)}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: '#fff', color: '#475569', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s ease' }}
                    onMouseEnter={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = '#0ea5e9'; b.style.color = '#0ea5e9'; b.style.background = '#f0f9ff'; }}
                    onMouseLeave={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.borderColor = '#e2e8f0'; b.style.color = '#475569'; b.style.background = '#fff'; }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="17" height="17">
                      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="16 6 12 2 8 6" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="12" y1="2" x2="12" y2="15" strokeLinecap="round"/>
                    </svg>
                    Share this Product
                  </button>
                </div>
              ) : (
                <button disabled style={{ width: '100%', background: '#f1f5f9', color: '#94a3b8', border: 'none', borderRadius: '12px', padding: '1rem', fontSize: '1rem', fontWeight: 600, cursor: 'not-allowed' }}>Out of Stock</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Share copied toast */}
      {shareToast && (
        <div style={{ position: 'fixed', bottom: '90px', left: '50%', transform: 'translateX(-50%)', background: '#0f172a', color: '#fff', padding: '10px 20px', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 600, zIndex: 99999, boxShadow: '0 4px 20px rgba(0,0,0,0.3)', whiteSpace: 'nowrap', animation: 'popIn 0.3s ease both' }}>
          ✓ Product link copied to clipboard
        </div>
      )}

      <FloatingButtons page="products" />
      <PopupBanner page="products" />
    </div>
  );
}