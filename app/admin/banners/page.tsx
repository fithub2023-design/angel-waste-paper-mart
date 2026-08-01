'use client';

import { useEffect, useState } from 'react';

type Banner = { id: string; text_1: string; text_2: string | null; image_url: string | null; bg_color: string; show_on_home: boolean; show_on_book: boolean; show_on_products: boolean; is_active: boolean };

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [bgColor, setBgColor] = useState('green');
  const [showHome, setShowHome] = useState(true);
  const [showBook, setShowBook] = useState(true);
  const [showProducts, setShowProducts] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { loadBanners(); }, []);

  async function loadBanners() {
    setLoading(true);
    try {
      const res = await fetch('/api/banners');
      const data = await res.json();
      setBanners(data.banners || []);
    } finally {
      setLoading(false);
    }
  }

  async function addBanner() {
    if (!text1.trim()) { setMessage('Enter at least one banner text'); return; }
    setAdding(true);
    try {
      await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text1: text1.trim(), text2: text2.trim() || null, bgColor, showOnHome: showHome, showOnBook: showBook, showOnProducts: showProducts }),
      });
      setText1(''); setText2('');
      setMessage('Banner added');
      loadBanners();
    } finally {
      setAdding(false);
    }
  }

  async function toggleBanner(banner: Banner) {
    await fetch('/api/banners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: banner.id, isActive: !banner.is_active }) });
    loadBanners();
  }

  async function deleteBanner(id: string) {
    await fetch('/api/banners', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setMessage('Banner removed');
    loadBanners();
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Info Banners</h1>
      <p className="text-gray-500 mb-6">Manage scrolling banners on customer pages</p>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm">{message}</div>}

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4">Add New Banner</h2>
        <div className="space-y-3">
          <input type="text" placeholder="Banner text 1 (required)" value={text1} onChange={(e) => setText1(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" />
          <input type="text" placeholder="Banner text 2 (optional - runs alongside text 1)" value={text2} onChange={(e) => setText2(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-base" />

          <div>
            <p className="text-sm text-gray-700 mb-2">Background Color</p>
            <div className="flex gap-2 flex-wrap">
              {[['green', 'bg-green-600'], ['blue', 'bg-blue-600'], ['yellow', 'bg-yellow-400'], ['red', 'bg-red-600'], ['gray', 'bg-gray-800']].map(([val, cls]) => (
                <button key={val} onClick={() => setBgColor(val)} className={'w-10 h-10 rounded-xl ' + cls + (bgColor === val ? ' ring-2 ring-offset-2 ring-gray-900' : '')} />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-700 mb-2">Show on pages</p>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showHome} onChange={(e) => setShowHome(e.target.checked)} /> Home</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showBook} onChange={(e) => setShowBook(e.target.checked)} /> Book Pickup</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showProducts} onChange={(e) => setShowProducts(e.target.checked)} /> Products</label>
            </div>
          </div>

          <button onClick={addBanner} disabled={adding} className="bg-green-600 text-white font-medium px-5 py-2.5 rounded-xl text-sm disabled:opacity-50">
            {adding ? 'Adding...' : 'Add Banner'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? <div className="text-gray-400">Loading...</div> : banners.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No banners yet</div>
        ) : banners.map((b) => (
          <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1 mr-4">
                <p className="font-medium text-gray-900 text-sm">{b.text_1}</p>
                {b.text_2 && <p className="text-gray-500 text-sm">{b.text_2}</p>}
                <div className="flex flex-wrap gap-2 mt-1">
                  {b.show_on_home && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Home</span>}
                  {b.show_on_book && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Booking</span>}
                  {b.show_on_products && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Products</span>}
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <button onClick={() => toggleBanner(b)} className={'text-xs font-medium px-3 py-1.5 rounded-lg ' + (b.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500')}>
                  {b.is_active ? 'Active' : 'Hidden'}
                </button>
                <button onClick={() => deleteBanner(b.id)} className="text-red-400 text-xs font-medium px-2 py-1.5 hover:bg-red-50 rounded-lg">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}