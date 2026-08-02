'use client';

import { useState } from 'react';
import { COMPANY_CONFIG } from '@/lib/config';

export default function FloatingButtons() {
  const [showLocations, setShowLocations] = useState(false);

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '16px', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 40 }}>
      {showLocations && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '10px', boxShadow: '0 8px 30px rgba(0,0,0,0.15)', marginBottom: '4px', minWidth: '200px', animation: 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both' }}>
          {COMPANY_CONFIG.branches.map((branch, i) => (
            <a key={i} href={branch.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '8px', borderRadius: '10px', textDecoration: 'none', marginBottom: i < COMPANY_CONFIG.branches.length - 1 ? '4px' : 0, transition: 'background 0.15s' }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#f0f9ff'; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#0ea5e9" style={{ flexShrink: 0, marginTop: '2px' }}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f172a', marginBottom: '1px' }}>{branch.name}</p>
                <p style={{ fontSize: '0.7rem', color: '#64748b', lineHeight: 1.4 }}>{branch.address}</p>
              </div>
            </a>
          ))}
        </div>
      )}

      <a href={'https://wa.me/' + COMPANY_CONFIG.whatsapp + '?text=Hi, I want to book a scrap pickup'} target="_blank" rel="noopener noreferrer" className="fab fab-whatsapp" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" fill="white" width="24" height="24"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 4c-4.93 0-8.93 4-8.93 8.94 0 1.58.41 3.12 1.2 4.47L3 21l3.7-1.26a8.92 8.92 0 0 0 4.35 1.13h.01c4.93 0 8.93-4 8.93-8.94 0-2.39-.93-4.63-2.39-6.31ZM12.05 19.4a7.42 7.42 0 0 1-3.8-1.04l-.27-.16-2.83.97.93-2.76-.18-.28a7.4 7.4 0 0 1-1.14-3.95c0-4.1 3.33-7.43 7.44-7.43a7.4 7.4 0 0 1 5.26 2.18 7.38 7.38 0 0 1 2.18 5.26c0 4.1-3.34 7.43-7.44 7.43Zm4.08-5.57c-.22-.11-1.32-.65-1.53-.73-.2-.08-.35-.11-.5.11-.15.22-.58.73-.71.88-.13.15-.26.16-.48.05-.22-.11-.93-.34-1.78-1.1-.66-.58-1.1-1.31-1.23-1.53-.13-.22-.01-.34.1-.45.1-.1.22-.26.33-.4.11-.13.15-.22.22-.37.07-.15.04-.28-.02-.4-.06-.11-.5-1.2-.69-1.65-.18-.43-.36-.37-.5-.38h-.43c-.15 0-.39.05-.59.28-.2.22-.78.76-.78 1.85 0 1.09.8 2.14.91 2.29.11.15 1.57 2.4 3.8 3.36.53.23.95.36 1.27.47.53.17 1.02.14 1.4.09.43-.06 1.32-.54 1.5-1.06.19-.52.19-.96.13-1.06-.06-.1-.2-.15-.42-.26Z"/></svg>
      </a>

      <a href={'tel:' + COMPANY_CONFIG.phone} className="fab fab-call" aria-label="Call">
        <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.21 2.2Z"/></svg>
      </a>

      <button onClick={() => setShowLocations(!showLocations)} className="fab" style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', border: 'none', cursor: 'pointer' }} aria-label="Locations">
        <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
      </button>
    </div>
  );
}