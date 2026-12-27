import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { getBrandMeta } from '../data/brands';
import { getImagePath } from '../lib/images';
import type { Car } from '../types/car';
import { SmartImage } from './SmartImage';

interface ImageLightboxProps {
  car: Car;
  images: string[];
  labels?: (string | null)[];
  activeIndex: number;
  isOpen: boolean;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function ImageLightbox({
  car,
  images,
  labels,
  activeIndex,
  isOpen,
  onChangeIndex,
  onClose,
}: ImageLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const hasMultiple = images.length > 1;
  const safeIndex = activeIndex >= 0 && activeIndex < images.length ? activeIndex : 0;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button on open so keyboard navigation stays trapped inside lightbox
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((safeIndex - 1 + images.length) % images.length);
      } else if (hasMultiple && e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((safeIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen, hasMultiple, safeIndex, images.length, onChangeIndex, onClose]);

  if (!isOpen) return null;

  const localPath = getImagePath(car);
  const activeUrl = images[safeIndex] ?? localPath;
  const remainingSameCar = images.filter((_, idx) => idx !== safeIndex);
  const srcs = Array.from(new Set([activeUrl, ...remainingSameCar, localPath]));

  const handlePrev = () => {
    onChangeIndex((safeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    onChangeIndex((safeIndex + 1) % images.length);
  };

  const brandMeta = getBrandMeta(car.brand);

  const lightboxNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${car.displayName} full-screen image viewer`}
      onClick={onClose}
      onPointerDown={(e) => {
        pointerStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!hasMultiple || !pointerStartRef.current) return;
        const dx = e.clientX - pointerStartRef.current.x;
        const dy = e.clientY - pointerStartRef.current.y;
        pointerStartRef.current = null;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) handleNext();
          else handlePrev();
        }
      }}
      onPointerCancel={() => {
        pointerStartRef.current = null;
      }}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#08090B]/95 p-4 backdrop-blur-md sm:p-6"
    >
      {/* Top bar: counter & close */}
      <div
        className="relative z-10 flex items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="rounded-[2px] border border-white/15 bg-[#0D0E11] px-3 py-1 font-mono-num text-xs text-[#F4F4F0]">
            {labels?.[safeIndex] ? (
              <>
                <span className="text-[#5CFF3A]">{labels[safeIndex]}</span>
                {' · '}
              </>
            ) : null}
            {safeIndex + 1} / {Math.max(1, images.length)}
          </span>
          <span className="hidden sm:inline font-mono-num text-xs uppercase tracking-[0.18em] text-[#F4F4F0]">
            {car.displayName}
          </span>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image lightbox"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 bg-[#0D0E11] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main uncropped image stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-3">
        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            className="absolute left-1 sm:left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/20 bg-[#0D0E11]/90 text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className={`flex max-h-[90vh] max-w-[95vw] items-center justify-center ${
            hasMultiple
              ? 'h-[min(86vh,calc(100vh-9.75rem))] w-[95vw]'
              : 'h-[min(90vh,calc(100vh-5.5rem))] w-[95vw]'
          }`}
        >
          <SmartImage
            src={srcs}
            mode="contain"
            loading="eager"
            brand={brandMeta.shortName}
            model={car.model}
            viewNumber={safeIndex + 1}
            alt={`${car.displayName} — view ${safeIndex + 1}`}
            className="h-full w-full"
            fallback={
              <div className="flex aspect-[16/10] w-[min(86vw,780px)] flex-col justify-center rounded-[2px] border border-white/10 bg-gradient-to-br from-[#12141A] via-[#0C0D10] to-[#08090B] apex-grid-pattern p-8 sm:p-12">
                <span className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#5CFF3A]">
                  {brandMeta.shortName} · {car.generation}
                </span>
                <p className="mt-2 font-display text-4xl sm:text-6xl uppercase tracking-[0.02em] text-[#F4F4F0] leading-[0.9]">
                  {car.displayName}
                </p>
                <span className="mt-3 font-mono-num text-xs text-[#F4F4F0]">{localPath}</span>
              </div>
            }
          />
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            className="absolute right-1 sm:right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/20 bg-[#0D0E11]/90 text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Bottom thumbnail strip (only when multiple images exist) */}
      {hasMultiple && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 mx-auto flex w-fit max-w-full items-center gap-2.5 overflow-x-auto px-2 py-1"
        >
          {images.map((url, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`Select image ${idx + 1} of ${images.length}`}
                aria-pressed={isActive}
                className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[2px] bg-[#0C0D10] cursor-pointer transition-colors ${
                  isActive
                    ? 'outline-2 outline-[#5CFF3A] border border-[#5CFF3A]'
                    : 'border border-white/15 hover:border-white/45'
                }`}
              >
                <SmartImage
                  src={url === localPath ? [localPath] : [url, localPath]}
                  loading="lazy"
                  brand={car.brand}
                  model={car.model}
                  viewNumber={idx + 1}
                  alt={`${car.displayName} thumbnail ${idx + 1}`}
                  className="h-full w-full"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(lightboxNode, document.body) : lightboxNode;
}
