import Hero from '@/components/customer/Hero';
import ScrapCategories from '@/components/customer/ScrapCategories';
import StatsBar from '@/components/customer/StatsBar';
import FloatingButtons from '@/components/customer/FloatingButtons';
import InfoBanner from '@/components/customer/InfoBanner';
import PopupBanner from '@/components/customer/PopupBanner';

export default function Home() {
  return (
    <div className="customer-page">
      <InfoBanner page="home" />
      <Hero />
      <ScrapCategories />
      <StatsBar />
      <FloatingButtons />
      <PopupBanner page="home" />
    </div>
  );
}