'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id') ?? '-';
  const businessWhatsapp = '919876543210';
  const waText = 'Hi, I just booked a scrap pickup with Angel Waste Paper Mart. My booking ID is ' + bookingId + '.';
  const waUrl = 'https://wa.me/' + businessWhatsapp + '?text=' + encodeURIComponent(waText);

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-10 h-10 text-green-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Pickup Scheduled Successfully</h1>
      <p className="text-gray-500 mb-6">We will see you soon at your doorstep</p>
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6">
        <p className="text-sm text-gray-500 mb-1">Your Booking ID</p>
        <p className="text-xl font-bold text-gray-900 tracking-wide">{bookingId}</p>
      </div>
      <p className="text-sm text-gray-500 mb-8">Keep this ID handy. Our team will contact you before pickup to confirm timing.</p>
      <div className="flex flex-col gap-3">
        <a href={waUrl} target="_blank" rel="noopener noreferrer" className="bg-green-600 text-white font-semibold py-3 rounded-xl hover:bg-green-700 transition">Send Confirmation on WhatsApp</a>
        <Link href="/" className="bg-white border border-gray-300 text-gray-800 font-semibold py-3 rounded-xl hover:bg-gray-50 transition">Back to Home</Link>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={<div className="text-center py-16 text-gray-400">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}