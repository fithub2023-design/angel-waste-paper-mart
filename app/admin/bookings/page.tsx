import BookingsTable from '@/components/admin/BookingsTable';

export default function AdminBookingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Bookings</h1>
      <p className="text-gray-500 mb-4">Manage all pickup requests</p>
      <BookingsTable />
    </div>
  );
}