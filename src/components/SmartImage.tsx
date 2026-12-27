import { useState, type ReactNode } from 'react';

export interface SmartImageProps {
  src: string | readonly string[];
  alt?: string;
  brand?: string;
  model?: string;
  viewNumber?: number;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  mode?: 'auto' | 'contain' | 'banner';
  className?: string;
  imgClassName?: string;
  fallback?: ReactNode;
  onStatusChange?: (status: 'loading' | 'loaded' | 'error') => void;
}

function buildAltText(
  alt: string | undefined,
  brand: string | undefined,
  model: string | undefined,
  viewNumber: number | undefined
): string {
  if (alt && alt.trim().length > 0) return alt.trim();
  const parts = [brand?.trim(), model?.trim()].filter(Boolean);
  if (viewNumber !== undefined) {
    parts.push(`view ${viewNumber}`);
  }
  return parts.length > 0 ? parts.join(' ') : 'Vehicle photo';
}

export function SmartImage({
  src,
  alt,
  brand,
  model,
  viewNumber,
  loading = 'lazy',
  fetchPriority,
  mode = 'auto',
  className = '',
  imgClassName = '',
  fallback,
  onStatusChange,
}: SmartImageProps) {
  const sources = (typeof src === 'string' ? [src] : src).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );
  const srcKey = sources.join('\n');
  const resolvedAlt = buildAltText(alt, brand, model, viewNumber);

  return (
    <SmartImageInner
      key={srcKey}
      sources={sources}
      alt={resolvedAlt}
      loading={loading}
      fetchPriority={fetchPriority}
      mode={mode}
      className={className}
      imgClassName={imgClassName}
      fallback={fallback}
      onStatusChange={onStatusChange}
    />
  );
}

interface SmartImageInnerProps {
  sources: string[];
  alt: string;
  loading: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  mode: 'auto' | 'contain' | 'banner';
  className: string;
  imgClassName: string;
  fallback?: ReactNode;
  onStatusChange?: (status: 'loading' | 'loaded' | 'error') => void;
}

function SmartImageInner({
  sources,
  alt,
  loading,
  fetchPriority,
  mode,
  className,
  imgClassName,
  fallback,
  onStatusChange,
}: SmartImageInnerProps) {
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    sources.length > 0 ? 'loading' : 'error'
  );

  const activeSrc = sources[candidateIndex];
  const hasActiveCandidate = Boolean(activeSrc) && status !== 'error';

  const handleError = () => {
    const nextIndex = candidateIndex + 1;
    if (nextIndex < sources.length) {
      setCandidateIndex(nextIndex);
      setStatus('loading');
      onStatusChange?.('loading');
    } else {
      setStatus('error');
      onStatusChange?.('error');
    }
  };

  const isContainOnly = mode === 'contain';
  const isBanner = mode === 'banner';
  const showBlurredBackdrop = mode === 'auto' && hasActiveCandidate && status === 'loaded';

  return (
    <div
      className={`relative overflow-hidden select-none ${
        isContainOnly
          ? `flex items-center justify-center ${
              status !== 'loaded' ? 'bg-[#0C0D10]' : 'bg-transparent'
            }`
          : isBanner
          ? 'bg-transparent'
          : 'bg-[#0C0D10]'
      } ${className}`}
      data-image-status={status}
    >
      {/* Loading skeleton shimmer */}
      {status === 'loading' && (
        <div
          className="pointer-events-none absolute inset-0 apex-skeleton-shimmer"
          aria-hidden="true"
        />
      )}

      {/* Placeholder when all image candidates fail */}
      {status === 'error' &&
        (fallback !== undefined ? (
          fallback
        ) : (
          <div
            className={`${
              isContainOnly
                ? 'flex h-[52vh] w-[min(82vw,760px)] items-center justify-center rounded-[2px] border border-white/10'
                : 'absolute inset-0 flex items-center justify-center'
            } bg-gradient-to-br from-[#12141A] via-[#0C0D10] to-[#08090B] apex-grid-pattern p-4`}
          >
            <span className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#F4F4F0]">
              {alt}
            </span>
          </div>
        ))}

      {/* Blurred, darkened, scaled backdrop of the SAME image behind uncropped car photo */}
      {showBlurredBackdrop && (
        <>
          <img
            src={activeSrc}
            alt=""
            aria-hidden="true"
            loading={loading}
            decoding="async"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.15] blur-[24px] opacity-50 brightness-75"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[#08090B]/25"
            aria-hidden="true"
          />
        </>
      )}

      {/* Primary sharp image: never cropped for car photos (object-contain), never distorted */}
      {hasActiveCandidate && (
        <img
          src={activeSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          fetchPriority={fetchPriority}
          style={{ imageRendering: 'auto' }}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0) {
              setStatus('loaded');
              onStatusChange?.('loaded');
            } else {
              handleError();
            }
          }}
          onError={handleError}
          className={
            isBanner
              ? `relative z-[1] h-full w-full object-cover object-center transition-opacity duration-500 ${
                  status === 'loaded' ? 'opacity-100' : 'opacity-0'
                } ${imgClassName}`
              : `relative z-[1] h-full w-full object-contain object-center transition-opacity duration-300 ${
                  status === 'loaded' ? 'opacity-100' : 'opacity-0'
                } ${imgClassName}`
          }
        />
      )}
    </div>
  );
}
