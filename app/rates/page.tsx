import RateCard from '@/components/customer/RateCard';
import Link from 'next/link';

export const metadata = {
  title: "Today's Scrap Rates | Angel Waste Paper Mart",
};

export default function RatesPage() {
  return (
    <main>
      <div className="px-4 pt-8 text-center">
        <Link href="/" className="text-green-600 text-sm font-medium">‹ Back to Home</Link>
      </div>
      <RateCard />
      <div className="px-4 pb-12 text-center">
        <Link href="/book" className="inline-block bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition">Book a Pickup Now</Link>
      </div>
    </main>
  );
}