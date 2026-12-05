import React from 'react';
import { ArrowUpRight, Instagram, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/hennaData';
import { HennabydivyaLogo } from './HennabydivyaLogo';

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

export const Footer: React.FC = () => {
  const directWhatsappUrl = `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(
    'Namaste Divya! I visited Hennabydivya and would like to inquire about henna bookings.',
  )}`;

  return (
    <footer className="bg-[#241410] text-[#FDF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FDF8F2]/12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <HennabydivyaLogo variant="dark" size="lg" />
            <p className="mt-4 text-sm leading-relaxed text-[#F6ECE0]/75 max-w-sm">
              Bespoke bridal, engagement, and festive organic henna artistry by
              Divya Gautam. Serving brides across Birtamode, Damak, Bhadrapur,
              and destination weddings throughout Nepal.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C89B3C]">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6ECE0]/80">
              <li>
                <a href="#gallery" className="hover:text-[#FDF8F2] transition-colors">
                  Design Gallery
                </a>
              </li>
              <li>
                <a
                  href="#stain-craft"
                  className="hover:text-[#FDF8F2] transition-colors"
                >
                  Stain Transformation
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-[#FDF8F2] transition-colors">
                  Bridal Quote Estimator
                </a>
              </li>
              <li>
                <a
                  href="#care-guide"
                  className="hover:text-[#FDF8F2] transition-colors"
                >
                  Bridal Stain Care Guide
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Direct Booking Links */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C89B3C]">
              Connect With Divya
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-4 py-3 rounded-xl bg-[#FDF8F2]/6 border border-[#FDF8F2]/12 hover:border-[#C89B3C]/60 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#FDF8F2]">
                  <Instagram className="w-4 h-4 text-[#C89B3C]" />
                  <span>Instagram {BRAND.instagramHandle}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#C89B3C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={BRAND.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-4 py-3 rounded-xl bg-[#FDF8F2]/6 border border-[#FDF8F2]/12 hover:border-[#C89B3C]/60 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#FDF8F2]">
                  <TikTokIcon className="w-4 h-4 text-[#C89B3C]" />
                  <span>TikTok {BRAND.tiktokHandle}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#C89B3C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-4 py-3 rounded-xl bg-[#5C1D16] border border-[#C89B3C]/40 hover:bg-[#6E231B] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#FDF8F2]">
                  <MessageCircle className="w-4 h-4 text-[#E3C278]" />
                  <span>WhatsApp Direct</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#E3C278] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F6ECE0]/60">
          <p>© 2026 Hennabydivya • Jhapa, Nepal</p>
          <p>Bridal · Engagement · Festive Organic Henna Artistry</p>
        </div>
      </div>
    </footer>
  );
};
