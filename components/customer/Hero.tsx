import Link from 'next/link';

export default function Hero() {
  return (
    <section style={{ position: 'relative', padding: 'clamp(3rem, 8vw, 5rem) 1rem clamp(4rem, 10vw, 6rem)', textAlign: 'center', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)', width: '700px', height: '420px', background: 'radial-gradient(ellipse, rgba(14,165,233,0.12) 0%, transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' }} />

      <div className="relative max-w-3xl mx-auto animate-fade-up">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 16px', borderRadius: '999px', background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.18)', marginBottom: '20px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'float 2s ease-in-out infinite' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0284c7', letterSpacing: '0.04em' }}>Angel Waste Paper Mart</span>
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, marginBottom: '12px' }}>
          Sell Your Scrap at the
          <span style={{ display: 'block', background: 'linear-gradient(135deg, #0ea5e9 0%, #22c55e 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Best Price
          </span>
        </h1>

        <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '16px' }}>Doorstep pickup — fast, trusted, and eco-friendly</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginBottom: '32px' }}>
          {['⚡ Fast pickup', '💰 Best market price', '🌿 Trusted & local', '📅 Easy scheduling'].map((item) => (
            <span key={item} style={{ padding: '5px 12px', borderRadius: '999px', background: '#fff', border: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', fontWeight: 500, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>{item}</span>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <Link href="/book" className="btn-primary animate-glow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Book Pickup
          </Link>
          <Link href="/products" className="btn-secondary">View Products</Link>
          <a href="tel:+919876543210" className="btn-secondary">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.21 2.2Z"/></svg>
            Call Now
          </a>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#cbd5e1', animation: 'float 2.5s ease-in-out infinite' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round"/></svg>
      </div>
    </section>
  );
}