'use client';

import Link from 'next/link';
import { COMPANY_CONFIG } from '@/lib/config';

export default function Footer() {
  return (
    <footer
      style={{
        background: '#0f172a',
        color: 'rgba(255,255,255,0.75)',
        padding: '3rem 1rem 1.5rem',
        marginTop: '2rem',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <h3
              style={{
                color: '#fff',
                fontWeight: 800,
                fontSize: '1.1rem',
                marginBottom: '8px',
              }}
            >
              {COMPANY_CONFIG.name}
            </h3>

            <p
              style={{
                fontSize: '0.8rem',
                lineHeight: 1.7,
                marginBottom: '12px',
                color: 'rgba(255,255,255,0.55)',
              }}
            >
              {COMPANY_CONFIG.aboutText}
            </p>

            <div
              style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              {COMPANY_CONFIG.social.facebook && (
                <a
                  href={COMPANY_CONFIG.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    textDecoration: 'none',
                    fontSize: '14px',
                    transition: 'background .2s',
                  }}
                >
                  f
                </a>
              )}

              {COMPANY_CONFIG.social.instagram && (
                <a
                  href={COMPANY_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    textDecoration: 'none',
                    fontSize: '12px',
                    transition: 'background .2s',
                  }}
                >
                  ig
                </a>
              )}

              {COMPANY_CONFIG.social.youtube && (
                <a
                  href={COMPANY_CONFIG.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    textDecoration: 'none',
                    fontSize: '12px',
                    transition: 'background .2s',
                  }}
                >
                  yt
                </a>
              )}
            </div>
          </div>

          <div>
            <h4
              style={{
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                marginBottom: '12px',
                letterSpacing: '.05em',
                textTransform: 'uppercase',
              }}
            >
              Quick Links
            </h4>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {[
                ['Home', '/'],
                ['Book Pickup', '/book'],
                ['View Products', '/products'],
               // ['Scrap Rates', '/rates'],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  style={{
                    fontSize: '0.875rem',
                    color: 'rgba(255,255,255,0.6)',
                    textDecoration: 'none',
                    transition: 'color .2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#38bdf8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color =
                      'rgba(255,255,255,0.6)';
                  }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4
              style={{
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                marginBottom: '12px',
                letterSpacing: '.05em',
                textTransform: 'uppercase',
              }}
            >
              Our Branches
            </h4>

            {COMPANY_CONFIG.branches.map((branch, i) => (
              <div key={i} style={{ marginBottom: '14px' }}>
                <p
                  style={{
                    fontWeight: 600,
                    color: '#38bdf8',
                    fontSize: '0.8rem',
                    marginBottom: '4px',
                  }}
                >
                  {branch.name}
                </p>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'rgba(255,255,255,0.5)',
                    lineHeight: 1.6,
                    marginBottom: '4px',
                  }}
                >
                  {branch.address}
                </p>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '4px',
                  }}
                >
                  {branch.phone}
                </p>

                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.75rem',
                    color: '#22c55e',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  Get Directions
                </a>
              </div>
            ))}
          </div>

          <div>
            <h4
              style={{
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                marginBottom: '12px',
                letterSpacing: '.05em',
                textTransform: 'uppercase',
              }}
            >
              Contact Us
            </h4>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <a
                href={`tel:${COMPANY_CONFIG.phone}`}
                style={{
                  fontSize: '0.875rem',
                  color: 'rgba(255,255,255,0.6)',
                  textDecoration: 'none',
                }}
              >
                {COMPANY_CONFIG.phone}
              </a>

              {COMPANY_CONFIG.email && (
                <a
                  href={`mailto:${COMPANY_CONFIG.email}`}
                  style={{
                    fontSize: '0.875rem',
                    color: 'rgba(255,255,255,0.6)',
                    textDecoration: 'none',
                  }}
                >
                  {COMPANY_CONFIG.email}
                </a>
              )}

              <a
                href={`https://wa.me/${COMPANY_CONFIG.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '0.875rem',
                  color: '#22c55e',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '0.75rem',
            color: 'rgba(255,255,255,0.3)',
          }}
        >
          <span>
            © {new Date().getFullYear()} {COMPANY_CONFIG.name}. All rights
            reserved.
          </span>

          <span>Made with ♻️ for a greener future</span>
        </div>
      </div>
    </footer>
  );
}