import { useState } from 'react';
import { BookingCalculator } from './components/BookingCalculator';
import { CareGuideAccordion } from './components/CareGuideAccordion';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PortfolioGallery } from './components/PortfolioGallery';
import { StainTransformationSlider } from './components/StainTransformationSlider';
import { HennaDesign } from './data/hennaData';

export default function App() {
  const [preselectedDesign, setPreselectedDesign] =
    useState<HennaDesign | null>(null);

  const handleSelectForBooking = (design: HennaDesign) => {
    setPreselectedDesign(design);
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F2] text-[#241410]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StainTransformationSlider />
        <PortfolioGallery onSelectForBooking={handleSelectForBooking} />
        <BookingCalculator preselectedDesign={preselectedDesign} />
        <CareGuideAccordion />
      </main>
      <Footer />
    </div>
  );
}
