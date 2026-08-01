'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Category = { id: string; name: string; rate_per_kg: number };
type QItem = { rowId: string; particular: string; qty: string; unit: string; ratePerUnit: string };

function makeId() { return Math.random().toString(36).slice(2, 9); }

export default function NewQuotationPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [partyName, setPartyName] = useState('');
  const [partyMobile, setPartyMobile] = useState('');
  const [partyAddress, setPartyAddress] = useState('');
  const [items, setItems] = useState<QItem[]>([{ rowId: makeId(), particular: '', qty: '', unit: 'kg', ratePerUnit: '' }]);
  const [taxPercent, setTaxPercent] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [validDays, setValidDays] = useState('7');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetch('/api/rates').then((r) => r.json()).then((d) => {
      if (!isMounted) return;
      const cats: Category[] = [];
      const seen: Record<string, boolean> = {};
      (d.rates || []).forEach((r: { category_id: string; rate_per_kg: number; categories: { name: string } | null }) => {
        if (!seen[r.category_id] && r.categories) {
          seen[r.category_id] = true;
          cats.push({ id: r.category_id, name: r.categories.name, rate_per_kg: r.rate_per_kg });
        }
      });
      setCategories(cats);
    });
    return () => { isMounted = false; };
  }, []);

  function updateItem(rowId: string, field: keyof QItem, value: string) {
    setItems(items.map((it) => {
      if (it.rowId !== rowId) return it;
      const updated = Object.assign({}, it, { [field]: value });
      if (field === 'particular') {
        const cat = categories.find((c) => c.name === value);
        if (cat) updated.ratePerUnit = String(cat.rate_per_kg);
      }
      return updated;
    }));
  }

  function rowSubtotal(item: QItem): number {
    return (Number(item.qty) || 0) * (Number(item.ratePerUnit) || 0);
  }

  const subtotal = items.reduce((s, it) => s + rowSubtotal(it), 0);
  const taxAmount = subtotal * (Number(taxPercent) || 0) / 100;
  const total = subtotal + taxAmount - (Number(discount) || 0);

  async function handleSubmit() {
    if (!partyName.trim()) { setError('Enter party name'); return; }
    const validItems = items.filter((it) => it.particular && Number(it.qty) > 0 && Number(it.ratePerUnit) > 0);
    if (validItems.length === 0) { setError('Add at least one item'); return; }

    setSubmitting(true);
    try {
      const res = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partyName, partyMobile, partyAddress,
          items: validItems.map((it) => ({ particular: it.particular, qty: Number(it.qty), unit: it.unit, ratePerUnit: Number(it.ratePerUnit), subtotal: rowSubtotal(it) })),
          taxPercent: Number(taxPercent), discount: Number(discount), validDays: Number(validDays), notes,
        }),
      });
      const data = await res.json();
      if (res.ok) router.push('/admin/quotations/' + data.quotation.id);
      else setError(data.error || 'Failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">New Quotation</h1>
      <p className="text-gray-500 mb-6">Create a purchase quotation for scrap acquisition</p>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <input type="text" placeholder="Party / Supplier Name" value={partyName} onChange={(e) => setPartyName(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base" />
        <input type="tel" placeholder="Mobile" value={partyMobile} onChange={(e) => setPartyMobile(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base" />
        <input type="text" placeholder="Address" value={partyAddress} onChange={(e) => setPartyAddress(e.target.value)} className="border border-gray-300 rounded-xl p-3 text-base" />
      </div>

      <div className="space-y-3 mb-4">
        {items.map((item) => (
          <div key={item.rowId} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                list={'cats-' + item.rowId}
                placeholder="Item / Material"
                value={item.particular}
                onChange={(e) => updateItem(item.rowId, 'particular', e.target.value)}
                className="border border-gray-300 rounded-lg p-2.5 text-sm flex-1 min-w-[120px]"
              />
              <datalist id={'cats-' + item.rowId}>
                {categories.map((c) => <option key={c.id} value={c.name} />)}
              </datalist>
              <input type="number" placeholder="Qty" value={item.qty} onChange={(e) => updateItem(item.rowId, 'qty', e.target.value)} className="border border-gray-300 rounded-lg p-2.5 text-sm w-20" />
              <select value={item.unit} onChange={(e) => updateItem(item.rowId, 'unit', e.target.value)} className="border border-gray-300 rounded-lg p-2.5 text-sm w-20">
                <option value="kg">kg</option>
                <option value="nos">nos</option>
                <option value="ton">ton</option>
              </select>
              <input type="number" placeholder="Rate" value={item.ratePerUnit} onChange={(e) => updateItem(item.rowId, 'ratePerUnit', e.target.value)} className="border border-gray-300 rounded-lg p-2.5 text-sm w-24" />
              <span className="flex items-center text-sm font-medium text-gray-700 min-w-[70px]">Rs.{rowSubtotal(item).toFixed(2)}</span>
              {items.length > 1 && <button onClick={() => setItems(items.filter((it) => it.rowId !== item.rowId))} className="text-red-400 text-sm">Remove</button>}
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setItems(items.concat([{ rowId: makeId(), particular: '', qty: '', unit: 'kg', ratePerUnit: '' }]))} className="text-green-600 text-sm font-medium mb-5 block">+ Add Item</button>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div><label className="block text-xs text-gray-500 mb-1">Tax %</label><input type="number" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm w-full" /></div>
        <div><label className="block text-xs text-gray-500 mb-1">Discount Rs.</label><input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm w-full" /></div>
        <div><label className="block text-xs text-gray-500 mb-1">Valid (days)</label><input type="number" value={validDays} onChange={(e) => setValidDays(e.target.value)} className="border border-gray-300 rounded-xl p-2.5 text-sm w-full" /></div>
      </div>

      <div className="mb-5">
        <label className="block text-sm text-gray-700 mb-1">Notes / Terms</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="border border-gray-300 rounded-xl p-3 text-base w-full" placeholder="Payment terms, delivery, conditions..." />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 max-w-sm ml-auto space-y-2 mb-5">
        <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>Rs.{subtotal.toFixed(2)}</span></div>
        {Number(taxPercent) > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Tax ({taxPercent}%)</span><span>Rs.{taxAmount.toFixed(2)}</span></div>}
        {Number(discount) > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Discount</span><span>-Rs.{Number(discount).toFixed(2)}</span></div>}
        <div className="flex justify-between pt-2 border-t border-gray-200 font-bold"><span>Total</span><span className="text-green-700">Rs.{total.toFixed(2)}</span></div>
      </div>

      <button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto bg-green-600 text-white font-semibold px-6 py-3 rounded-xl disabled:opacity-50">
        {submitting ? 'Creating...' : 'Create Quotation'}
      </button>
    </div>
  );
}