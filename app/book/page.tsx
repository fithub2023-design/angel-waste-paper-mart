'use client';

import BookingForm from '@/components/customer/BookingForm';
import InfoBanner from '@/components/customer/InfoBanner';
import FloatingButtons from '@/components/customer/FloatingButtons';
import PopupBanner from '@/components/customer/PopupBanner';

export default function BookPage() {
  return (
    <div className="customer-page">
      <InfoBanner page="book" />
      <BookingForm />
      <FloatingButtons />
      <PopupBanner page="book" />
    </div>
  );
}