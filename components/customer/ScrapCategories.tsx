'use client';

import { useEffect, useState } from 'react';

type Category = { id: string; name: string; emoji: string | null; image_url: string | null; bg_color: string | null; description: string | null; is_visible: boolean };

const BG_MAP: Record<string, string> = {
  'bg-gray-100': '#f3f4f6', 'bg-yellow-50': '#fefce8', 'bg-blue-50': '#eff6ff',
  'bg-green-50': '#f0fdf4', 'bg-pink-50': '#fdf2f8', 'bg-orange-50': '#fff7ed',
  'bg-teal-50': '#f0fdfa', 'bg-amber-50': '#fffbeb', 'bg-purple-50': '#faf5ff', 'bg-red-50': '#fef2f2',
};

const FALLBACK = [
  { id:'1', name:'Iron',      emoji:'⚙️', image_url:null, bg_color:'bg-gray-100',  description:'Steel & iron',   is_visible:true },
  { id:'2', name:'Paper',     emoji:'📰', image_url:null, bg_color:'bg-yellow-50', description:'Newspapers',     is_visible:true },
  { id:'3', name:'Books',     emoji:'📚', image_url:null, bg_color:'bg-blue-50',   description:'Textbooks',      is_visible:true },
  { id:'4', name:'Cardboard', emoji:'📦', image_url:null, bg_color:'bg-orange-50', description:'Packaging',      is_visible:true },
  { id:'5', name:'Plastic',   emoji:'♻️', image_url:null, bg_color:'bg-teal-50',   description:'All plastic',    is_visible:true },
  { id:'6', name:'Copper',    emoji:'🪙', image_url:null, bg_color:'bg-amber-50',  description:'Copper items',   is_visible:true },
  { id:'7', name:'Brass',     emoji:'🔩', image_url:null, bg_color:'bg-orange-50', description:'Brass fittings', is_visible:true },
  { id:'8', name:'E-Waste',   emoji:'💻', image_url:null, bg_color:'bg-purple-50', description:'Electronics',    is_visible:true },
];

export default function ScrapCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/categories').then((r) => r.json()).then((d) => {
      if (isMounted) setCategories((d.categories || []).filter((c: Category) => c.is_visible !== false));
    });
    return () => { isMounted = false; };
  }, []);

  const display = categories.length > 0 ? categories : FALLBACK;

  return (
    <section style={{ padding: '0 1rem 3.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <span className="section-label">What We Buy</span>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>All Major Scrap Categories</h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Best rates guaranteed — right at your doorstep</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '12px' }} className="card-grid">
        {display.map((cat) => {
          const bg = cat.bg_color ? (BG_MAP[cat.bg_color] || '#f0f9ff') : '#f0f9ff';
          return (
            <div key={cat.id} className="fresh-card" style={{ padding: '14px 8px', textAlign: 'center', cursor: 'default', background: bg }}>
              <div style={{ width: '44px', height: '44px', margin: '0 auto 8px', borderRadius: '12px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.7)', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                {cat.image_url ? (
                  <img src={cat.image_url} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{cat.emoji || '♻️'}</span>
                )}
              </div>
              <p style={{ fontWeight: 700, fontSize: '0.8rem', color: '#1e293b', lineHeight: 1.2 }}>{cat.name}</p>
              {cat.description && <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '3px' }}>{cat.description}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}