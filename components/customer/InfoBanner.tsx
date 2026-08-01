'use client';

import { useEffect, useState } from 'react';

type Banner = { id: string; text_1: string; text_2: string | null };
type Props  = { page: 'home' | 'book' | 'products' };

export default function InfoBanner({ page }: Props) {
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/banners?page=' + page).then((r) => r.json()).then((d) => { if (isMounted) setBanners(d.banners || []); });
    return () => { isMounted = false; };
  }, [page]);

  if (banners.length === 0) return null;

  return (
    <div style={{ width: '100%' }}>
      {banners.map((banner) => (
        <div key={banner.id} style={{ width: '100%', overflow: 'hidden', padding: '10px 0', background: 'linear-gradient(90deg, #0ea5e9, #22c55e)', color: '#fff' }}>
          <div style={{ display: 'flex', overflow: 'hidden' }}>
            <div className="animate-marquee" style={{ whiteSpace: 'nowrap', alignItems: 'center', gap: '2rem' }}>
              {[1, 2, 3].map((n) => (
                <span key={n} style={{ fontSize: '0.85rem', fontWeight: 600, padding: '0 2.5rem' }}>
                  {banner.text_1}{banner.text_2 ? '   •   ' + banner.text_2 : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}