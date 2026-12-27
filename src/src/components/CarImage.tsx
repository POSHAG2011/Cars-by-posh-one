import { getBrandMeta } from '../data/brands';
import { getCarPrimaryImageSources, getImagePath } from '../lib/images';
import type { Car } from '../types/car';
import { SmartImage } from './SmartImage';

interface CarImageProps {
  car: Car;
  variant?: 'card' | 'hero' | 'thumb';
  className?: string;
  srcs?: string[];
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  viewNumber?: number;
  hidePlaceholderOnError?: boolean;
}

export function CarImage({
  car,
  variant = 'card',
  className = '',
  srcs,
  loading = 'lazy',
  fetchPriority,
  viewNumber,
  hidePlaceholderOnError = false,
}: CarImageProps) {
  const path = getImagePath(car);
  const resolvedSrcs = srcs ?? getCarPrimaryImageSources(car);
  const brandMeta = getBrandMeta(car.brand);

  const isThumb = variant === 'thumb';
  const isHero = variant === 'hero';

  const placeholder = hidePlaceholderOnError ? null : (
    <div
      className={`absolute inset-0 flex flex-col bg-gradient-to-br from-[#12141A] via-[#0C0D10] to-[#08090B] apex-grid-pattern ${
        isThumb
          ? 'justify-center p-1.5'
          : isHero
          ? 'justify-start p-5 sm:p-8'
          : 'justify-center px-5 py-10'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(92,255,58,0.08),transparent_60%)]"
        aria-hidden="true"
      />
      {isThumb ? (
        <p className="relative font-display text-xs uppercase tracking-[0.04em] text-[#F4F4F0] leading-tight line-clamp-2">
          {car.model}
        </p>
      ) : isHero ? (
        <div className="relative flex flex-wrap items-center justify-between gap-2 pt-10 sm:pt-12">
          <span className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            {brandMeta.shortName} · {car.generation}
          </span>
          <span className="font-mono-num text-[10px] text-[#F4F4F0]">{path}</span>
        </div>
      ) : (
        <div className="relative space-y-1.5">
          <span className="block font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            {brandMeta.shortName} · {car.generation}
          </span>
          <p className="font-display text-3xl sm:text-4xl uppercase tracking-[0.02em] text-[#F4F4F0] leading-[0.9] line-clamp-2">
            {car.model}
          </p>
          <span className="block font-mono-num text-[10px] text-[#F4F4F0] truncate">
            {path}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <SmartImage
      src={resolvedSrcs}
      alt={`${car.displayName} — ${car.tagline}`}
      brand={brandMeta.shortName}
      model={car.model}
      viewNumber={viewNumber}
      loading={loading}
      fetchPriority={fetchPriority}
      className={className}
      fallback={placeholder}
    />
  );
}
