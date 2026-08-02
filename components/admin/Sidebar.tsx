'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard' },
  { label: 'Bookings', href: '/admin/bookings' },
  { label: 'Billing', href: '/admin/billing' },
  { label: 'Quotations', href: '/admin/quotations' },
  { label: 'Products', href: '/admin/products' },
  { label: 'Customers', href: '/admin/customers' },
  { label: 'Inventory', href: '/admin/inventory' },
  { label: 'Rates', href: '/admin/rates' },
  { label: 'Banners', href: '/admin/banners' },
  { label: 'Settings', href: '/admin/settings' },
  { label: 'Reports', href: '/admin/reports' },
  { label: 'Categories', href: '/admin/categories' },
  { label: 'Pincodes', href: '/admin/pincodes' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState(0);
  const [open, setOpen] = useState(false);

useEffect(() => {
    if (open) setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let isMounted = true;
    async function fetchPending() {
      try {
        const res = await fetch('/api/bookings');
        const data = await res.json();
        const count = (data.bookings || []).filter((b: { status: string }) => b.status === 'pending').length;
        if (isMounted) setPendingCount(count);
      } catch {
        if (isMounted) setPendingCount(0);
      }
    }
    fetchPending();
    const interval = setInterval(fetchPending, 30000);
    return () => { isMounted = false; clearInterval(interval); };
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const navContent = (
    <>
      <div className="px-2 mb-6">
        <p className="font-bold text-gray-900 text-base">Angel Waste Paper Mart</p>
        <p className="text-xs text-gray-400">Admin Panel</p>
      </div>
      <nav className="space-y-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={'flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium bg-sky-50 text-sky-700' + (isActive ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50')}
            >
              <span>{item.label}</span>
              {item.href === '/admin/bookings' && pendingCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center">{pendingCount}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <button onClick={handleLogout} className="mt-4 w-full text-left px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50">
        Logout
      </button>
    </>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-white border border-gray-200 rounded-xl p-2.5 shadow-sm"
        aria-label="Open menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 flex flex-col shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-gray-900">Menu</span>
              <button onClick={() => setOpen(false)} className="text-gray-500 text-xl font-bold p-1">&times;</button>
            </div>
            {navContent}
          </div>
        </div>
      )}

      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 min-h-screen p-4">
        {navContent}
      </aside>
    </>
  );
}