import React, { useEffect, useRef, useState } from 'react';

interface StripRevealImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
  loading?: 'lazy' | 'eager';
  onError?: () => void;
  /** Number of horizontal strips sliding in from alternating opposite sides */
  stripCount?: number;
  /** Optional stagger delay before this card's strips begin entering */
  delayMs?: number;
}

export const StripRevealImage: React.FC<StripRevealImageProps> = ({
  src,
  alt,
  className = '',
  style,
  draggable,
  loading = 'eager',
  onError,
  stripCount = 8,
  delayMs = 0,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const preloadImgRef = useRef<HTMLImageElement | null>(null);

  const [inView, setInView] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [revealComplete, setRevealComplete] = useState(false);

  // Reset cleanly whenever src changes (e.g. preset toggle or photo swap)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setImgLoaded(true);
      setInView(true);
      setAnimateIn(true);
      setRevealComplete(true);
      return;
    }

    setAnimateIn(false);
    setRevealComplete(false);

    if (
      preloadImgRef.current?.complete &&
      preloadImgRef.current.naturalWidth > 0
    ) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [src]);

  // Also check cached completion right after preloader mounts on src change
  useEffect(() => {
    if (revealComplete || imgLoaded) return;
    if (
      preloadImgRef.current?.complete &&
      preloadImgRef.current.naturalWidth > 0
    ) {
      setImgLoaded(true);
    }
  }, [revealComplete, imgLoaded, src]);

  // Observe scroll entry at a clear visible threshold so strips are seen assembling
  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || inView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.22, rootMargin: '0px 0px -20px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  // Guarantee browser paints separated opposite-side strips first, then glides them together
  useEffect(() => {
    if (!inView || !imgLoaded || revealComplete || animateIn) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setAnimateIn(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [inView, imgLoaded, revealComplete, animateIn]);

  // Swap to single crisp <img> once all strips finish assembling
  useEffect(() => {
    if (!animateIn || revealComplete) return;
    const totalMs = delayMs + stripCount * 68 + 820;
    const timer = window.setTimeout(() => {
      setRevealComplete(true);
    }, totalMs);
    return () => window.clearTimeout(timer);
  }, [animateIn, revealComplete, delayMs, stripCount, src]);

  return (
    <div
      ref={wrapperRef}
      className="relative w-full h-full overflow-hidden bg-[#EADCCB]"
    >
      {revealComplete ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={loading}
          draggable={draggable}
          onError={onError}
          style={style}
          className={className}
        />
      ) : (
        <>
          {/* Hidden eager preloader ensures strips never animate before image pixels decode */}
          <img
            ref={preloadImgRef}
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="eager"
            draggable={false}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setRevealComplete(true);
              onError?.();
            }}
            className="sr-only"
          />
          {Array.from({ length: stripCount }, (_, i) => {
            const topPct = (i / stripCount) * 100;
            const bottomPct = ((stripCount - 1 - i) / stripCount) * 100;
            const clipTop = Math.max(0, topPct - (i === 0 ? 0 : 0.3));
            const clipBottom = Math.max(
              0,
              bottomPct - (i === stripCount - 1 ? 0 : 0.3),
            );
            const fromLeft = i % 2 === 0;
            const stripDelay = delayMs + i * 68;

            return (
              <div
                key={`${src}-strip-${i}`}
                aria-hidden="true"
                className="absolute inset-0 will-change-transform"
                style={{
                  clipPath: `inset(${clipTop}% 0% ${clipBottom}% 0%)`,
                  transform: animateIn
                    ? 'translate3d(0, 0, 0)'
                    : `translate3d(${fromLeft ? '-106%' : '106%'}, 0, 0)`,
                  opacity: animateIn ? 1 : 0.15,
                  transition: animateIn
                    ? `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${stripDelay}ms, opacity 520ms ease-out ${stripDelay}ms`
                    : 'none',
                }}
              >
                <img
                  src={src}
                  alt=""
                  referrerPolicy="no-referrer"
                  loading="eager"
                  draggable={false}
                  style={style}
                  className={className}
                />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
