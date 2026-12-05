import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Users,
} from 'lucide-react';
import { BRAND, HennaDesign } from '../data/hennaData';

export type OccasionOption =
  | 'Bridal Full-Arm & Feet'
  | 'Engagement / Mehndi Night'
  | 'Festive / Teej / Karwa Chauth'
  | 'Party Guest Group'
  | 'Casual / Everyday Henna';

export type CoverageOption =
  | 'Palm Only'
  | 'Mid-Forearm'
  | 'Full Elbow Bridal'
  | 'Bridal + Guest Package';

export type LocationOption =
  | 'Birtamode / Jhapa'
  | 'Damak'
  | 'Bhadrapur'
  | 'Outside Jhapa — Travel';

const OCCASIONS: {
  id: OccasionOption;
  subtitle: string;
  baseMin: number;
  baseMax: number;
}[] = [
  {
    id: 'Bridal Full-Arm & Feet',
    subtitle: 'Full heirloom bridal storytelling, lotus mandalas & custom portraits',
    baseMin: 8500,
    baseMax: 14500,
  },
  {
    id: 'Engagement / Mehndi Night',
    subtitle: 'Ring-ceremony florals, scalloped cuffs & intricate wrist artistry',
    baseMin: 3500,
    baseMax: 6500,
  },
  {
    id: 'Festive / Teej / Karwa Chauth',
    subtitle: 'Graceful blooming roses, leafy trails & festive palm motifs',
    baseMin: 1500,
    baseMax: 3500,
  },
  {
    id: 'Party Guest Group',
    subtitle: 'Dedicated hourly artistry for bridesmaids, family & wedding guests',
    baseMin: 4000,
    baseMax: 7500,
  },
  {
    id: 'Casual / Everyday Henna',
    subtitle: 'No occasion needed — book any day for self-care, birthdays, or minimalist art',
    baseMin: 800,
    baseMax: 2200,
  },
];

const COVERAGES: {
  id: CoverageOption;
  detail: string;
  duration: string;
  multiplier: number;
  cones: string;
}[] = [
  {
    id: 'Palm Only',
    detail: 'Front & back palms with crisp fingertip accents',
    duration: '45 – 90 mins',
    multiplier: 0.55,
    cones: '2–3 organic cones',
  },
  {
    id: 'Mid-Forearm',
    detail: 'Both hands front & back extending cleanly to mid-forearm',
    duration: '2 – 3 hrs',
    multiplier: 0.85,
    cones: '4–5 organic cones',
  },
  {
    id: 'Full Elbow Bridal',
    detail: 'Dense bridal coverage up to elbows + coordinated feet option',
    duration: '4.5 – 6 hrs',
    multiplier: 1.15,
    cones: '7–9 organic cones',
  },
  {
    id: 'Bridal + Guest Package',
    detail: 'Complete bridal mehndi plus curated strips for family & bridesmaids',
    duration: '6 – 8 hrs',
    multiplier: 1.45,
    cones: '12+ organic cones',
  },
];

const LOCATIONS: {
  id: LocationOption;
  note: string;
  travelFee: number;
}[] = [
  {
    id: 'Birtamode / Jhapa',
    note: 'Local Jhapa studio or home visit · Complimentary transit',
    travelFee: 0,
  },
  {
    id: 'Damak',
    note: 'In-home visit across Damak & nearby wards',
    travelFee: 800,
  },
  {
    id: 'Bhadrapur',
    note: 'In-home visit across Bhadrapur & Chandragadhi',
    travelFee: 700,
  },
  {
    id: 'Outside Jhapa — Travel',
    note: 'Itahari, Biratnagar, Dharan, Ilam & destination weddings in Nepal',
    travelFee: 2500,
  },
];

const STEP_LABELS = [
  { num: 1, title: 'Occasion' },
  { num: 2, title: 'Coverage' },
  { num: 3, title: 'Date & Venue' },
  { num: 4, title: 'Summary' },
];

interface BookingCalculatorProps {
  preselectedDesign: HennaDesign | null;
}

