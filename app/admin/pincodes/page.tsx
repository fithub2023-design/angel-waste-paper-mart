'use client';

import { useEffect, useState } from 'react';

type Pincode = { id: string; code: string; area: string; is_active: boolean };

export default function AdminPincodesPage() {
  const [pincodes, setPincodes] = useState<Pincode[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newArea, setNewArea] = useState('');
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  function showMsg(msg: string) { setMessage(msg); setTimeout(() => setMessage(''), 3000); }

  async function load() {
    const res = await fetch('/api/admin/pincodes');
    const data = await res.json();
    setPincodes(data.pincodes || []);
  }

  useEffect(() => { load(); }, []);

  async function handleAdd() {
    if (!newCode.trim() || !newArea.trim()) { showMsg('Enter both pincode and area'); return; }
    if (newCode.length !== 6) { showMsg('Pincode must be 6 digits'); return; }
    setAdding(true);
    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: newCode.trim(), area: newArea.trim() }),
      });
      const data = await res.json();
      if (res.ok) { setNewCode(''); setNewArea(''); showMsg('Pincode added'); load(); }
      else showMsg(data.error || 'Failed to add');
    } finally { setAdding(false); }
  }

  async function handleDelete(id: string, code: string) {
    if (!confirm('Remove pincode ' + code + ' from service area?')) return;
    await fetch('/api/admin/pincodes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    showMsg('Pincode removed');
    load();
  }

  const inputStyle = { border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '8px 12px', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none' };

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Service Pincodes</h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>Manage which pincodes are eligible for pickup</p>

      {message && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '10px 14px', color: '#16a34a', fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 600 }}>{message}</div>}

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.25rem' }}>
        <p style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', marginBottom: '12px' }}>Add New Pincode</p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input type="text" placeholder="Pincode (e.g. 600006)" value={newCode} onChange={(e) => setNewCode(e.target.value.replace(/\D/g, '').slice(0, 6))} style={{ ...inputStyle, width: '150px' }} />
          <input type="text" placeholder="Area name (e.g. T.Nagar)" value={newArea} onChange={(e) => setNewArea(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: '160px' }} />
          <button onClick={handleAdd} disabled={adding} style={{ background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: '#fff', border: 'none', borderRadius: '10px', padding: '8px 20px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', opacity: adding ? 0.6 : 1, fontFamily: 'inherit' }}>
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
        {pincodes.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No pincodes added yet</div>
        ) : (
          pincodes.map((p, i) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: i < pincodes.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '3px 10px', fontWeight: 700, fontSize: '0.875rem', color: '#0284c7' }}>{p.code}</span>
                <span style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 500 }}>{p.area}</span>
              </div>
              <button onClick={() => handleDelete(p.id, p.code)} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}