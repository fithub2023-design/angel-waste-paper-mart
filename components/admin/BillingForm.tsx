'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Category = { id: string; name: string; rate_per_kg: number };
type WeightEntry = { id: string; value: string };
type LineItem = {
  rowId: string;
  categoryId: string;
  particular: string;
  isCustom: boolean;
  ratePerKg: string;
  unit: 'kg' | 'nos';
  weightEntries: WeightEntry[];
};

type Props = {
  prefillName?: string;
  prefillMobile?: string;
  prefillAddress?: string;
};

function makeId() { return Math.random().toString(36).slice(2, 10); }

export default function BillingForm({ prefillName = '', prefillMobile = '', prefillAddress = '' }: Props) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [customerName, setCustomerName] = useState(prefillName);
  const [customerMobile, setCustomerMobile] = useState(prefillMobile);
  const [customerAddress, setCustomerAddress] = useState(prefillAddress);
  const [contactSuggestions, setContactSuggestions] = useState<{ mobile: string; name: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [thermalMode, setThermalMode] = useState(false);
 function localDateStr() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().split('T')[0];
  }

  function localTimeStr() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  }

  const [billDate, setBillDate] = useState(localDateStr());
  const [billTime, setBillTime] = useState(localTimeStr());

  const [items, setItems] = useState<LineItem[]>([
    { rowId: makeId(), categoryId: '', particular: '', isCustom: false, ratePerKg: '', unit: 'kg', weightEntries: [{ id: makeId(), value: '' }] },
  ]);
  const [transportCharge, setTransportCharge] = useState('0');
  const [extraCharge, setExtraCharge] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
