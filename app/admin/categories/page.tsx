'use client';

import { useEffect, useState } from 'react';

type Category = { id: string; name: string; slug: string; description: string | null; emoji: string; image_url: string | null; bg_color: string; is_visible: boolean; sort_order: number };

const BG_OPTIONS = [
  { label: 'Gray', value: 'bg-gray-100' },
  { label: 'Yellow', value: 'bg-yellow-50' },
  { label: 'Blue', value: 'bg-blue-50' },
  { label: 'Green', value: 'bg-green-50' },
  { label: 'Pink', value: 'bg-pink-50' },
  { label: 'Orange', value: 'bg-orange-50' },
  { label: 'Teal', value: 'bg-teal-50' },
  { label: 'Amber', value: 'bg-amber-50' },
  { label: 'Purple', value: 'bg-purple-50' },
  { label: 'Red', value: 'bg-red-50' },
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Record<string, unknown>>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => { if (isMounted) setCategories(d.categories || []); })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  function getEdit(id: string): Record<string, unknown> {
    return edits[id] || {};
  }

  function updateEdit(id: string, field: string, value: unknown) {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  function getVal(id: string, field: keyof Category): unknown {
    const edit = getEdit(id);
    if (field in edit) return edit[field as string];
    const cat = categories.find((c) => c.id === id);
    return cat ? cat[field] : '';
  }

  function hasEdits(id: string): boolean {
    return Object.keys(getEdit(id)).length > 0;
  }

  async function saveField(id: string, payload: Record<string, unknown>) {
    setSavingId(id);
    try {
      await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      });
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data.categories || []);
    } finally {
      setSavingId('');
    }
  }

  async function handleToggleVisible(cat: Category) {
    const newValue = !cat.is_visible;
    setCategories((prev) => prev.map((c) => c.id === cat.id ? { ...c, is_visible: newValue } : c));
    await saveField(cat.id, { isVisible: newValue });
    setMessage(cat.name + (newValue ? ' is now visible' : ' is now hidden') + ' on homepage');
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleSave(id: string) {
    const edit = getEdit(id);
    if (Object.keys(edit).length === 0) return;
    setSavingId(id);
    try {
      const payload: Record<string, unknown> = { id };
      if ('emoji' in edit) payload.emoji = edit.emoji;
      if ('image_url' in edit) payload.imageUrl = edit.image_url;
      if ('bg_color' in edit) payload.bgColor = edit.bg_color;
      if ('sort_order' in edit) payload.sortOrder = edit.sort_order;
      if ('name' in edit) payload.name = edit.name;
      if ('description' in edit) payload.description = edit.description;

      await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data.categories || []);
      setEdits((prev) => { const next = { ...prev }; delete next[id]; return next; });
      setMessage('Saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setSavingId('');
    }
  }

  if (loading) return <div className="text-gray-400 p-4">Loading categories...</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Scrap Categories</h1>
      <p className="text-gray-500 mb-5 text-sm">Customize icons, images, colors and visibility on the homepage</p>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm font-medium">{message}</div>}

      <div className="space-y-3">
        {categories.map((cat) => {
          const emoji = getVal(cat.id, 'emoji') as string || cat.emoji;
          const imageUrl = getVal(cat.id, 'image_url') as string || cat.image_url || '';
          const bgColor = getVal(cat.id, 'bg_color') as string || cat.bg_color;
          const name = getVal(cat.id, 'name') as string || cat.name;
          const description = getVal(cat.id, 'description') as string || cat.description || '';
          const sortOrder = getVal(cat.id, 'sort_order') as number ?? cat.sort_order;
          const isExpanded = expandedId === cat.id;

          return (
            <div key={cat.id} className={'border rounded-xl overflow-hidden ' + (cat.is_visible ? 'border-gray-200' : 'border-gray-100')}>
              <div className={'flex items-center gap-3 p-4 ' + bgColor}>
                <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0 bg-white/60">
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <span className="text-2xl">{cat.emoji || '♻️'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={'font-semibold text-sm ' + (cat.is_visible ? 'text-gray-900' : 'text-gray-400 line-through')}>{cat.name}</p>
                  <p className="text-xs text-gray-400 truncate">{cat.description || cat.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleVisible(cat)}
                    disabled={savingId === cat.id}
                    className={'text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-50 ' + (cat.is_visible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}
                  >
                    {savingId === cat.id ? '...' : cat.is_visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : cat.id)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                  >
                    {isExpanded ? 'Close' : 'Edit'}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="bg-white p-4 border-t border-gray-100 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Display Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => updateEdit(cat.id, 'name', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Emoji (fallback if no image)</label>
                      <input
                        type="text"
                        value={emoji}
                        onChange={(e) => updateEdit(cat.id, 'emoji', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-2.5 text-2xl text-center"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => updateEdit(cat.id, 'description', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                      placeholder="e.g. All iron and steel scrap items"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Image URL (overrides emoji when set)</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => updateEdit(cat.id, 'image_url', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                      placeholder="https://... paste a direct image link"
                    />
                    {imageUrl ? (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={imageUrl}
                          alt="preview"
                          className="w-16 h-16 object-cover rounded-xl border border-gray-200"
                          onError={(e) => { (e.target as HTMLImageElement).src = ''; (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                        <div>
                          <p className="text-xs text-green-600 font-medium">Image will show on homepage</p>
                          <button
                            type="button"
                            onClick={() => updateEdit(cat.id, 'image_url', '')}
                            className="text-xs text-red-400 underline mt-1"
                          >
                            Remove image (use emoji instead)
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 mt-1">No image set — emoji will be shown instead</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">Background Color</label>
                    <div className="flex flex-wrap gap-2">
                      {BG_OPTIONS.map((bg) => (
                        <button
                          key={bg.value}
                          type="button"
                          onClick={() => updateEdit(cat.id, 'bg_color', bg.value)}
                          className={'w-8 h-8 rounded-xl border-2 transition ' + bg.value + ' ' + (bgColor === bg.value ? 'border-gray-800 scale-110' : 'border-transparent hover:border-gray-400')}
                          title={bg.label}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Sort Order (lower number = appears first)</label>
                    <input
                      type="number"
                      value={String(sortOrder)}
                      onChange={(e) => updateEdit(cat.id, 'sort_order', Number(e.target.value))}
                      className="border border-gray-300 rounded-lg p-2.5 text-sm w-24"
                    />
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    {hasEdits(cat.id) && (
                      <button
                        onClick={() => handleSave(cat.id)}
                        disabled={savingId === cat.id}
                        className="bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl disabled:opacity-50"
                      >
                        {savingId === cat.id ? 'Saving...' : 'Save Changes'}
                      </button>
                    )}
                    <button
                      onClick={() => setEdits((p) => { const n = { ...p }; delete n[cat.id]; return n; })}
                      className="border border-gray-200 text-gray-600 text-sm px-4 py-2.5 rounded-xl hover:bg-gray-50"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}