export const BookingCalculator: React.FC<BookingCalculatorProps> = ({
  preselectedDesign,
}) => {
  const [step, setStep] = useState<number>(1);
  const [occasion, setOccasion] = useState<OccasionOption>('Bridal Full-Arm & Feet');
  const [coverage, setCoverage] = useState<CoverageOption>('Full Elbow Bridal');
  const [location, setLocation] = useState<LocationOption>('Birtamode / Jhapa');
  const [eventDate, setEventDate] = useState<string>('');
  const [guestCount, setGuestCount] = useState<number>(6);
  const [clientName, setClientName] = useState<string>('');
  const [customLocation, setCustomLocation] = useState<string>('');
  const [designNotes, setDesignNotes] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  // Sync when user clicks "Estimate & Book This Style" from Portfolio Lightbox
  useEffect(() => {
    if (!preselectedDesign) return;
    if (
      OCCASIONS.some((o) => o.id === preselectedDesign.recommendedOccasion)
    ) {
      setOccasion(preselectedDesign.recommendedOccasion as OccasionOption);
    }
    if (
      COVERAGES.some((c) => c.id === preselectedDesign.recommendedCoverage)
    ) {
      setCoverage(preselectedDesign.recommendedCoverage as CoverageOption);
    }
    setDesignNotes(`Inspired by: ${preselectedDesign.title}`);
    setStep(3);
  }, [preselectedDesign]);

  const showGuestStepper =
    occasion === 'Party Guest Group' || coverage === 'Bridal + Guest Package';

  const todayIso = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const estimate = useMemo(() => {
    const occ = OCCASIONS.find((o) => o.id === occasion) ?? OCCASIONS[0];
    const cov = COVERAGES.find((c) => c.id === coverage) ?? COVERAGES[2];
    const loc = LOCATIONS.find((l) => l.id === location) ?? LOCATIONS[0];

    let min = Math.round((occ.baseMin * cov.multiplier) / 100) * 100;
    let max = Math.round((occ.baseMax * cov.multiplier) / 100) * 100;

    if (showGuestStepper) {
      const extraGuests = Math.max(0, guestCount - 4);
      min += extraGuests * 500;
      max += extraGuests * 700;
    }

    min += loc.travelFee;
    max += loc.travelFee;

    return {
      min,
      max,
      duration: cov.duration,
      cones: cov.cones,
      travelFee: loc.travelFee,
    };
  }, [occasion, coverage, location, guestCount, showGuestStepper]);

  const formattedDate = useMemo(() => {
    if (!eventDate) return 'Flexible / To be confirmed';
    const [y, m, d] = eventDate.split('-').map(Number);
    if (!y || !m || !d) return eventDate;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [eventDate]);

  const inquiryMessage = useMemo(() => {
    const lines = [
      `Namaste Divya! I'd love to inquire about a henna booking with Hennabydivya:`,
      ``,
      clientName.trim() ? `Name: ${clientName.trim()}` : null,
      `Occasion: ${occasion}`,
      `Coverage: ${coverage}`,
      showGuestStepper ? `Estimated Guests: ${guestCount}` : null,
      `Event Date: ${formattedDate}`,
      `Location: ${
        location === 'Outside Jhapa — Travel' && customLocation.trim()
          ? `${customLocation.trim()} (${location})`
          : location
      }`,
      `Estimated Package: NPR ${estimate.min.toLocaleString()} – ${estimate.max.toLocaleString()}`,
      designNotes.trim() ? `Design Notes: ${designNotes.trim()}` : null,
      ``,
      `Please let me know your availability for this date!`,
    ].filter((line): line is string => line !== null);

    return lines.join('\n');
  }, [
    clientName,
    occasion,
    coverage,
    showGuestStepper,
    guestCount,
    formattedDate,
    location,
    customLocation,
    estimate.min,
    estimate.max,
    designNotes,
  ]);

  const whatsappUrl = `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(inquiryMessage)}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="booking"
      className="py-16 sm:py-24 bg-[#F6ECE0]/70 border-y border-[#5C1D16]/10"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#966F20] mb-3">
            Bridal &amp; Party Estimator
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#241410] leading-[1.08] text-balance">
            Book Your Henna Session — Any Day
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#654E47] leading-relaxed">
            Henna isn’t only for weddings—book any day for bridal artistry,
            festivals, or everyday adornment, whether in Jhapa or with travel
            anywhere across Nepal.
          </p>
        </div>

        {/* Main Single-Elevation Architectural Booking Surface */}
        <div className="mt-10 rounded-2xl bg-[#FDF8F2] border border-[#C89B3C]/35 p-5 sm:p-8 lg:p-10">
          {/* Interactive 4-Step Progress Navigation */}
          <div
            role="tablist"
            aria-label="Booking calculator steps"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-6 border-b border-[#5C1D16]/10"
          >
            {STEP_LABELS.map((item) => {
              const isCurrent = step === item.num;
              const isDone = step > item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setStep(item.num)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isCurrent
                      ? 'bg-[#5C1D16] text-[#FDF8F2]'
                      : isDone
                        ? 'bg-[#F6ECE0] text-[#241410] hover:bg-[#EFE0CE]'
                        : 'bg-transparent text-[#654E47] hover:bg-[#F6ECE0]/60'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                      isCurrent
                        ? 'bg-[#C89B3C] text-[#241410]'
                        : isDone
                          ? 'bg-[#5C1D16] text-[#FDF8F2]'
                          : 'border border-[#5C1D16]/25 text-[#654E47]'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : item.num}
                  </span>
                  <span className="text-xs sm:text-sm font-medium whitespace-nowrap truncate">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Step Content */}
          <div className="mt-7 min-h-[300px]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#241410]">
                    01. Select Your Occasion Type
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
                    Choose the celebration you are preparing for.
                  </p>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {OCCASIONS.map((item) => {
                      const selected = occasion === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setOccasion(item.id)}
                          className={`text-left p-5 rounded-xl border transition-all duration-200 ${
                            selected
                              ? 'bg-[#F6ECE0] border-[#5C1D16] ring-1 ring-[#5C1D16]'
                              : 'bg-[#FDF8F2] border-[#5C1D16]/15 hover:border-[#C89B3C]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-serif text-xl font-semibold text-[#241410]">
                              {item.id}
                            </p>
                            <span
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                                selected
                                  ? 'bg-[#5C1D16] border-[#5C1D16] text-[#FDF8F2]'
                                  : 'border-[#5C1D16]/30'
                              }`}
                            >
                              {selected && <Check className="w-3 h-3" />}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#654E47]">
                            {item.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#241410]">
                    02. Choose Coverage Length
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
                    All packages include freshly prepared 100% organic cones and
                    lemon-sugar aftercare sealant.
                  </p>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {COVERAGES.map((item) => {
                      const selected = coverage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCoverage(item.id)}
                          className={`text-left p-5 rounded-xl border transition-all duration-200 ${
                            selected
                              ? 'bg-[#F6ECE0] border-[#5C1D16] ring-1 ring-[#5C1D16]'
                              : 'bg-[#FDF8F2] border-[#5C1D16]/15 hover:border-[#C89B3C]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-serif text-xl font-semibold text-[#241410]">
                              {item.id}
                            </p>
                            <span
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                                selected
                                  ? 'bg-[#5C1D16] border-[#5C1D16] text-[#FDF8F2]'
                                  : 'border-[#5C1D16]/30'
                              }`}
                            >
                              {selected && <Check className="w-3 h-3" />}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#654E47]">
                            {item.detail}
                          </p>
                          <p className="mt-3 text-[11px] font-medium text-[#966F20]">
                            {item.duration} · {item.cones}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {showGuestStepper && (
                    <div className="mt-5 p-4 rounded-xl bg-[#F6ECE0] border border-[#C89B3C]/35 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-[#5C1D16]" />
                        <div>
                          <p className="text-sm font-semibold text-[#241410]">
                            Number of Party Guests
                          </p>
                          <p className="text-xs text-[#654E47]">
                            Approximate count for bridesmaids &amp; family
                          </p>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setGuestCount((g) => Math.max(2, g - 1))}
                          className="w-9 h-9 rounded-full border border-[#5C1D16]/25 bg-[#FDF8F2] text-[#241410] font-semibold hover:border-[#5C1D16]"
                          aria-label="Decrease guest count"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-base font-semibold text-[#241410] tabular-nums">
                          {guestCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((g) => Math.min(40, g + 1))}
                          className="w-9 h-9 rounded-full border border-[#5C1D16]/25 bg-[#FDF8F2] text-[#241410] font-semibold hover:border-[#5C1D16]"
                          aria-label="Increase guest count"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#241410]">
                    03. Preferred Date &amp; Location
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#654E47]">
                    Henna can be applied any day of the year—casual or
                    ceremonial. (For weddings, booking 2 days ahead gives peak
                    mahogany depth.)
                  </p>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="henna-event-date"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#241410] mb-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#5C1D16]" />
                        <span>Preferred Henna Date</span>
                      </label>
                      <input
                        id="henna-event-date"
                        type="date"
                        min={todayIso}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FDF8F2] border border-[#5C1D16]/20 text-sm text-[#241410] focus:border-[#C89B3C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="henna-client-name"
                        className="block text-xs font-semibold text-[#241410] mb-1.5"
                      >
                        Your Name (Optional)
                      </label>
                      <input
                        id="henna-client-name"
                        type="text"
                        placeholder="e.g. Aashika Sharma"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FDF8F2] border border-[#5C1D16]/20 text-sm text-[#241410] placeholder:text-[#654E47]/60 focus:border-[#C89B3C] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Location in Nepal */}
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#241410] mb-2.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5C1D16]" />
                      <span>Location in Nepal</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {LOCATIONS.map((loc) => {
                        const selected = location === loc.id;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => setLocation(loc.id)}
                            className={`text-left p-4 rounded-xl border transition-colors ${
                              selected
                                ? 'bg-[#F6ECE0] border-[#5C1D16] ring-1 ring-[#5C1D16]'
                                : 'bg-[#FDF8F2] border-[#5C1D16]/15 hover:border-[#C89B3C]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#241410]">
                                {loc.id}
                              </span>
                              <span className="text-[11px] font-medium text-[#966F20] tabular-nums whitespace-nowrap">
                                {loc.travelFee === 0
                                  ? 'No transit fee'
                                  : `+NPR ${loc.travelFee.toLocaleString()}`}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#654E47]">
                              {loc.note}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {location === 'Outside Jhapa — Travel' && (
                      <div className="mt-3">
                        <label
                          htmlFor="henna-custom-location"
                          className="block text-xs font-semibold text-[#241410] mb-1.5"
                        >
                          Your City or Venue Location
                        </label>
                        <input
                          id="henna-custom-location"
                          type="text"
                          placeholder="e.g. Biratnagar, Itahari, Dharan, Kathmandu, or any city"
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-[#FDF8F2] border border-[#C89B3C]/60 text-sm text-[#241410] placeholder:text-[#654E47]/60 focus:border-[#5C1D16] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Optional Motif Notes */}
                  <div className="mt-4">
                    <label
                      htmlFor="henna-design-notes"
                      className="block text-xs font-semibold text-[#241410] mb-1.5"
                    >
                      Custom Motif or Portrait Requests (Optional)
                    </label>
                    <input
                      id="henna-design-notes"
                      type="text"
                      placeholder="e.g. Blooming lotus, groom initials, Shiva-Parvati bridal portrait"
                      value={designNotes}
                      onChange={(e) => setDesignNotes(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FDF8F2] border border-[#5C1D16]/20 text-sm text-[#241410] placeholder:text-[#654E47]/60 focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Package Summary Sheet */}
                    <div className="lg:col-span-7">
                      <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#966F20]">
                        Instant Package Summary
                      </p>
                      <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#241410]">
                        {occasion}
                      </h3>

                      <dl className="mt-5 divide-y divide-[#5C1D16]/10 text-sm">
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-[#654E47]">Coverage Length</dt>
                          <dd className="font-semibold text-[#241410] text-right">
                            {coverage}
                          </dd>
                        </div>
                        {showGuestStepper && (
                          <div className="py-3 flex items-center justify-between gap-4">
                            <dt className="text-[#654E47]">Estimated Guests</dt>
                            <dd className="font-semibold text-[#241410] tabular-nums">
                              {guestCount} guests
                            </dd>
                          </div>
                        )}
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-[#654E47]">Event Date</dt>
                          <dd className="font-semibold text-[#241410] text-right">
                            {formattedDate}
                          </dd>
                        </div>
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-[#654E47]">Location</dt>
                          <dd className="font-semibold text-[#241410] text-right">
                            {location === 'Outside Jhapa — Travel' &&
                            customLocation.trim()
                              ? `${customLocation.trim()} (${location})`
                              : location}
                          </dd>
                        </div>
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-[#654E47]">Session &amp; Cones</dt>
                          <dd className="font-medium text-[#241410] text-right">
                            {estimate.duration} · {estimate.cones}
                          </dd>
                        </div>
                        {designNotes.trim() && (
                          <div className="py-3 flex items-start justify-between gap-4">
                            <dt className="text-[#654E47] shrink-0">Motif Note</dt>
                            <dd className="font-medium text-[#241410] text-right">
                              {designNotes.trim()}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* Quote Total & Direct Booking Actions */}
                    <div className="lg:col-span-5 p-6 rounded-2xl bg-[#F6ECE0] border border-[#C89B3C]/40">
                      <p className="text-xs font-medium text-[#654E47]">
                        Estimated Investment (NPR)
                      </p>
                      <p className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#5C1D16] tabular-nums">
                        रू {estimate.min.toLocaleString()} –{' '}
                        {estimate.max.toLocaleString()}
                      </p>
                      <p className="mt-2 text-xs text-[#654E47] leading-relaxed">
                        Includes freshly mixed 100% organic Sojat henna cones,
                        lemon-sugar sealant, and stain care kit. Final quote
                        confirmed after motif consultation.
                      </p>

                      <div className="mt-6 flex flex-col gap-3">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-full bg-[#5C1D16] text-[#FDF8F2] text-sm font-semibold hover:bg-[#43130E] transition-colors text-center"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Send Booking Inquiry on WhatsApp →</span>
                        </a>

                        <a
                          href={BRAND.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full border border-[#C89B3C] bg-[#FDF8F2] text-[#241410] text-sm font-semibold hover:bg-[#EFE2D0] transition-colors text-center"
                        >
                          <Instagram className="w-4 h-4 text-[#5C1D16] shrink-0" />
                          <span>DM {BRAND.instagramHandle} on Instagram</span>
                        </a>

                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex items-center justify-center gap-1.5 w-full py-2 text-xs font-medium text-[#654E47] hover:text-[#5C1D16] transition-colors"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#5C1D16]" />
                              <span>Booking details copied to clipboard</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy inquiry text</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Step Footer Navigation + Live Running Estimate */}
          <div className="mt-8 pt-5 border-t border-[#5C1D16]/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#241410] border border-[#5C1D16]/20 hover:bg-[#F6ECE0] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
              ) : (
                <p className="text-xs text-[#654E47]">
                  Estimated range:{' '}
                  <strong className="text-[#5C1D16] tabular-nums">
                    रू {estimate.min.toLocaleString()} –{' '}
                    {estimate.max.toLocaleString()}
                  </strong>
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              {step > 1 && step < 4 && (
                <p className="hidden sm:block text-xs text-[#654E47]">
                  Est.{' '}
                  <strong className="text-[#5C1D16] tabular-nums">
                    रू {estimate.min.toLocaleString()} –{' '}
                    {estimate.max.toLocaleString()}
                  </strong>
                </p>
              )}
              {step < 4 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#5C1D16] text-[#FDF8F2] hover:bg-[#43130E] transition-colors"
                >
                  <span>
                    {step === 3 ? 'View Package Summary' : 'Continue'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
