'use client';

import { useEffect, useState } from 'react';

type Rate = {
  id: string;
  rate_per_kg: number;
  category_id: string;
  categories: { name: string; slug: string; id: string } | null;
};

export default function AdminRatesPage() {
  const [rates, setRates] = useState<Rate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState('');
  const [message, setMessage] = useState('');
  const [newName, setNewName] = useState('');
  const [newRate, setNewRate] = useState('');
  const [addingNew, setAddingNew] = useState(false);

  async function loadRates() {
    setLoading(true);
    try {
      const res = await fetch('/api/rates');
      const data = await res.json();
      setRates(data.rates || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;
    fetch('/api/rates').then((r) => r.json()).then((d) => { if (isMounted) setRates(d.rates || []); }).finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  function showMsg(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleSave(id: string) {
    const rate = editValues[id];
    if (!rate) return;
    setSavingId(id);
    try {
      const res = await fetch('/api/rates/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ratePerKg: Number(rate) }),
      });
      if (res.ok) {
        showMsg('Rate updated');
        loadRates();
      } else {
        showMsg('Failed to update rate');
      }
    } finally {
      setSavingId('');
    }
  }

  async function handleHide(rateId: string, categoryId: string, catName: string) {
    if (!confirm('Hide "' + catName + '"? This removes it from homepage AND billing dropdown. You can re-add it later from the Categories panel.')) return;
    try {
      await Promise.all([
        fetch('/api/rates/' + rateId, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ categoryId: null }),
        }),
        fetch('/api/categories', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: categoryId, isVisible: false }),
        }),
      ]);
      showMsg(catName + ' hidden from homepage and billing. Re-enable from Categories panel.');
      loadRates();
    } catch {
      showMsg('Failed to hide category');
    }
  }

  async function handleDelete(rateId: string, categoryId: string, catName: string) {
    if (!confirm('Delete "' + catName + '" permanently? This cannot be undone and will remove it from billing too.')) return;
    try {
      const res = await fetch('/api/rates/' + rateId, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId }),
      });
      if (res.ok) {
        showMsg(catName + ' deleted');
        loadRates();
      } else {
        showMsg('Failed to delete');
      }
    } catch {
      showMsg('Failed to delete');
    }
  }

  async function handleAddNew() {
    if (!newName.trim() || !newRate) { showMsg('Enter item name and rate'); return; }
    setAddingNew(true);
    try {
      const res = await fetch('/api/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), ratePerKg: Number(newRate) }),
      });
      if (res.ok) {
        showMsg('New item added');
        setNewName('');
        setNewRate('');
        loadRates();
      } else {
        const d = await res.json();
        showMsg(d.error || 'Failed to add item');
      }
    } finally {
      setAddingNew(false);
    }
  }

  if (loading) return <div className="text-gray-400">Loading rates...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Scrap Rates</h1>
      <p className="text-gray-500 mb-5 text-sm">Edit rates, hide categories from homepage, or remove them entirely</p>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm font-medium">{message}</div>}

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 max-w-2xl mb-6">
        {rates.map((rate) => (
          <div key={rate.id} className="flex items-center gap-2 px-4 py-3 flex-wrap">
            <span className="font-medium text-gray-800 flex-1 min-w-[100px] text-sm">{rate.categories ? rate.categories.name : ''}</span>

            <div className="flex items-center gap-1">
              <span className="text-gray-400 text-sm">Rs.</span>
              <input
                type="number"
                defaultValue={rate.rate_per_kg}
                onChange={(e) => setEditValues(Object.assign({}, editValues, { [rate.id]: e.target.value }))}
                className="w-20 border border-gray-300 rounded-lg p-2 text-sm text-right"
              />
              <span className="text-gray-400 text-xs">/kg</span>
            </div>

            <button
              onClick={() => handleSave(rate.id)}
              disabled={savingId === rate.id}
              className="bg-green-600 text-white text-xs font-medium px-3 py-2 rounded-lg disabled:opacity-50"
            >
              {savingId === rate.id ? '...' : 'Save'}
            </button>

            <button
              onClick={() => rate.categories && handleHide(rate.id, rate.categories.id, rate.categories.name)}
              className="bg-yellow-50 text-yellow-700 text-xs font-medium px-3 py-2 rounded-lg border border-yellow-200 hover:bg-yellow-100"
              title="Remove from homepage and billing (reversible)"
            >
              Hide
            </button>

            <button
              onClick={() => rate.categories && handleDelete(rate.id, rate.categories.id, rate.categories.name)}
              className="bg-red-50 text-red-500 text-xs font-medium px-3 py-2 rounded-lg border border-red-200 hover:bg-red-100"
              title="Delete permanently"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 max-w-2xl">
        <h3 className="font-semibold text-gray-900 mb-3 text-sm">Add New Scrap Category</h3>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Item name (e.g. Aluminium)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="border border-gray-300 rounded-lg p-2.5 text-sm flex-1 min-w-[140px]"
          />
          <input
            type="number"
            placeholder="Rate/kg"
            value={newRate}
            onChange={(e) => setNewRate(e.target.value)}
            className="border border-gray-300 rounded-lg p-2.5 text-sm w-24"
          />
          <button
            onClick={handleAddNew}
            disabled={addingNew}
            className="bg-green-600 text-white font-medium px-4 py-2.5 rounded-lg text-sm disabled:opacity-50"
          >
            {addingNew ? 'Adding...' : 'Add'}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">Note: Hide removes from homepage only. Delete removes permanently from rates and billing dropdown.</p>
      </div>
    </div>
  );
}