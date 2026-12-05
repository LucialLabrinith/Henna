import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';

interface ZoomableImageViewerProps {
  src: string;
  alt: string;
  imageStyle?: React.CSSProperties;
  onSwipeNext?: () => void;
  onSwipePrev?: () => void;
  className?: string;
}

interface ViewTransform {
  scale: number;
  x: number;
  y: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;
const ZOOM_STEP = 0.5;

export const ZoomableImageViewer: React.FC<ZoomableImageViewerProps> = ({
  src,
  alt,
  imageStyle,
  onSwipeNext,
  onSwipePrev,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Single atomic view state avoids nested setState calls and keeps zoom + pan synchronized
  const [view, setView] = useState<ViewTransform>({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const viewRef = useRef<ViewTransform>(view);
  viewRef.current = view;

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startScale: number;
    startX: number;
    startY: number;
    midX: number;
    midY: number;
  }>({
    active: false,
    startDist: 0,
    startScale: 1,
    startX: 0,
    startY: 0,
    midX: 0,
    midY: 0,
  });

  // Reset zoom & pan cleanly when switching images
  useEffect(() => {
    setView({ scale: 1, x: 0, y: 0 });
  }, [src]);

  // Compute exact pan bounds so user can reach every corner/edge of the photo at any zoom level
  const clampOffset = useCallback(
    (x: number, y: number, targetScale: number) => {
      if (targetScale <= 1.001) return { x: 0, y: 0 };
      const container = containerRef.current;
      const img = imgRef.current;
      if (!container || !img) return { x, y };

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const baseW = img.offsetWidth || cw;
      const baseH = img.offsetHeight || ch;

      const maxX = Math.max(0, (baseW * targetScale - cw) / 2 + 24);
      const maxY = Math.max(0, (baseH * targetScale - ch) / 2 + 24);

      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [],
  );

  // Atomic zoom centered around a specific client coordinate (or center if omitted)
  const applyZoomAt = useCallback(
    (nextScaleRaw: number, clientX?: number, clientY?: number) => {
      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, Math.round(nextScaleRaw * 100) / 100),
      );

      setView((prev) => {
        if (nextScale <= 1.001) {
          return { scale: 1, x: 0, y: 0 };
        }
        const container = containerRef.current;
        if (!container) return { ...prev, scale: nextScale };

        const rect = container.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX !== undefined ? clientX - cx : 0;
        const dy = clientY !== undefined ? clientY - cy : 0;
        const ratio = nextScale / prev.scale;

        const clamped = clampOffset(
          prev.x * ratio - dx * (ratio - 1),
          prev.y * ratio - dy * (ratio - 1),
          nextScale,
        );
        return { scale: nextScale, x: clamped.x, y: clamped.y };
      });
    },
    [clampOffset],
  );

  // Native non-passive wheel listener avoids React passive listener preventDefault errors
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.3 : -0.3;
      applyZoomAt(viewRef.current.scale + delta, e.clientX, e.clientY);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [applyZoomAt]);

  const handleZoomIn = () => {
    applyZoomAt(view.scale + ZOOM_STEP);
  };

  const handleZoomOut = () => {
    applyZoomAt(view.scale - ZOOM_STEP);
  };

  const handleReset = () => {
    setView({ scale: 1, x: 0, y: 0 });
  };

  // Pointer pan anywhere across the image (or horizontal swipe when at 1x)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pinchRef.current.active) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: viewRef.current.x,
      originY: viewRef.current.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pinchRef.current.active) return;
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }

    const currentScale = viewRef.current.scale;
    if (currentScale > 1) {
      const clamped = clampOffset(
        drag.originX + dx,
        drag.originY + dy,
        currentScale,
      );
      setView({ scale: currentScale, x: clamped.x, y: clamped.y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const dx = e.clientX - drag.startX;
    const wasMoved = drag.moved;
    drag.active = false;
    drag.pointerId = null;
    setIsDragging(false);

    const currentScale = viewRef.current.scale;

    if (currentScale === 1 && wasMoved) {
      if (dx < -60 && onSwipeNext) {
        onSwipeNext();
      } else if (dx > 60 && onSwipePrev) {
        onSwipePrev();
      }
      return;
    }

    // Single click/tap without dragging: zoom directly into the clicked spot
    if (!wasMoved) {
      if (currentScale < 2) {
        applyZoomAt(2, e.clientX, e.clientY);
      } else if (currentScale < 3) {
        applyZoomAt(3, e.clientX, e.clientY);
      } else {
        handleReset();
      }
    }
  };

  // Two-finger pinch-to-zoom support on mobile touchscreens
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      dragStateRef.current.active = false;
      setIsDragging(false);
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
        startScale: viewRef.current.scale,
        startX: viewRef.current.x,
        startY: viewRef.current.y,
        midX: (t1.clientX + t2.clientX) / 2,
        midY: (t1.clientY + t2.clientY) / 2,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const factor = dist / Math.max(1, pinchRef.current.startDist);
      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, pinchRef.current.startScale * factor),
      );
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = pinchRef.current.midX - cx;
      const dy = pinchRef.current.midY - cy;
      const ratio = nextScale / pinchRef.current.startScale;

      const clamped = clampOffset(
        pinchRef.current.startX * ratio - dx * (ratio - 1),
        pinchRef.current.startY * ratio - dy * (ratio - 1),
        nextScale,
      );
      setView({ scale: nextScale, x: clamped.x, y: clamped.y });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current.active = false;
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Interactive Zoom-Anywhere & Pan-Anywhere Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`w-full h-full flex items-center justify-center overflow-hidden select-none touch-none ${
          view.scale > 1
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          draggable={false}
          style={{
            ...imageStyle,
            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
            transformOrigin: 'center center',
            transition: isDragging
              ? 'none'
              : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="max-w-full max-h-full object-contain will-change-transform pointer-events-none"
        />
      </div>

      {/* Dedicated Zoom Out (Minimize) / Zoom Level / Zoom In / Reset Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#241410]/88 border border-[#E3C278]/40 text-[#FDF8F2] shadow-md"
      >
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={view.scale <= MIN_SCALE}
          aria-label="Zoom out (minimize)"
          title="Minimize / Zoom Out"
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#5C1D16] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>

        <span className="px-2 text-xs font-semibold tabular-nums min-w-[46px] text-center">
          {Math.round(view.scale * 100)}%
        </span>

        <button
          type="button"
          onClick={handleZoomIn}
          disabled={view.scale >= MAX_SCALE}
          aria-label="Zoom in"
          title="Zoom In"
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#5C1D16] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>

        {view.scale > 1 && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset zoom to full image"
            title="Fit full photo"
            className="ml-0.5 inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-[#5C1D16] hover:bg-[#73261D] text-[11px] font-semibold transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
};
