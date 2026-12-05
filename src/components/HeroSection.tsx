import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ThreeMandalaHero } from './ThreeMandalaHero';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#FDF8F2] pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col items-start text-left"
          >
            {/* Clean editorial eyebrow (unboxed typography with separators) */}
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[#966F20] mb-4">
              Jhapa, Nepal <span aria-hidden="true" className="mx-1.5 text-[#C89B3C]">•</span> Bridal{' '}
              <span aria-hidden="true" className="mx-1.5 text-[#C89B3C]">•</span> Engagement{' '}
              <span aria-hidden="true" className="mx-1.5 text-[#C89B3C]">•</span> Festive Henna
            </p>

            {/* Primary Display Headline */}
            <h1 className="font-serif font-semibold text-[#241410] text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] tracking-tight text-balance max-w-xl">
              Intricate Stories Stained in{' '}
              <span className="italic font-medium text-[#5C1D16]">
                Deep Bridal Henna
              </span>
            </h1>

            {/* Editorial Subtext */}
            <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-[#654E47] max-w-lg">
              Bespoke lotus motifs, royal bridal full-arm artistry, and organic
              skin-safe henna stain perfection by Divya Gautam.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <a
                href="#booking"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FDF8F2] bg-[#5C1D16] rounded-full hover:bg-[#43130E] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 w-full sm:w-auto"
              >
                <span>Book Your Wedding Date</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#gallery"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-[#241410] bg-transparent border border-[#C89B3C] rounded-full hover:bg-[#F6ECE0] transition-colors duration-200 whitespace-nowrap shrink-0 w-full sm:w-auto"
              >
                Explore Design Gallery
              </a>
            </div>

            {/* Quiet Artist Metadata (zero pills) */}
            <div className="mt-8 pt-6 border-t border-[#5C1D16]/12 w-full max-w-lg flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-[#654E47]">
              <span>100% Organic Handmade Cones</span>
              <span aria-hidden="true" className="text-[#C89B3C]">·</span>
              <span>Bridal, Festive &amp; Any-Day Henna</span>
              <span aria-hidden="true" className="text-[#C89B3C]">·</span>
              <span>Jhapa &amp; Travel Available</span>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Golden-and-Mahogany Bridal Mandala */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 w-full"
          >
            <ThreeMandalaHero />
          </motion.div>
        </div>

        {/* Full-Width Editorial Studio Strip Below Hero Split */}
        <div className="mt-10 lg:mt-14 pt-8 border-t border-[#5C1D16]/10 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#5C1D16] tabular-nums">
              100%
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
              Organic triple-sifted Sojat henna &amp; essential oils
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#5C1D16] tabular-nums">
              48 hrs
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
              Peak cherry-mahogany bridal oxidation richness
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#5C1D16]">
              Bespoke
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
              Custom lotus, jaali &amp; sacred Shiva-Parvati motifs
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#5C1D16]">
              Jhapa &amp; Beyond
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
              In-home bridal travel across Eastern Nepal
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
