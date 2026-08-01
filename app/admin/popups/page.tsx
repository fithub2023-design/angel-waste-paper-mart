'use client';

import { useEffect, useState } from 'react';

type Popup = { id: string; title: string | null; body_text: string | null; image_url: string | null; button_text: string | null; button_url: string | null; bg_color: string; show_on_home: boolean; show_on_book: boolean; show_on_products: boolean; is_active: boolean; show_once: boolean };

const BG_OPTIONS = [
  { label: 'White', value: 'white', preview: '#ffffff' },
  { label: 'Sky', value: 'sky', preview: '#f0f9ff' },
  { label: 'Green', value: 'green', preview: '#f0fdf4' },
  { label: 'Blue', value: 'blue', preview: '#eff6ff' },
];

export default function AdminPopupsPage() {
  const [popups, setPopups] = useState<Popup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonUrl, setButtonUrl] = useState('');
  const [bgColor, setBgColor] = useState('white');
  const [showOnHome, setShowOnHome] = useState(true);
  const [showOnBook, setShowOnBook] = useState(false);
  const [showOnProducts, setShowOnProducts] = useState(false);
  const [showOnce, setShowOnce] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadPopups(); }, []);

  async function loadPopups() {
    setLoading(true);
    try {
      const res = await fetch('/api/popup-banners');
      const data = await res.json();
      setPopups(data.popup ? [data.popup] : []);
    } finally {
      setLoading(false);
    }
  }

  async function loadAll() {
    try {
      const { supabaseAdmin } = await import('@/lib/supabase');
      const { data } = await supabaseAdmin.from('popup_banners').select('*').order('created_at', { ascending: false });
      setPopups(data || []);
    } catch {
      setPopups([]);
    }
  }

  useEffect(() => { loadAll(); }, []);

  function showMsg(msg: string) { setMessage(msg); setTimeout(() => setMessage(''), 3000); }

  async function handleCreate() {
    if (!title.trim() && !bodyText.trim()) { showMsg('Add at least a title or message'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/popup-banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, bodyText, imageUrl, buttonText, buttonUrl, bgColor, showOnHome, showOnBook, showOnProducts, showOnce }),
      });
      if (res.ok) {
        showMsg('Popup created');
        setShowForm(false);
        setTitle(''); setBodyText(''); setImageUrl(''); setButtonText(''); setButtonUrl('');
        loadAll();
      }
    } finally { setSaving(false); }
  }

  async function toggleActive(popup: Popup) {
    await fetch('/api/popup-banners', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: popup.id, isActive: !popup.is_active }),
    });
    showMsg(popup.is_active ? 'Popup disabled' : 'Popup enabled');
    loadAll();
  }

  async function deletePopup(id: string) {
    if (!confirm('Delete this popup?')) return;
    await fetch('/api/popup-banners', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    showMsg('Popup deleted');
    loadAll();
  }

  return (
    <div className="max-w-2xl">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Popup Banners</h1>
          <p className="text-gray-500 text-sm">Announcements and ads shown when customers open a page</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-sky-600 text-white font-semibold px-4 py-2.5 rounded-xl text-sm">
          {showForm ? 'Cancel' : '+ New Popup'}
        </button>
      </div>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm font-medium">{message}</div>}

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Create New Popup</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Welcome! Special offer..." className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Message</label>
              <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} rows={3} placeholder="Get the best price for your scrap..." className="w-full border border-gray-300 rounded-xl p-3 text-sm resize-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Image URL (optional)</label>
              <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
              {imageUrl && <img src={imageUrl} alt="preview" className="mt-2 w-full h-32 object-cover rounded-xl border border-gray-200" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Button Text</label>
                <input type="text" value={buttonText} onChange={(e) => setButtonText(e.target.value)} placeholder="Book Now" className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Button Link</label>
                <input type="text" value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} placeholder="/book" className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Background</label>
              <div className="flex gap-2">
                {BG_OPTIONS.map((bg) => (
                  <button key={bg.value} onClick={() => setBgColor(bg.value)} className={'px-3 py-2 rounded-lg text-xs font-medium border-2 transition ' + (bgColor === bg.value ? 'border-sky-500 text-sky-700' : 'border-gray-200 text-gray-600')} style={{ background: bg.preview }}>
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Show on Pages</label>
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={showOnHome} onChange={(e) => setShowOnHome(e.target.checked)} className="rounded" /> Home</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={showOnBook} onChange={(e) => setShowOnBook(e.target.checked)} className="rounded" /> Book Pickup</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={showOnProducts} onChange={(e) => setShowOnProducts(e.target.checked)} className="rounded" /> Products</label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={showOnce} onChange={(e) => setShowOnce(e.target.checked)} className="rounded" />
              <span>Show only once per device (remembers dismissal)</span>
            </label>
            <button onClick={handleCreate} disabled={saving} className="w-full bg-sky-600 text-white font-semibold py-3 rounded-xl text-sm disabled:opacity-50">
              {saving ? 'Creating...' : 'Create Popup'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : popups.length === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-100">No popup banners yet. Create one above.</div>
      ) : (
        <div className="space-y-3">
          {popups.map((p) => (
            <div key={p.id} className={'bg-white border rounded-2xl overflow-hidden ' + (p.is_active ? 'border-sky-200' : 'border-gray-100 opacity-60')}>
              {p.image_url && <img src={p.image_url} alt={p.title || ''} className="w-full h-28 object-cover" />}
              <div className="p-4">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1">
                    {p.title && <p className="font-semibold text-gray-900 text-sm">{p.title}</p>}
                    {p.body_text && <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{p.body_text}</p>}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {p.show_on_home && <span className="text-xs bg-sky-50 text-sky-600 px-2 py-0.5 rounded-full border border-sky-200">Home</span>}
                      {p.show_on_book && <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-200">Booking</span>}
                      {p.show_on_products && <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full border border-purple-200">Products</span>}
                      {p.show_once && <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200">Once per device</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button onClick={() => toggleActive(p)} className={'text-xs font-medium px-3 py-1.5 rounded-lg ' + (p.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500')}>
                      {p.is_active ? 'Active' : 'Off'}
                    </button>
                    <button onClick={() => deletePopup(p.id)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-50 text-red-500 border border-red-100">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}