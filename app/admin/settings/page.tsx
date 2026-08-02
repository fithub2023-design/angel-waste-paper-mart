'use client';

import { useEffect, useState } from 'react';
import { COMPANY_CONFIG } from '@/lib/config';

type Slot = { id: string; slot_label: string; is_active: boolean };
type BlockedDate = { id: string; blocked_date: string; reason: string | null };

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AdminSettingsPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [newSlot, setNewSlot] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newDateReason, setNewDateReason] = useState('');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [rangeReason, setRangeReason] = useState('');
  const [message, setMessage] = useState('');
  const [blocking, setBlocking] = useState(false);

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    const [sRes, dRes] = await Promise.all([fetch('/api/slots'), fetch('/api/blocked-dates')]);
    const [sData, dData] = await Promise.all([sRes.json(), dRes.json()]);
    setSlots(sData.slots || []);
    setBlockedDates(dData.dates || []);
  }

  async function addSlot() {
    if (!newSlot.trim()) return;
    await fetch('/api/slots', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slotLabel: newSlot.trim() }) });
    setNewSlot('');
    setMessage('Slot added');
    loadAll();
  }

  async function toggleSlot(slot: Slot) {
    await fetch('/api/slots', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: slot.id, isActive: !slot.is_active }) });
    loadAll();
  }

  async function deleteSlot(id: string) {
    await fetch('/api/slots', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setMessage('Slot removed');
    loadAll();
  }

  async function blockSingleDate() {
    if (!newDate) return;
    await fetch('/api/blocked-dates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: newDate, reason: newDateReason || null }) });
    setNewDate(''); setNewDateReason('');
    setMessage('Date blocked');
    loadAll();
  }

  async function blockWeekdays(dayIndexes: number[], reason: string) {
    setBlocking(true);
    const today = new Date();
    const datesToBlock: string[] = [];
    for (let i = 0; i < 90; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (dayIndexes.includes(d.getDay())) {
        datesToBlock.push(d.toISOString().split('T')[0]);
      }
    }
    await Promise.all(datesToBlock.map((date) =>
      fetch('/api/blocked-dates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, reason: reason || null }) }).catch(() => null)
    ));
    setMessage('Blocked ' + datesToBlock.length + ' dates');
    setBlocking(false);
    loadAll();
  }

  async function blockRange() {
    if (!rangeStart || !rangeEnd) { setMessage('Select both start and end dates'); return; }
    setBlocking(true);
    const start = new Date(rangeStart);
    const end = new Date(rangeEnd);
    const datesToBlock: string[] = [];
    const current = new Date(start);
    while (current <= end) {
      datesToBlock.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    await Promise.all(datesToBlock.map((date) =>
      fetch('/api/blocked-dates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, reason: rangeReason || 'Range block' }) }).catch(() => null)
    ));
    setMessage('Blocked ' + datesToBlock.length + ' dates in range');
    setRangeStart(''); setRangeEnd(''); setRangeReason('');
    setBlocking(false);
    loadAll();
  }

  async function unblockDate(id: string) {
    await fetch('/api/blocked-dates', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    loadAll();
  }

  async function unblockAll() {
    if (!confirm('Remove all blocked dates?')) return;
    await Promise.all(blockedDates.map((d) =>
      fetch('/api/blocked-dates', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: d.id }) })
    ));
    setMessage('All dates unblocked');
    loadAll();
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Pickup Settings</h1>
        <p className="text-gray-500">Manage time slots and blocked dates</p>
      </div>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl text-sm">{message}</div>}

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Time Slots</h2>
        <div className="space-y-2 mb-4">
          {slots.map((slot) => (
            <div key={slot.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
              <div className="flex items-center gap-3">
                <button onClick={() => toggleSlot(slot)} className={'w-10 h-6 rounded-full transition relative ' + (slot.is_active ? 'bg-green-500' : 'bg-gray-300')}>
                  <span className={'absolute top-1 w-4 h-4 bg-white rounded-full transition-all ' + (slot.is_active ? 'left-5' : 'left-1')} />
                </button>
                <span className={'text-sm font-medium ' + (slot.is_active ? 'text-gray-900' : 'text-gray-400 line-through')}>{slot.slot_label}</span>
              </div>
              <button onClick={() => deleteSlot(slot.id)} className="text-red-400 text-xs font-medium px-2 py-1 rounded-lg">Remove</button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="text" placeholder="e.g. 6:00 PM - 8:00 PM" value={newSlot} onChange={(e) => setNewSlot(e.target.value)} className="flex-1 border border-gray-300 rounded-xl p-2.5 text-sm" />
          <button onClick={addSlot} className="bg-green-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium">Add</button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Block Dates</h2>

        <div className="space-y-4">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Block a Single Date</p>
            <div className="flex flex-wrap gap-2">
              <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm" />
              <input type="text" placeholder="Reason (optional)" value={newDateReason} onChange={(e) => setNewDateReason(e.target.value)} className="flex-1 border border-gray-300 rounded-xl p-2.5 text-sm min-w-[120px]" />
              <button onClick={blockSingleDate} className="bg-red-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium">Block</button>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Block by Weekday (next 90 days)</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => blockWeekdays([0, 6], 'Weekend')} disabled={blocking} className="bg-orange-50 text-orange-700 border border-orange-200 text-sm font-medium px-4 py-2 rounded-xl disabled:opacity-50">Block Weekends</button>
              <button onClick={() => blockWeekdays([1, 2, 3, 4, 5], 'Weekday')} disabled={blocking} className="bg-blue-50 text-blue-700 border border-blue-200 text-sm font-medium px-4 py-2 rounded-xl disabled:opacity-50">Block Weekdays</button>
              {WEEKDAY_NAMES.map((day, i) => (
                <button key={day} onClick={() => blockWeekdays([i], day + 's')} disabled={blocking} className="bg-gray-50 text-gray-700 border border-gray-200 text-sm font-medium px-3 py-2 rounded-xl disabled:opacity-50">
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Block Date Range</p>
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <input type="date" value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm" />
                <span className="text-gray-400 text-sm">to</span>
                <input type="date" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm" />
              </div>
              <input type="text" placeholder="Reason" value={rangeReason} onChange={(e) => setRangeReason(e.target.value)} className="flex-1 border border-gray-300 rounded-xl p-2.5 text-sm min-w-[120px]" />
              <button onClick={blockRange} disabled={blocking} className="bg-red-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">
                {blocking ? 'Blocking...' : 'Block Range'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold text-gray-900">Blocked Dates ({blockedDates.length})</h2>
          {blockedDates.length > 0 && <button onClick={unblockAll} className="text-red-500 text-xs font-medium">Clear All</button>}
        </div>
        {blockedDates.length === 0 ? (
          <p className="text-sm text-gray-400">No dates blocked</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {blockedDates.map((d) => (
              <div key={d.id} className="flex items-center justify-between bg-red-50 rounded-xl px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">{new Date(d.blocked_date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  {d.reason && <p className="text-xs text-gray-500">{d.reason}</p>}
                </div>
                <button onClick={() => unblockDate(d.id)} className="text-red-400 text-xs px-2 py-1 rounded">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

<div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem' }}>
        <h2 style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem', marginBottom: '4px' }}>Bill & QR Settings</h2>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '12px' }}>These appear on every generated bill PDF</p>
        <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.6 }}>
          To update company name, address, phone, GSTIN, QR scan URL, and QR caption — edit <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>lib/config.ts</code> in your project. These values are used in the PDF bill generator and the homepage footer.
        </p>
        <div style={{ marginTop: '10px', background: '#f8fafc', borderRadius: '10px', padding: '10px 14px', fontFamily: 'monospace', fontSize: '0.78rem', color: '#475569', lineHeight: 1.8 }}>
          <div>name: <strong>'{COMPANY_CONFIG.name}'</strong></div>
          <div>address: <strong>'{COMPANY_CONFIG.address}'</strong></div>
          <div>phone: <strong>'{COMPANY_CONFIG.phone}'</strong></div>
          <div>bookingUrl (QR): <strong>'{COMPANY_CONFIG.bookingUrl}'</strong></div>
        </div>
      </div>


    </div>
  );
}