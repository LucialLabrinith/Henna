import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  DesignCategory,
  HennaDesign,
  PORTFOLIO_DESIGNS,
} from '../data/hennaData';
import { StripRevealImage } from './StripRevealImage';
import { ZoomableImageViewer } from './ZoomableImageViewer';

const CATEGORIES: DesignCategory[] = [
  'All Designs',
  'Bridal Full-Arm',
  'Lotus & Floral',
  'Engagement & Festive',
  'Minimalist Palm',
];

interface PortfolioGalleryProps {
  onSelectForBooking: (design: HennaDesign) => void;
}

interface TiltCardProps {
  design: HennaDesign;
  index: number;
  displayImage: string;
  isCustomPhoto: boolean;
  swapMode: boolean;
  onOpenLightbox: () => void;
  onSwapPhoto: (file: File) => void;
  onResetPhoto: () => void;
}

const TiltDesignCard: React.FC<TiltCardProps> = ({
  design,
  index,
  displayImage,
  isCustomPhoto,
  swapMode,
  onOpenLightbox,
  onSwapPhoto,
  onResetPhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 220,
    damping: 22,
  });

  useEffect(() => {
    setImgFailed(false);
  }, [displayImage]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSwapPhoto(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onSwapPhoto(file);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 950 }}
      className="group"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileTap={{ scale: 0.985 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl overflow-hidden bg-[#F6ECE0] border transition-colors duration-200 ${
          dragOver
            ? 'border-[#5C1D16] ring-2 ring-[#C89B3C]'
            : 'border-[#5C1D16]/12 hover:border-[#C89B3C]/70'
        }`}
      >
        {/* Hidden File Picker for Client Photo Swap */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Upload replacement photo for ${design.title}`}
        />

        {/* Visual Media Container */}
        <div
          onClick={() => {
            if (swapMode) {
              fileInputRef.current?.click();
            } else {
              onOpenLightbox();
            }
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (swapMode) fileInputRef.current?.click();
              else onOpenLightbox();
            }
          }}
          aria-label={
            swapMode
              ? `Swap photo for ${design.title}`
              : `Inspect ${design.title} in full screen`
          }
          className="relative aspect-[3/4] w-full overflow-hidden bg-[#EADCCB] cursor-pointer"
        >
          {!imgFailed ? (
            <StripRevealImage
              src={displayImage}
              alt={design.title}
              loading="eager"
              stripCount={8}
              delayMs={(index % 3) * 90}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F6ECE0] to-[#E6D4BE]">
              <p className="font-serif text-xl text-[#5C1D16] font-semibold">
                {design.title}
              </p>
              <p className="mt-2 text-xs text-[#654E47]">
                Drop or click to attach an Instagram bridal photo
              </p>
            </div>
          )}

          {/* Measured bottom scrim for subtle hover affordance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#241410]/65 via-[#241410]/20 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-95"
          />

          {/* Quick inspect / upload overlay when Swap Client Photos mode is active */}
          {swapMode && (
            <div className="absolute inset-3 rounded-xl border-2 border-dashed border-[#E3C278] bg-[#241410]/60 flex flex-col items-center justify-center p-4 text-center text-[#FDF8F2]">
              <ImagePlus className="w-6 h-6 text-[#E3C278] mb-2" />
              <p className="text-xs font-semibold tracking-wide">
                Drop or Click to Swap Photo
              </p>
              <p className="mt-1 text-[11px] text-[#F6ECE0]/85">
                Ready for real @hennbydivya Instagram photos
              </p>
            </div>
          )}

          {/* Bottom-right subtle zoom indicator */}
          {!swapMode && (
            <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241410]/75 text-[#FDF8F2] text-[11px] font-medium opacity-90 group-hover:bg-[#5C1D16] transition-colors">
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inspect</span>
            </div>
          )}
        </div>

        {/* Clean Unboxed Editorial Card Metadata (Zero Pill Sandwiches) */}
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#966F20] font-medium">
            <span className="truncate">
              {design.category} <span aria-hidden="true">·</span> {design.duration}
            </span>
            {isCustomPhoto && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onResetPhoto();
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[#5C1D16] hover:underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          <h3 className="mt-1.5 font-serif text-xl sm:text-[22px] font-semibold text-[#241410] leading-snug">
            {design.title}
          </h3>

          <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#654E47] line-clamp-2">
            {design.description}
          </p>

          <div className="mt-4 pt-3.5 border-t border-[#5C1D16]/10 flex items-center justify-between gap-3">
            <span className="text-xs text-[#654E47] truncate">
              {design.coverage}
            </span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5C1D16] hover:text-[#966F20] transition-colors whitespace-nowrap shrink-0"
              title="Swap with your own Instagram photo"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Swap Photo</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
};

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({
  onSelectForBooking,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<DesignCategory>('All Designs');
  const [swapMode, setSwapMode] = useState(false);
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const lightboxFileRef = useRef<HTMLInputElement | null>(null);

  // Clean up created object URLs on unmount
  const createdUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const filteredDesigns = PORTFOLIO_DESIGNS.filter((item) => {
    if (activeCategory === 'All Designs') return true;
    return (
      item.category === activeCategory ||
      item.secondaryCategories?.includes(activeCategory)
    );
  });

  const activeLightboxIndex = lightboxId
    ? filteredDesigns.findIndex((d) => d.id === lightboxId)
    : -1;
  const activeDesign =
    activeLightboxIndex >= 0 ? filteredDesigns[activeLightboxIndex] : null;

  const handleSwapPhoto = (designId: string, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    createdUrlsRef.current.push(objectUrl);
    setCustomPhotos((prev) => ({ ...prev, [designId]: objectUrl }));
  };

  const handleResetPhoto = (designId: string) => {
    setCustomPhotos((prev) => {
      const next = { ...prev };
      delete next[designId];
      return next;
    });
  };

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (!lightboxId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowRight' && filteredDesigns.length > 1) {
        const nextIdx = (activeLightboxIndex + 1) % filteredDesigns.length;
        setLightboxId(filteredDesigns[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && filteredDesigns.length > 1) {
        const prevIdx =
          (activeLightboxIndex - 1 + filteredDesigns.length) %
          filteredDesigns.length;
        setLightboxId(filteredDesigns[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxId, activeLightboxIndex, filteredDesigns]);

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-[#FDF8F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#966F20] mb-3">
              Signature Portfolio
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#241410] leading-[1.08] text-balance">
              Curated Bridal, Lotus &amp; Festive Designs
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#654E47] leading-relaxed">
              Every composition is freehand-drawn to match your bridal lehenga,
              jewelry proportions, and ceremony story. Click any artwork to zoom
              in, or swap in your own Instagram client photos directly.
            </p>
          </div>

          {/* Client Photo Swap Ready Studio Control */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSwapMode((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-full border transition-colors whitespace-nowrap ${
                swapMode
                  ? 'bg-[#5C1D16] text-[#FDF8F2] border-[#5C1D16]'
                  : 'bg-[#F6ECE0] text-[#241410] border-[#C89B3C]/50 hover:border-[#C89B3C]'
              }`}
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              <span>
                {swapMode
                  ? 'Done Swapping Photos'
                  : 'Upload / Swap Client Photos'}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter henna designs by style"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#5C1D16] text-[#FDF8F2]'
                    : 'bg-[#F6ECE0] text-[#654E47] hover:text-[#241410] border border-[#5C1D16]/10'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3D-Tilt Portfolio Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredDesigns.map((design, idx) => (
              <TiltDesignCard
                key={design.id}
                design={design}
                index={idx}
                displayImage={customPhotos[design.id] ?? design.image}
                isCustomPhoto={Boolean(customPhotos[design.id])}
                swapMode={swapMode}
                onOpenLightbox={() => {
                  setLightboxId(design.id);
                }}
                onSwapPhoto={(file) => handleSwapPhoto(design.id, file)}
                onResetPhoto={() => handleResetPhoto(design.id)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Fullscreen Lightbox Zoom Modal */}
      <AnimatePresence>
        {activeDesign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#241410]/92 flex items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeDesign.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[90vh] bg-[#FDF8F2] rounded-2xl overflow-hidden border border-[#C89B3C]/40 grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setLightboxId(null)}
                className="absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full bg-[#241410]/85 text-[#FDF8F2] hover:bg-[#5C1D16] flex items-center justify-center transition-colors"
                aria-label="Close gallery preview"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Image Viewer Pane with Zoom-Anywhere, Minimize (-), Pan-Anywhere & Mobile Swipe */}
              <div className="lg:col-span-7 relative bg-[#1D100D] h-[52vh] sm:h-[60vh] lg:h-[82vh] overflow-hidden">
                <ZoomableImageViewer
                  src={customPhotos[activeDesign.id] ?? activeDesign.image}
                  alt={activeDesign.title}
                  onSwipeNext={
                    filteredDesigns.length > 1
                      ? () => {
                          const nextIdx =
                            (activeLightboxIndex + 1) % filteredDesigns.length;
                          setLightboxId(filteredDesigns[nextIdx].id);
                        }
                      : undefined
                  }
                  onSwipePrev={
                    filteredDesigns.length > 1
                      ? () => {
                          const prevIdx =
                            (activeLightboxIndex - 1 + filteredDesigns.length) %
                            filteredDesigns.length;
                          setLightboxId(filteredDesigns[prevIdx].id);
                        }
                      : undefined
                  }
                />

                {/* Prev / Next Navigation */}
                {filteredDesigns.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (activeLightboxIndex - 1 + filteredDesigns.length) %
                          filteredDesigns.length;
                        setLightboxId(filteredDesigns[prevIdx].id);
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#241410]/80 text-[#FDF8F2] hover:bg-[#5C1D16] flex items-center justify-center transition-colors"
                      aria-label="Previous design"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx =
                          (activeLightboxIndex + 1) % filteredDesigns.length;
                        setLightboxId(filteredDesigns[nextIdx].id);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#241410]/80 text-[#FDF8F2] hover:bg-[#5C1D16] flex items-center justify-center transition-colors"
                      aria-label="Next design"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Editorial Details Sidebar */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[38vh] lg:max-h-[86vh]">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F20]">
                    {activeDesign.category} · {activeDesign.coverage}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#241410] leading-tight">
                    {activeDesign.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#654E47]">
                    {activeDesign.description}
                  </p>

                  <dl className="mt-6 pt-5 border-t border-[#5C1D16]/12 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-[#654E47]">Estimated Time</dt>
                      <dd className="mt-1 font-semibold text-[#241410]">
                        {activeDesign.duration}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#654E47]">48h Stain Depth</dt>
                      <dd className="mt-1 font-semibold text-[#5C1D16]">
                        {activeDesign.stainDepth}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 pt-5 border-t border-[#5C1D16]/12 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectForBooking(activeDesign);
                      setLightboxId(null);
                    }}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full bg-[#5C1D16] text-[#FDF8F2] text-sm font-semibold hover:bg-[#43130E] transition-colors"
                  >
                    <span>Estimate &amp; Book This Style</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <input
                    ref={lightboxFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleSwapPhoto(activeDesign.id, file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => lightboxFileRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full border border-[#C89B3C]/60 text-[#241410] text-xs font-semibold hover:bg-[#F6ECE0] transition-colors"
                  >
                    <ImagePlus className="w-4 h-4 text-[#5C1D16]" />
                    <span>Swap With Client Instagram Photo</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
