'use client';

import Link from 'next/link';
import { COMPANY_CONFIG } from '@/lib/config';

type Props = { page?: 'home' | 'book' | 'products' };

const WA_ICON = (
  <svg viewBox="0 0 24 24" fill="white" width="22" height="22"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 4c-4.93 0-8.93 4-8.93 8.94 0 1.58.41 3.12 1.2 4.47L3 21l3.7-1.26a8.92 8.92 0 0 0 4.35 1.13h.01c4.93 0 8.93-4 8.93-8.94 0-2.39-.93-4.63-2.39-6.31ZM12.05 19.4a7.42 7.42 0 0 1-3.8-1.04l-.27-.16-2.83.97.93-2.76-.18-.28a7.4 7.4 0 0 1-1.14-3.95c0-4.1 3.33-7.43 7.44-7.43a7.4 7.4 0 0 1 5.26 2.18 7.38 7.38 0 0 1 2.18 5.26c0 4.1-3.34 7.43-7.44 7.43Zm4.08-5.57c-.22-.11-1.32-.65-1.53-.73-.2-.08-.35-.11-.5.11-.15.22-.58.73-.71.88-.13.15-.26.16-.48.05-.22-.11-.93-.34-1.78-1.1-.66-.58-1.1-1.31-1.23-1.53-.13-.22-.01-.34.1-.45.1-.1.22-.26.33-.4.11-.13.15-.22.22-.37.07-.15.04-.28-.02-.4-.06-.11-.5-1.2-.69-1.65-.18-.43-.36-.37-.5-.38h-.43c-.15 0-.39.05-.59.28-.2.22-.78.76-.78 1.85 0 1.09.8 2.14.91 2.29.11.15 1.57 2.4 3.8 3.36.53.23.95.36 1.27.47.53.17 1.02.14 1.4.09.43-.06 1.32-.54 1.5-1.06.19-.52.19-.96.13-1.06-.06-.1-.2-.15-.42-.26Z"/></svg>
);

const CALL_ICON = (
  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.21 2.2Z"/></svg>
);

const HOME_ICON = (
  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
);

const PRODUCTS_ICON = (
  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm0 10c-1.66 0-3-1.34-3-3h2c0 .55.45 1 1 1s1-.45 1-1h2c0 1.66-1.34 3-3 3z"/></svg>
);

const BOOK_ICON = (
  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>
);

type FabProps = {
  href: string;
  bg: string;
  shadow: string;
  icon: React.ReactNode;
  label: string;
  external?: boolean;
  isButton?: boolean;
};

function Fab({ href, bg, shadow, icon, label, external, isButton }: FabProps) {
  const inner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <div style={{ width: '3.25rem', height: '3.25rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, boxShadow: '0 4px 18px ' + shadow, transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}>
        {icon}
      </div>
      <span style={{ fontSize: '9px', fontWeight: 700, color: '#334155', letterSpacing: '0.02em', whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.92)', padding: '2px 6px', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
        {label}
      </span>
    </div>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}
        onMouseEnter={(e) => { const fab = (e.currentTarget as HTMLElement).querySelector('div > div') as HTMLElement; if (fab) { fab.style.transform = 'scale(1.12) translateY(-2px)'; } }}
        onMouseLeave={(e) => { const fab = (e.currentTarget as HTMLElement).querySelector('div > div') as HTMLElement; if (fab) { fab.style.transform = 'scale(1) translateY(0)'; } }}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} style={{ textDecoration: 'none' }}
      onMouseEnter={(e) => { const fab = (e.currentTarget as HTMLElement).querySelector('div > div') as HTMLElement; if (fab) { fab.style.transform = 'scale(1.12) translateY(-2px)'; } }}
      onMouseLeave={(e) => { const fab = (e.currentTarget as HTMLElement).querySelector('div > div') as HTMLElement; if (fab) { fab.style.transform = 'scale(1) translateY(0)'; } }}
    >
      {inner}
    </Link>
  );
}

export default function FloatingButtons({ page = 'home' }: Props) {
  const waHref = 'https://wa.me/' + COMPANY_CONFIG.whatsapp + '?text=Hi, I want to book a scrap pickup';
  const callHref = 'tel:' + COMPANY_CONFIG.phone;

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '14px', display: 'flex', flexDirection: 'column', gap: '14px', zIndex: 40 }}>
      {page === 'home' && (
        <>
          <Fab href={waHref} bg="linear-gradient(135deg,#25d366,#128c7e)" shadow="rgba(37,211,102,0.35)" icon={WA_ICON} label="WhatsApp" external />
          <Fab href={callHref} bg="linear-gradient(135deg,#0ea5e9,#0369a1)" shadow="rgba(14,165,233,0.35)" icon={CALL_ICON} label="Call Us" external />
        </>
      )}

      {page === 'book' && (
        <>
          <Fab href="/" bg="linear-gradient(135deg,#334155,#0f172a)" shadow="rgba(0,0,0,0.25)" icon={HOME_ICON} label="Home" />
          <Fab href="/products" bg="linear-gradient(135deg,#7c3aed,#5b21b6)" shadow="rgba(124,58,237,0.35)" icon={PRODUCTS_ICON} label="Products" />
        </>
      )}

      {page === 'products' && (
        <>
        {/*}  <Fab href={waHref} bg="linear-gradient(135deg,#25d366,#128c7e)" shadow="rgba(37,211,102,0.35)" icon={WA_ICON} label="WhatsApp" external />
          <Fab href={callHref} bg="linear-gradient(135deg,#0ea5e9,#0369a1)" shadow="rgba(14,165,233,0.35)" icon={CALL_ICON} label="Call Us" external />
          */}<Fab href="/" bg="linear-gradient(135deg,#334155,#0f172a)" shadow="rgba(0,0,0,0.25)" icon={HOME_ICON} label="Home" />
          <Fab href="/book" bg="linear-gradient(135deg,#22c55e,#16a34a)" shadow="rgba(34,197,94,0.35)" icon={BOOK_ICON} label="Book Pickup" />
        </>
      )}
    </div>
  );
}