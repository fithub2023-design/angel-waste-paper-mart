'use client';

import { useEffect, useState } from 'react';

type InvRow = { total_collected_kg: number; total_sold_kg: number; current_stock_kg: number; categories: { name: string } | null };
type InvItem = { particular: string; weight_kg: number; created_at: string; category_id: string | null };

const PERIODS = ['Week', 'Month', 'Year', 'All'];

function inRange(dateStr: string, period: string, cs: string, ce: string): boolean {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 86400000;
  if (period === 'Week')   return diff <= 7;
  if (period === 'Month')  return diff <= 31;
  if (period === 'Year')   return diff <= 365;
  if (period === 'Custom') return dateStr >= cs && dateStr <= ce;
  return true;
}

export default function AdminInventoryPage() {
  const [rows,        setRows]        = useState<InvRow[]>([]);
  const [customItems, setCustomItems] = useState<Record<string, number>>({});
  const [loading,     setLoading]     = useState(true);
  const [period,      setPeriod]      = useState('All');
  const [customStart, setCustomStart] = useState('');
  const [customEnd,   setCustomEnd]   = useState('');
  const [rawItems,    setRawItems]    = useState<InvItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const res = await fetch('/api/inventory');
        const data = await res.json();
        if (isMounted) {
          setRows(data.inventory || []);
          setRawItems(data.rawItems || []);
          setCustomItems(data.customItems || {});
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  const filteredCustom: Record<string, number> = {};
  rawItems
    .filter((it) => inRange(it.created_at || '', period, customStart, customEnd))
    .forEach((it) => {
      const key = it.particular.replace(' (nos)', '').trim();
      filteredCustom[key] = (filteredCustom[key] || 0) + Number(it.weight_kg);
    });

  const btnStyle = (active: boolean) => ({
    padding: '6px 14px', borderRadius: '10px', border: 'none', fontWeight: 600,
    fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
    background: active ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#fff',
    color: active ? '#fff' : '#475569',
    boxShadow: active ? '0 3px 10px rgba(14,165,233,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
    border: active ? 'none' : '1px solid #e2e8f0',
  } as React.CSSProperties);

  const th = { padding: '10px 16px', fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' as const, letterSpacing: '0.06em', textAlign: 'left' as const, background: '#f8fafc' };
  const td = { padding: '12px 16px', fontSize: '0.875rem', color: '#475569', borderBottom: '1px solid #f8fafc' };

  return (
    <div style={{ maxWidth: '900px' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Inventory</h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.25rem' }}>Stock levels by scrap category</p>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.25rem', alignItems: 'center' }}>
        {PERIODS.map((p) => <button key={p} onClick={() => setPeriod(p)} style={btnStyle(period === p)}>{p}</button>)}
        <button onClick={() => setPeriod('Custom')} style={btnStyle(period === 'Custom')}>Custom</button>
        {period === 'Custom' && (
          <>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '5px 8px', fontSize: '0.8rem', fontFamily: 'inherit', outline: 'none' }} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>to</span>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '5px 8px', fontSize: '0.8rem', fontFamily: 'inherit', outline: 'none' }} />
          </>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Loading...</div>
      ) : (
        <>
          {rows.length > 0 && (
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden', marginBottom: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={th}>Category</th>
                    <th style={{ ...th, textAlign: 'right' }}>Collected</th>
                    <th style={{ ...th, textAlign: 'right' }}>Sold</th>
                    <th style={{ ...th, textAlign: 'right' }}>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td style={{ ...td, fontWeight: 600, color: '#0f172a' }}>{row.categories ? row.categories.name : '-'}</td>
                      <td style={{ ...td, textAlign: 'right' }}>{row.total_collected_kg} kg</td>
                      <td style={{ ...td, textAlign: 'right' }}>{row.total_sold_kg} kg</td>
                      <td style={{ ...td, textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>{row.current_stock_kg} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {Object.keys(filteredCustom).length > 0 && (
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <p style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.875rem' }}>Custom Items (from bills)</p>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={th}>Item Name</th>
                    <th style={{ ...th, textAlign: 'right' }}>Total Collected</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(filteredCustom).map(([name, weight]) => (
                    <tr key={name}>
                      <td style={{ ...td, color: '#0f172a' }}>{name}</td>
                      <td style={{ ...td, textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>{weight} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {rows.length === 0 && Object.keys(filteredCustom).length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>No inventory data for this period.</div>
          )}
        </>
      )}
    </div>
  );
}