import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HennabydivyaLogo } from './HennabydivyaLogo';

const NAV_LINKS = [
  { label: 'Gallery', href: '#gallery' },
  { label: 'Stain Craft', href: '#stain-craft' },
  { label: 'Booking', href: '#booking' },
  { label: 'Care Guide', href: '#care-guide' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FDF8F2]/95 border-b border-[#5C1D16]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="whitespace-nowrap shrink-0 focus-visible:outline-[#C89B3C]"
          aria-label="Hennabydivya home"
        >
          <HennabydivyaLogo size="md" />
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#654E47]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#5C1D16] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#C89B3C] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#booking"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FDF8F2] bg-[#5C1D16] rounded-full transition-colors duration-200 hover:bg-[#43130E] whitespace-nowrap shrink-0"
          >
            Book Date
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#241410] hover:bg-[#F6ECE0] transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#5C1D16]/10 bg-[#FDF8F2] px-5 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-medium text-[#241410] border-b border-[#5C1D16]/8 last:border-b-0 hover:text-[#5C1D16]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center w-full py-3 px-5 text-sm font-semibold text-[#FDF8F2] bg-[#5C1D16] rounded-full hover:bg-[#43130E] transition-colors"
            >
              Book Your Wedding Date →
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
