'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Booking = {
  id: string;
  booking_id: string;
  customer_name: string;
  mobile: string;
  address: string;
  landmark: string | null;
  scrap_types: string[];
  preferred_date: string;
  preferred_time_slot: string;
  status: string;
  notes: string | null;
  created_at: string;
};

const STATUS_OPTIONS = ['pending', 'confirmed', 'assigned', 'on_the_way', 'collected', 'completed', 'cancelled'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  assigned: 'bg-purple-100 text-purple-700',
  on_the_way: 'bg-indigo-100 text-indigo-700',
  collected: 'bg-teal-100 text-teal-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const TIME_SLOTS = ['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM'];
const PAGE_SIZE = 10;

export default function BookingsTable() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshFlag, setRefreshFlag] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [rescheduleFor, setRescheduleFor] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [cancelFor, setCancelFor] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [notifyModal, setNotifyModal] = useState<{ booking: Booking; status: string } | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchBookings() {
      setLoading(true);
      try {
        const res = await fetch('/api/bookings');
        const data = await res.json();
        if (isMounted) setBookings(data.bookings || []);
      } catch {
        if (isMounted) setBookings([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchBookings();
    return () => { isMounted = false; };
  }, [refreshFlag]);

  function openWhatsApp(mobile: string, message: string) {
    window.open('https://wa.me/91' + mobile + '?text=' + encodeURIComponent(message), '_blank');
  }

  async function updateStatus(booking: Booking, newStatus: string) {
    if (newStatus === 'cancelled') {
      setCancelFor(booking);
      return;
    }
    setUpdatingId(booking.id);
    try {
      await fetch('/api/bookings/' + booking.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setRefreshFlag((p) => p + 1);
      setNotifyModal({ booking: { ...booking, status: newStatus }, status: newStatus });
    } finally {
      setUpdatingId('');
    }
  }

  async function confirmCancel() {
    if (!cancelFor) return;
    setUpdatingId(cancelFor.id);
    try {
      await fetch('/api/bookings/' + cancelFor.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled', cancellationReason: cancelReason }),
      });
      setRefreshFlag((p) => p + 1);
      const msg = 'Hello ' + cancelFor.customer_name + ', your pickup booking (' + cancelFor.booking_id + ') has been cancelled.' + (cancelReason ? '\nReason: ' + cancelReason : '') + '\n\nFor any queries, please contact us.\n- Angel Waste Paper Mart';
      openWhatsApp(cancelFor.mobile, msg);
    } finally {
      setUpdatingId('');
      setCancelFor(null);
      setCancelReason('');
    }
  }

  async function confirmReschedule() {
    if (!rescheduleFor) return;
    setUpdatingId(rescheduleFor.id);
    try {
      await fetch('/api/bookings/' + rescheduleFor.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reschedule: { date: newDate, timeSlot: newSlot } }),
      });
      setRefreshFlag((p) => p + 1);
      const msg = 'Hello ' + rescheduleFor.customer_name + ', your pickup (' + rescheduleFor.booking_id + ') has been rescheduled.\nNew Date: ' + newDate + '\nTime: ' + newSlot + '\n- Angel Waste Paper Mart';
      openWhatsApp(rescheduleFor.mobile, msg);
    } finally {
      setUpdatingId('');
      setRescheduleFor(null);
    }
  }

  const filtered = bookings.filter((b) => {
    const term = searchTerm.toLowerCase();
    const matchSearch = !searchTerm || b.booking_id.toLowerCase().includes(term) || b.customer_name.toLowerCase().includes(term) || b.mobile.includes(searchTerm);
    const matchDate = !filterDate || b.preferred_date === filterDate;
    return matchSearch && matchDate;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) return <div className="text-center py-12 text-gray-400">Loading bookings...</div>;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <input type="text" placeholder="Search ID, name, mobile" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} className="border border-gray-300 rounded-xl p-2.5 text-sm flex-1 min-w-[160px]" />
        <input type="date" value={filterDate} onChange={(e) => { setFilterDate(e.target.value); setPage(1); }} className="border border-gray-300 rounded-xl p-2.5 text-sm" />
        {filterDate && <button onClick={() => { setFilterDate(''); setPage(1); }} className="text-sm text-gray-500 border border-gray-300 rounded-xl px-3">Clear</button>}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No bookings found</div>
      ) : (
        <>
          <div className="space-y-3">
            {pageItems.map((b) => (
              <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer" onClick={() => setSelected(b)}>
                <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{b.customer_name}</p>
                    <p className="text-xs text-gray-400">{b.booking_id}</p>
                  </div>
                  <span className={'px-2 py-1 rounded-full text-xs font-medium ' + (STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-700')}>{b.status}</span>
                </div>

                <p className="text-sm text-gray-600 mb-1">{b.preferred_date} · {b.preferred_time_slot}</p>
                <p className="text-xs text-gray-500 mb-3 truncate">{(b.scrap_types || []).join(', ')}</p>

                <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                  <a href={'tel:+91' + b.mobile} className="bg-gray-900 text-white text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.21 2.2Z"/></svg>
                    Call {b.mobile}
                  </a>

                  <Link href={'/admin/billing/new?name=' + encodeURIComponent(b.customer_name) + '&mobile=' + b.mobile + '&address=' + encodeURIComponent(b.address || '')} className="bg-green-600 text-white text-xs font-medium px-3 py-2 rounded-lg" onClick={(e) => e.stopPropagation()}>
                    Generate Bill
                  </Link>

                  <button onClick={(e) => { e.stopPropagation(); setRescheduleFor(b); setNewDate(b.preferred_date); setNewSlot(b.preferred_time_slot); }} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-lg">
                    Reschedule
                  </button>

                  <select
                    value={b.status}
                    disabled={updatingId === b.id}
                    onChange={(e) => { e.stopPropagation(); updateStatus(b, e.target.value); }}
                    onClick={(e) => e.stopPropagation()}
                    className="border border-gray-300 rounded-lg text-xs p-2 bg-white"
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
            <span>{filtered.length} total · Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-40">Prev</button>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1.5 border border-gray-300 rounded-lg disabled:opacity-40">Next</button>
            </div>
          </div>
        </>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900">{selected.booking_id}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 text-2xl leading-none">&times;</button>
            </div>
            <div className="space-y-3 text-sm mb-5">
              <div><p className="text-xs text-gray-400 mb-0.5">Customer</p><p className="font-semibold text-gray-900">{selected.customer_name}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Mobile</p><a href={'tel:+91' + selected.mobile} className="text-green-700 font-medium">{selected.mobile}</a></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Address</p><p className="text-gray-700">{selected.address}{selected.landmark ? ', near ' + selected.landmark : ''}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Scrap Types</p><p className="text-gray-700">{(selected.scrap_types || []).join(', ')}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Pickup Date</p><p className="text-gray-700">{selected.preferred_date}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Time Slot</p><p className="text-gray-700">{selected.preferred_time_slot}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Status</p><span className={'inline-block px-2 py-1 rounded-full text-xs font-medium ' + (STATUS_COLORS[selected.status] || 'bg-gray-100 text-gray-700')}>{selected.status}</span></div>
              {selected.notes && <div><p className="text-xs text-gray-400 mb-0.5">Notes</p><p className="text-gray-700">{selected.notes}</p></div>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={'tel:+91' + selected.mobile} className="bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl">Call</a>
              <Link href={'/admin/billing/new?name=' + encodeURIComponent(selected.customer_name) + '&mobile=' + selected.mobile + '&address=' + encodeURIComponent(selected.address || '')} className="bg-green-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl" onClick={() => setSelected(null)}>Generate Bill</Link>
              <button onClick={() => { const b = selected; setSelected(null); setRescheduleFor(b); setNewDate(b.preferred_date); setNewSlot(b.preferred_time_slot); }} className="bg-blue-50 text-blue-700 text-sm font-medium px-4 py-2.5 rounded-xl">Reschedule</button>
            </div>
          </div>
        </div>
      )}

      {notifyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-gray-900 mb-2">Notify Customer?</h3>
            <p className="text-sm text-gray-600 mb-1">Status updated to <span className="font-medium">{notifyModal.status}</span></p>
            <p className="text-sm text-gray-500 mb-4">Send WhatsApp to {notifyModal.booking.customer_name} ({notifyModal.booking.mobile})?</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const msg = 'Hello ' + notifyModal.booking.customer_name + ', your pickup (' + notifyModal.booking.booking_id + ') status has been updated to: *' + notifyModal.status.toUpperCase().replace(/_/g, ' ') + '*\n\n- Angel Waste Paper Mart';
                  openWhatsApp(notifyModal.booking.mobile, msg);
                  setNotifyModal(null);
                }}
                className="flex-1 bg-green-600 text-white rounded-xl py-2.5 font-medium text-sm"
              >
                Send WhatsApp
              </button>
              <button onClick={() => setNotifyModal(null)} className="flex-1 border border-gray-300 rounded-xl py-2.5 text-sm">Skip</button>
            </div>
          </div>
        </div>
      )}

      {rescheduleFor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-gray-900 mb-4">Reschedule Pickup</h3>
            <label className="block text-sm text-gray-700 mb-1">New Date</label>
            <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="border border-gray-300 rounded-xl p-3 w-full mb-3 text-base" />
            <label className="block text-sm text-gray-700 mb-1">Time Slot</label>
            <select value={newSlot} onChange={(e) => setNewSlot(e.target.value)} className="border border-gray-300 rounded-xl p-3 w-full mb-4 text-base">
              {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="flex gap-2">
              <button onClick={() => setRescheduleFor(null)} className="flex-1 border border-gray-300 rounded-xl py-2.5 font-medium">Cancel</button>
              <button onClick={confirmReschedule} className="flex-1 bg-green-600 text-white rounded-xl py-2.5 font-medium">Confirm + Notify</button>
            </div>
          </div>
        </div>
      )}

      {cancelFor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-gray-900 mb-4">Cancel Booking</h3>
            <p className="text-sm text-gray-500 mb-3">{cancelFor.booking_id} - {cancelFor.customer_name}</p>
            <label className="block text-sm text-gray-700 mb-1">Reason (optional)</label>
            <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={3} className="border border-gray-300 rounded-xl p-3 w-full mb-4 text-base" placeholder="e.g. Customer not available, rescheduled" />
            <div className="flex gap-2">
              <button onClick={() => { setCancelFor(null); setCancelReason(''); }} className="flex-1 border border-gray-300 rounded-xl py-2.5 font-medium">Back</button>
              <button onClick={confirmCancel} className="flex-1 bg-red-500 text-white rounded-xl py-2.5 font-medium">Cancel + Notify</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}