// eslint-disable-next-line react-compiler/react-compiler
useEffect(() => {
    if (prefillName) setCustomerName(prefillName);
    if (prefillMobile) setCustomerMobile(prefillMobile);
    if (prefillAddress) setCustomerAddress(prefillAddress);
  }, [prefillName, prefillMobile, prefillAddress]);

  useEffect(() => {
    let isMounted = true;
    async function fetchCategories() {
      try {
        const res = await fetch('/api/rates');
        const data = await res.json();
        const cats: Category[] = [];
        const seen: Record<string, boolean> = {};
        (data.rates || []).forEach((r: { category_id: string; rate_per_kg: number; categories: { name: string } | null }) => {
          if (!seen[r.category_id] && r.categories) {
            seen[r.category_id] = true;
            cats.push({ id: r.category_id, name: r.categories.name, rate_per_kg: r.rate_per_kg });
          }
        });
        if (isMounted) setCategories(cats);
      } catch {
        if (isMounted) setCategories([]);
      }
    }
    fetchCategories();
    return () => { isMounted = false; };
  }, []);

  async function handleMobileChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    setCustomerMobile(digits);
    if (digits.length >= 3) {
      try {
        const res = await fetch('/api/billing-contacts?q=' + digits);
        const data = await res.json();
        setContactSuggestions(data.contacts || []);
        setShowSuggestions((data.contacts || []).length > 0);
      } catch {
        setContactSuggestions([]);
      }
    } else {
      setShowSuggestions(false);
    }
  }

  function selectSuggestion(contact: { mobile: string; name: string }) {
    setCustomerMobile(contact.mobile);
    if (contact.name) setCustomerName(contact.name);
    setShowSuggestions(false);
  }

  function addRow() {
    setItems(items.concat([{ rowId: makeId(), categoryId: '', particular: '', isCustom: false, ratePerKg: '', unit: 'kg', weightEntries: [{ id: makeId(), value: '' }] }]));
  }

  function removeRow(rowId: string) {
    setItems(items.filter((it) => it.rowId !== rowId));
  }

  function updateRowCategory(rowId: string, value: string) {
    if (value === '__custom__') {
      setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { categoryId: '__custom__', particular: '', isCustom: true, ratePerKg: '' })));
      return;
    }
    const cat = categories.find((c) => c.id === value);
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { categoryId: value, particular: cat ? cat.name : '', isCustom: false, ratePerKg: cat ? String(cat.rate_per_kg) : '' })));
  }

  function updateRowField(rowId: string, field: keyof LineItem, value: string) {
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { [field]: value })));
  }

  function updateRowUnit(rowId: string, unit: 'kg' | 'nos') {
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { unit })));
  }

  function addWeightEntry(rowId: string) {
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { weightEntries: it.weightEntries.concat([{ id: makeId(), value: '' }]) })));
  }

  function removeWeightEntry(rowId: string, entryId: string) {
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { weightEntries: it.weightEntries.filter((w) => w.id !== entryId) })));
  }

  function updateWeightEntry(rowId: string, entryId: string, value: string) {
    setItems(items.map((it) => it.rowId !== rowId ? it : Object.assign({}, it, { weightEntries: it.weightEntries.map((w) => w.id === entryId ? Object.assign({}, w, { value }) : w) })));
  }

  function rowTotalWeight(item: LineItem): number {
    return item.weightEntries.reduce((sum, w) => sum + (Number(w.value) || 0), 0);
  }

  function rowSubtotal(item: LineItem): number {
    return rowTotalWeight(item) * (Number(item.ratePerKg) || 0);
  }

  function buildBillDateTime(): string {
    const [y, m, d] = billDate.split('-').map(Number);
    const [h, min]  = billTime.split(':').map(Number);
    const local = new Date(y, m - 1, d, h, min, 0);
    return local.toISOString();
  }

  const subtotal = items.reduce((sum, it) => sum + rowSubtotal(it), 0);
  const totalWeight = items.reduce((sum, it) => sum + rowTotalWeight(it), 0);
  const grandTotal = subtotal + (Number(transportCharge) || 0) + (Number(extraCharge) || 0) - (Number(discount) || 0);

  async function handleSubmit() {
    setError('');
    if (!customerName.trim()) { setError('Enter customer name'); return; }
   // if (!customerMobile.trim()) { setError('Enter customer mobile'); return; }
    const validItems = items.filter((it) => it.particular && rowTotalWeight(it) > 0 && Number(it.ratePerKg) > 0);
    if (validItems.length === 0) { setError('Add at least one valid item'); return; }

    setSubmitting(true);
    try {
      await fetch('/api/billing-contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: customerMobile, name: customerName }),
      });

      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerMobile,
          customerAddress,
          billDate: buildBillDateTime(),
          items: validItems.map((it) => ({
            category_id: it.categoryId === '__custom__' ? null : (it.categoryId || null),
            particular: it.particular + (it.unit === 'nos' ? ' (nos)' : ''),
            weight_kg: rowTotalWeight(it),
            rate_per_kg: Number(it.ratePerKg),
            subtotal: rowSubtotal(it),
          })),
          transportCharge: Number(transportCharge) || 0,
          extraCharge: Number(extraCharge) || 0,
          discount: Number(discount) || 0,
        }),
      });
      const data = await res.json();
      if (res.ok && data.invoice) {
        router.push('/admin/billing/' + data.invoice.id);
      } else {
        setError(data.error || 'Failed to create invoice');
      }
    } catch {
      setError('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm text-gray-600">Bill format:</span>
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
          <button onClick={() => setThermalMode(false)} className={'px-3 py-1.5 rounded-md text-xs font-medium ' + (!thermalMode ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>Full (A4)</button>
          <button onClick={() => setThermalMode(true)} className={'px-3 py-1.5 rounded-md text-xs font-medium ' + (thermalMode ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>Thermal (58mm)</button>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <input type="text" placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base" />
        <div className="relative">
          <input type="tel" placeholder="Mobile (Optional)" value={customerMobile} onChange={(e) => handleMobileChange(e.target.value)} onFocus={() => { if (contactSuggestions.length > 0) setShowSuggestions(true); }} className="border border-gray-300 rounded-xl p-3 text-base w-full" />
          {showSuggestions && (
            <div className="absolute z-10 bg-white border border-gray-200 rounded-xl shadow-lg mt-1 w-full max-h-40 overflow-y-auto">
              {contactSuggestions.map((c) => (
                <button key={c.mobile} type="button" onClick={() => selectSuggestion(c)} className="block w-full text-left px-3 py-2.5 hover:bg-gray-50 text-sm border-b border-gray-100 last:border-0">
                  <span className="font-medium">{c.mobile}</span>{c.name && <span className="text-gray-500"> - {c.name}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        <input type="text" placeholder="Address (optional)" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base" />
      </div>

      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Bill Date &amp; Time:</span>
        <input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none' }} />
        <input type="time" value={billTime} onChange={(e) => setBillTime(e.target.value)} style={{ border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none' }} />
        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Leave as-is for current date/time</span>
      </div>

      <div className="space-y-3 mb-4">
        {items.map((item) => (
          <div key={item.rowId} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex flex-wrap gap-2 mb-3">
              <select
                value={item.isCustom ? '__custom__' : item.categoryId}
                onChange={(e) => updateRowCategory(item.rowId, e.target.value)}
                className="border border-gray-300 rounded-lg p-2.5 text-sm flex-1 min-w-[140px]"
              >
                <option value="">Select item</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                <option value="__custom__">+ Other (custom)</option>
              </select>

              {item.isCustom && (
                <input
                  type="text"
                  placeholder="Item name"
                  value={item.particular}
                  onChange={(e) => updateRowField(item.rowId, 'particular', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2.5 text-sm flex-1 min-w-[120px]"
                />
              )}

              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button onClick={() => updateRowUnit(item.rowId, 'kg')} className={'px-3 py-1 rounded-md text-xs font-medium ' + (item.unit === 'kg' ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>kg</button>
                <button onClick={() => updateRowUnit(item.rowId, 'nos')} className={'px-3 py-1 rounded-md text-xs font-medium ' + (item.unit === 'nos' ? 'bg-white shadow text-gray-900' : 'text-gray-500')}>nos</button>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-gray-400 text-sm">₹</span>
                <input type="number" value={item.ratePerKg} onChange={(e) => updateRowField(item.rowId, 'ratePerKg', e.target.value)} placeholder="Rate" className="border border-gray-300 rounded-lg p-2 text-sm w-20" />
                <span className="text-gray-400 text-xs">/{item.unit}</span>
              </div>

              <button onClick={() => removeRow(item.rowId)} className="text-red-500 text-xs font-medium px-2">Remove</button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Weight entries</p>
              {item.weightEntries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-2">
                  <input type="number" value={entry.value} onChange={(e) => updateWeightEntry(item.rowId, entry.id, e.target.value)} placeholder={item.unit === 'kg' ? 'kg' : 'count'} className="border border-gray-300 rounded-lg p-2.5 text-sm flex-1" />
                  {item.weightEntries.length > 1 && (
                    <button onClick={() => removeWeightEntry(item.rowId, entry.id)} className="text-red-400 text-lg leading-none w-6">&times;</button>
                  )}
                </div>
              ))}
              <button onClick={() => addWeightEntry(item.rowId)} className="text-green-600 text-xs font-medium">+ Add entry</button>
            </div>

            <div className="flex justify-between mt-3 pt-3 border-t border-gray-100 text-sm">
              <span className="text-gray-500">Total: {rowTotalWeight(item).toFixed(2)} {item.unit}</span>
              <span className="font-semibold text-gray-900">₹{rowSubtotal(item).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      <button onClick={addRow} className="text-green-600 text-sm font-medium mb-5 block">+ Add Item</button>

      <div className="bg-white border border-gray-200 rounded-xl p-4 max-w-sm ml-auto space-y-3">
        <div className="flex justify-between text-sm"><span className="text-gray-500">Total Weight</span><span className="font-medium">{totalWeight.toFixed(2)} kg</span></div>
        <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="font-medium">₹{subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between items-center text-sm"><span className="text-gray-500">Transport</span><input type="number" value={transportCharge} onChange={(e) => setTransportCharge(e.target.value)} className="border border-gray-300 rounded-lg p-1.5 w-24 text-right text-sm" /></div>
        <div className="flex justify-between items-center text-sm"><span className="text-gray-500">Extra Charge</span><input type="number" value={extraCharge} onChange={(e) => setExtraCharge(e.target.value)} className="border border-gray-300 rounded-lg p-1.5 w-24 text-right text-sm" /></div>
        <div className="flex justify-between items-center text-sm"><span className="text-gray-500">Discount</span><input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="border border-gray-300 rounded-lg p-1.5 w-24 text-right text-sm" /></div>
        <div className="flex justify-between pt-2 border-t border-gray-200">
          <span className="font-bold text-gray-900">Grand Total</span>
          <span className="font-bold text-green-700 text-lg">₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <button onClick={handleSubmit} disabled={submitting} className="mt-5 w-full sm:w-auto bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 text-base">
        {submitting ? 'Creating Bill...' : 'Generate Bill'}
      </button>

      {thermalMode && (
        <p className="text-xs text-gray-400 mt-2">Thermal mode selected - bill will print in 58mm format after generation.</p>
      )}
    </div>
  );
}