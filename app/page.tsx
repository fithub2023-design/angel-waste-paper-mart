import Hero from '@/components/customer/Hero';
import ScrapCategories from '@/components/customer/ScrapCategories';
import StatsBar from '@/components/customer/StatsBar';
import FloatingButtons from '@/components/customer/FloatingButtons';
import InfoBanner from '@/components/customer/InfoBanner';
import PopupBanner from '@/components/customer/PopupBanner';
import Footer from '@/components/customer/Footer';
import WelcomeAnimation from '@/components/customer/WelcomeAnimation';

export default function Home() {
  return (
    <div className="customer-page">
      <WelcomeAnimation />
      <InfoBanner page="home" />
      <Hero />
      <ScrapCategories />
      <StatsBar />
      <Footer />
      <FloatingButtons page="home" />
      <PopupBanner page="home" />
    </div>
  );
}