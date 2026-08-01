'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Popup = { id: string; title: string | null; body_text: string | null; image_url: string | null; button_text: string | null; button_url: string | null; bg_color: string; show_once: boolean };
type Props = { page: 'home' | 'book' | 'products' };

const BG: Record<string, string> = { white: '#ffffff', sky: '#f0f9ff', green: '#f0fdf4', blue: '#eff6ff' };

export default function PopupBanner({ page }: Props) {
  const [popup,   setPopup]   = useState<Popup | null>(null);
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/popup-banners?page=' + page).then((r) => r.json()).then((d) => {
      if (!isMounted || !d.popup) return;
      const p: Popup = d.popup;
      if (p.show_once) {
        const seen = localStorage.getItem('popup_seen_' + p.id);
        if (seen) return;
        localStorage.setItem('popup_seen_' + p.id, '1');
      }
      setPopup(p);
      setTimeout(() => { if (isMounted) setVisible(true); }, 700);
    });
    return () => { isMounted = false; };
  }, [page]);

  function handleClose() {
    setClosing(true);
    setTimeout(() => { setVisible(false); setPopup(null); setClosing(false); }, 280);
  }

  if (!popup || !visible) return null;

  const bg = BG[popup.bg_color] || '#ffffff';

  return (
    <div onClick={handleClose} style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', animation: closing ? 'fadeIn 0.28s ease reverse' : 'fadeIn 0.3s ease both' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ position: 'relative', width: '100%', maxWidth: '360px', borderRadius: '1.5rem', overflow: 'hidden', background: bg, boxShadow: '0 24px 80px rgba(0,0,0,0.2)', animation: closing ? 'popIn 0.28s ease reverse' : 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}>
        <button onClick={handleClose} style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 10, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.08)', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#475569', lineHeight: 1 }}>&times;</button>

        {popup.image_url && <img src={popup.image_url} alt={popup.title || ''} style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />}

        <div style={{ padding: '1.5rem' }}>
          {popup.title && <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>{popup.title}</h2>}
          {popup.body_text && <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.25rem' }}>{popup.body_text}</p>}
          <div style={{ display: 'flex', gap: '8px' }}>
            {popup.button_text && popup.button_url && (
              <Link href={popup.button_url} onClick={handleClose} className="btn-primary" style={{ flex: 1, fontSize: '0.875rem', padding: '0.75rem 1rem' }}>{popup.button_text}</Link>
            )}
            <button onClick={handleClose} className="btn-secondary" style={{ fontSize: '0.875rem', padding: '0.75rem 1.25rem' }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}