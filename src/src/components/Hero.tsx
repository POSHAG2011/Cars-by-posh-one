import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_CARS } from '../data';
import { BRANDS } from '../data/brands';
import {
  getCarGalleryImages,
  getHeroImageSources,
  HERO_IMAGE_PATH,
} from '../lib/images';
import { SITE } from '../lib/site';
import { SmartImage } from './SmartImage';

export function Hero() {
  const [scrollY, setScrollY] = useState(0);
  const customHeroUrls = getHeroImageSources().filter((u) => u !== HERO_IMAGE_PATH);
  const jesko = ALL_CARS.find((c) => c.id === 'koenigsegg-jesko');
  const jeskoSources = jesko ? getCarGalleryImages(jesko) : [];
  const heroSources = Array.from(
    new Set([...customHeroUrls, ...jeskoSources, HERO_IMAGE_PATH])
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const onScroll = () => {
      setScrollY(Math.min(window.scrollY, 600));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="relative flex min-h-[560px] lg:min-h-[calc(100vh-12rem)] items-center overflow-hidden border-b border-white/[0.08] bg-[#08090B]">
      {/* Architectural grid + subtle radial green highlight behind hero */}
      <div className="absolute inset-0 apex-grid-radial opacity-90" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(92,255,58,0.09),transparent_55%)]"
        aria-hidden="true"
      />

      <div
        style={{ transform: `translate3d(0, ${scrollY * 0.14}px, 0)` }}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        <div className="h-full w-full animate-ken-burns opacity-70">
          <SmartImage
            src={heroSources}
            alt={`${SITE.fullName} — ${SITE.publicTitle}`}
            loading="eager"
            mode="banner"
            className="h-full w-full !bg-transparent"
            fallback={null}
          />
        </div>
      </div>

      {/* Editorial dark scrim: left-to-right + bottom fade */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08090B] via-[#08090B]/65 to-[#08090B]/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-[#08090B]/50"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-3xl">
          <p
            style={{ animationDelay: '0ms' }}
            className="animate-hero-in font-mono-num text-[11px] uppercase tracking-[0.28em] text-[#5CFF3A]"
          >
            {ALL_CARS.length} cars · {BRANDS.length} brands · every spec
          </p>

          <h1
            style={{ animationDelay: '90ms' }}
            className="animate-hero-in mt-4 font-display text-[clamp(4.4rem,11vw,9.5rem)] uppercase leading-[0.86] tracking-[0.02em] text-[#F4F4F0]"
          >
            {SITE.nameLead}
            <span className="block text-[#5CFF3A]">{SITE.nameAccent}</span>
          </h1>

          <p
            style={{ animationDelay: '180ms' }}
            className="animate-hero-in mt-6 max-w-xl text-base leading-relaxed text-[#F4F4F0] sm:text-lg"
          >
            {SITE.hook} Power, torque, gearboxes, differentials and headlights for{' '}
            {ALL_CARS.length} performance cars from {BRANDS.length} brands, side by side.
          </p>

          <div
            style={{ animationDelay: '270ms' }}
            className="animate-hero-in mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/lineup"
              className="btn-primary inline-flex items-center gap-3 rounded-[2px] px-7 py-4 text-xs whitespace-nowrap"
            >
              <span>Explore the lineup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/compare"
              className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-7 py-4 text-xs whitespace-nowrap"
            >
              Compare cars
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
