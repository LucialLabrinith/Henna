import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldCheck, X, ZoomIn } from 'lucide-react';
import { STAIN_PRESETS } from '../data/hennaData';
import { StripRevealImage } from './StripRevealImage';
import { ZoomableImageViewer } from './ZoomableImageViewer';

const OXIDATION_STAGES = [
  {
    id: '0h',
    label: '0 Hours · Fresh Paste',
    shortStage: 'Stage 1 · 0 Hours',
    headline: 'Fresh Organic Cone Paste',
    note: 'Matte earthy-umber organic cone lines',
    filter: 'saturate(0.62) sepia(0.22) contrast(1.06) brightness(1.05)',
  },
  {
    id: '12h',
    label: '12 Hours · Fresh Scrape',
    shortStage: 'Stage 2 · 12 Hours',
    headline: 'Warm Amber-Terracotta Base',
    note: 'Warm amber-terracotta tone emerges',
    filter: 'saturate(0.88) sepia(0.14) contrast(1.04) brightness(1.04)',
  },
  {
    id: '24h',
    label: '24 Hours · Deepening',
    shortStage: 'Stage 3 · 24 Hours',
    headline: 'Oxidizing Rich Rust Stain',
    note: 'Rich rust oxidizes through skin layers',
    filter: 'saturate(1.08) contrast(1.06) brightness(1.0)',
  },
  {
    id: '48h',
    label: '48 Hours · Peak Mahogany',
    shortStage: 'Stage 4 · 48 Hours',
    headline: 'Deep Cherry-Mahogany Stain',
    note: 'Royal cherry-mahogany bridal finish',
    filter: 'contrast(1.1) saturate(1.24) brightness(0.96)',
  },
];

export const StainTransformationSlider: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState<number>(3);
  const [activePresetIdx, setActivePresetIdx] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const activePreset = STAIN_PRESETS[activePresetIdx];
  const activeStage = OXIDATION_STAGES[activeStageIdx];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  return (
    <section
      id="stain-craft"
      className="py-16 sm:py-24 bg-[#F6ECE0]/65 border-y border-[#5C1D16]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#966F20] mb-3">
              Stain Transformation
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241410] leading-[1.1] text-balance">
              From Fresh Cone Paste to Rich Mahogany Stain
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#654E47]">
              Select any oxidation stage below to preview how Divya’s hand-mixed
              organic paste deepens over 48 hours—and click the photograph to
              open the full viewer and zoom anywhere across the hands.
            </p>

            {/* 100% Organic & Chemical-Free Cone Formula highlight */}
            <div className="mt-6 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[#FDF8F2] border border-[#C89B3C]/40 w-full">
              <ShieldCheck
                className="w-5 h-5 text-[#5C1D16] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#241410]">
                  100% Organic &amp; Chemical-Free Cone Formula
                </p>
                <p className="mt-0.5 text-xs text-[#654E47] leading-relaxed">
                  Zero PPD, zero black dye, zero harsh accelerators. Freshly
                  blended with pure eucalyptus &amp; lavender oils for safe,
                  sensitive-skin bridal staining.
                </p>
              </div>
            </div>

            {/* Design Switcher */}
            <div className="mt-7 w-full">
              <p className="text-xs font-medium text-[#654E47] mb-2.5">
                Inspect stain depth on signature design
              </p>
              <div className="inline-flex p-1 rounded-xl bg-[#FDF8F2] border border-[#5C1D16]/12 gap-1">
                {STAIN_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivePresetIdx(idx)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      activePresetIdx === idx
                        ? 'bg-[#5C1D16] text-[#FDF8F2]'
                        : 'text-[#654E47] hover:text-[#241410]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-[#654E47]">
                {activePreset.caption}
              </p>
            </div>

            {/* Oxidation Timeline Selector */}
            <div className="mt-6 w-full grid grid-cols-2 gap-2.5">
              {OXIDATION_STAGES.map((stage, idx) => {
                const isSelected = activeStageIdx === idx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#FDF8F2] border-[#C89B3C] text-[#241410]'
                        : 'bg-transparent border-[#5C1D16]/12 text-[#654E47] hover:bg-[#FDF8F2]/60'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#241410]">
                      {stage.label}
                    </p>
                    <p className="text-[11px] text-[#654E47] mt-0.5 leading-snug">
                      {stage.note}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Clickable & Zoomable Photo Frame */}
          <div className="lg:col-span-7">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setLightboxOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={`Open zoomable preview of ${activePreset.label} at ${activeStage.label}`}
              className="group relative aspect-[4/5] sm:aspect-[4/4.3] w-full max-w-[580px] mx-auto rounded-2xl overflow-hidden cursor-zoom-in border border-[#C89B3C]/40 bg-[#241410] shadow-sm"
            >
              <div className="absolute inset-0">
                <StripRevealImage
                  src={activePreset.image}
                  alt={`${activePreset.label} — ${activeStage.headline}`}
                  draggable={false}
                  loading="eager"
                  stripCount={8}
                  className="w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.03]"
                  style={{
                    filter: activeStage.filter,
                  }}
                />
              </div>

              {/* Measured bottom contrast scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#241410]/85 via-[#241410]/40 to-transparent"
              />

              {/* Clean Stage Caption & Click-to-Inspect Cue */}
              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-[#FDF8F2]">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E3C278]">
                    {activeStage.shortStage}
                  </p>
                  <p className="font-serif text-lg sm:text-xl leading-tight mt-0.5">
                    {activeStage.headline}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241410]/80 border border-[#E3C278]/40 text-xs font-medium text-[#FDF8F2] group-hover:bg-[#5C1D16] transition-colors whitespace-nowrap shrink-0">
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect Photo</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom-Anywhere & Pan-Anywhere Inspection Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activePreset.label} stain inspection`}
            className="fixed inset-0 z-50 bg-[#241410]/94 flex flex-col items-center justify-center p-4 sm:p-6"
          >
            {/* Top Bar inside Zoom Viewer */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl flex items-center justify-between gap-4 mb-3 text-[#FDF8F2]"
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E3C278]">
                  {activePreset.label} · {activeStage.label}
                </p>
                <p className="text-xs text-[#F6ECE0]/75 mt-0.5">
                  Click anywhere on the hand to zoom into that spot · Use + / −
                  to zoom or minimize · Drag to pan anywhere
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom viewer"
                className="w-10 h-10 rounded-full bg-[#FDF8F2]/12 text-[#FDF8F2] hover:bg-[#5C1D16] flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Interactive Zoom-Anywhere Viewport */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl h-[68vh] sm:h-[74vh] rounded-2xl overflow-hidden bg-[#170C0A] border border-[#C89B3C]/35"
            >
              <ZoomableImageViewer
                src={activePreset.image}
                alt={`${activePreset.label} — ${activeStage.headline}`}
                imageStyle={{ filter: activeStage.filter }}
              />
            </div>

            {/* Quick Stage Switcher inside Zoom Modal */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex flex-wrap items-center justify-center gap-2"
            >
              {OXIDATION_STAGES.map((stage, idx) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    activeStageIdx === idx
                      ? 'bg-[#C89B3C] text-[#241410]'
                      : 'bg-[#FDF8F2]/10 text-[#F6ECE0] hover:bg-[#FDF8F2]/20'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
