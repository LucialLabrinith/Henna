import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { CARE_GUIDE_ITEMS } from '../data/hennaData';

export const CareGuideAccordion: React.FC = () => {
  const [openId, setOpenId] = useState<string>(CARE_GUIDE_ITEMS[0].id);

  return (
    <section id="care-guide" className="py-16 sm:py-24 bg-[#FDF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Editorial Introduction */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#966F20] mb-3">
              Bridal Stain Care Guide
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241410] leading-[1.1] text-balance">
              How to Unlock Your Deepest Bridal Stain
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#654E47]">
              Pure organic henna is a living botanical craft. Because our cones
              contain zero synthetic dyes, gentle skin preparation and warm
              aftercare make all the difference between a light rust stain and a
              luminous cherry-mahogany finish.
            </p>

            {/* Studio Craft Note */}
            <div className="mt-8 pt-6 border-t border-[#5C1D16]/12">
              <p className="font-serif text-xl italic text-[#5C1D16]">
                “Every bridal cone is hand-rolled fresh in Jhapa 24 hours before
                your ceremony for peak dye release.”
              </p>
              <p className="mt-2 text-xs font-medium text-[#654E47]">
                Divya Gautam · Founder &amp; Lead Henna Artist, Hennabydivya
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Accordion */}
          <div className="lg:col-span-7 divide-y divide-[#5C1D16]/12 border-y border-[#5C1D16]/12">
            {CARE_GUIDE_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-2">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`care-panel-${item.id}`}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-serif text-xl sm:text-2xl font-medium text-[#C89B3C] tabular-nums shrink-0">
                        {item.step}.
                      </span>
                      <div>
                        <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#241410] group-hover:text-[#5C1D16] transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs sm:text-sm text-[#654E47]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-9 h-9 rounded-full border border-[#5C1D16]/18 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 bg-[#5C1D16] text-[#FDF8F2] border-[#5C1D16]'
                          : 'bg-[#F6ECE0] text-[#241410]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`care-panel-${item.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pl-0 sm:pl-10 pr-2">
                          <p className="text-sm leading-relaxed text-[#241410]/90 mb-4">
                            {item.summary}
                          </p>
                          <ul className="space-y-3">
                            {item.tips.map((tip, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-[#654E47]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C89B3C] shrink-0"
                                />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
