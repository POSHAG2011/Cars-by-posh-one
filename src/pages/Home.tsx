import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CarGrid } from '../components/CarGrid';
import { CarImage } from '../components/CarImage';
import { GenerationCard } from '../components/GenerationCard';
import { Hero } from '../components/Hero';
import { PowerCurveAll } from '../components/PowerCurveAll';
import { RecordBreakers } from '../components/RecordBreakers';
import { StatStrip } from '../components/StatStrip';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useFilters } from '../context/FilterContext';
import { ALL_CARS, ICON_FAMILIES } from '../data';
import { BRANDS } from '../data/brands';
import { getCarConfiguredImageUrls } from '../lib/images';
import {
  computeBrandSummaries,
  computeRecords,
  computeSiteStats,
  getBrandShowcaseCar,
  getFeaturedWholeFamilyCars,
} from '../lib/stats';
import { formatThinNumber } from '../lib/units';

export function Home() {
  const navigate = useNavigate();
  const { setGlobalBrand } = useFilters();

  const stats = computeSiteStats(ALL_CARS);
  const brandSummaries = computeBrandSummaries(ALL_CARS);
  const featuredCars = getFeaturedWholeFamilyCars(ALL_CARS, BRANDS.length);
  const records = computeRecords(ALL_CARS);

  // Pick the most recent family (by newest launch year) for the Icons / Generations preview
  const previewFamily =
    [...ICON_FAMILIES].sort((a, b) => {
      const maxA = Math.max(...a.cars.map((c) => c.launchYear));
      const maxB = Math.max(...b.cars.map((c) => c.launchYear));
      return maxB - maxA;
    })[0] ?? ICON_FAMILIES[0];

  const previewCars = previewFamily
    ? [...previewFamily.cars].sort((a, b) => b.launchYear - a.launchYear).slice(0, 3)
    : [];

  return (
    <div>
      {/* 1. Hero */}
      <Hero />

      {/* 2. Key-stat strip */}
      <StatStrip stats={stats} />

      {/* 3. Brands section */}
      <section className="border-b border-white/[0.08] bg-[#08090B] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              kicker={`${BRANDS.length} brands · 2001 — 2026`}
              lead="The whole family of"
              accentWord="car brands"
              accentColor="green"
              action={
                <Link
                  to="/lineup"
                  onClick={() => setGlobalBrand('all')}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-white/[0.18] px-4 py-2.5 font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A]"
                >
                  <span>All {ALL_CARS.length} models</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BRANDS.map((brand, idx) => {
              const summary = brandSummaries[brand.id];
              const showcaseCar = getBrandShowcaseCar(
                ALL_CARS,
                brand.id,
                (c) => getCarConfiguredImageUrls(c).length > 0
              );

              return (
                <Reveal key={brand.id} delay={idx * 45}>
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalBrand(brand.id);
                      navigate('/lineup');
                    }}
                    className="group flex aspect-[4/3] min-h-[260px] w-full flex-col overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10] text-left transition-all duration-300 hover:border-[#5CFF3A]/70 hover:shadow-[0_0_24px_rgba(92,255,58,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CFF3A] cursor-pointer"
                  >
                    <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-[#08090B]">
                      {showcaseCar && (
                        <CarImage
                          car={showcaseCar}
                          variant="card"
                          className="h-full w-full"
                        />
                      )}

                      {showcaseCar && (
                        <span className="absolute top-2.5 left-2.5 z-10 max-w-[calc(100%-1.25rem)] truncate rounded-[2px] border border-white/15 bg-[#08090B]/90 px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#F4F4F0] backdrop-blur-sm">
                          {showcaseCar.model}
                        </span>
                      )}
                    </div>

                    <div className="shrink-0 flex flex-col justify-end border-t border-white/[0.1] bg-[#08090B]/90 p-4 backdrop-blur">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
                          {brand.country}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#5CFF3A] transition-transform duration-200 group-hover:translate-x-1" />
                      </div>

                      <h3 className="mt-1 font-display text-2xl sm:text-3xl uppercase leading-[0.95] tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A]">
                        {brand.shortName}
                      </h3>

                      <div className="mt-2 flex items-center justify-between font-mono-num text-xs text-[#F4F4F0]">
                        <span>
                          <strong>{summary.count}</strong> models{' '}
                          <span className="text-[#5CFF3A]">·</span> Peak{' '}
                          <strong>{formatThinNumber(summary.peakHp)}</strong> hp
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. "Top Cars from brands" section */}
      <section className="border-b border-white/[0.08] bg-[#0D0E11] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              kicker="Brand Flagships"
              lead="Top Cars from"
              accentWord="brands"
              accentColor="orange"
              action={
                <Link
                  to="/lineup"
                  className="inline-flex items-center gap-2 rounded-[2px] border border-white/[0.18] px-4 py-2.5 font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A]"
                >
                  <span>See all {ALL_CARS.length} cars</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </Reveal>

          <Reveal delay={80} className="mt-10">
            <CarGrid cars={featuredCars} />
          </Reveal>
        </div>
      </section>

      {/* 5. "The Posh formula" — three numbered columns 01 / 02 / 03 */}
      <section className="relative border-b border-white/[0.08] bg-[#08090B] py-20 sm:py-24">
        <div className="pointer-events-none absolute inset-0 apex-grid-bg opacity-65" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              kicker="How we spec"
              lead="The Posh"
              accentWord="formula"
              accentColor="green"
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            <Reveal delay={40}>
              <div className="border-t border-white/[0.14] pt-6">
                <span className="font-display text-5xl leading-none text-[#FF4A0A]">01</span>
                <h3 className="mt-3 font-display text-2xl uppercase tracking-[0.03em] text-[#F4F4F0]">
                  Spec-first
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F4F0]">
                  Every car is documented to the exact gearbox architecture, limited-slip
                  differential hardware, downforce figure, and factory tire compound.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="border-t border-white/[0.14] pt-6">
                <span className="font-display text-5xl leading-none text-[#FF4A0A]">02</span>
                <h3 className="mt-3 font-display text-2xl uppercase tracking-[0.03em] text-[#F4F4F0]">
                  Headlight identity
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F4F0]">
                  From four-point Matrix LEDs to laser projectors and DRL light blades, every
                  model’s lighting signature is treated as a first-class engineering spec.
                </p>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="border-t border-white/[0.14] pt-6">
                <span className="font-display text-5xl leading-none text-[#FF4A0A]">03</span>
                <h3 className="mt-3 font-display text-2xl uppercase tracking-[0.03em] text-[#F4F4F0]">
                  Every drivetrain
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F4F0]">
                  Petrol, hybrid, plug-in hybrid, and pure electric—from gated six-speed
                  manuals to 800V Blade packs and single-speed direct-drive megacars.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. "Record breakers" */}
      <RecordBreakers records={records} />

      {/* 7. "Power curve" */}
      <section className="border-b border-white/[0.08] bg-[#08090B] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              kicker="Output in hp"
              lead="Power"
              accentWord="curve"
              accentColor="orange"
            />
          </Reveal>

          <div className="mt-10">
            <PowerCurveAll cars={ALL_CARS} />
          </div>
        </div>
      </section>

      {/* 8. "Icons / Generations" preview */}
      {previewFamily && (
        <section className="bg-[#0D0E11] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeading
                kicker={`Lineage · ${previewFamily.familyLabel}`}
                lead="Icons /"
                accentWord="Generations"
                accentColor="green"
                action={
                  <Link
                    to="/icons"
                    className="inline-flex items-center gap-2 rounded-[2px] border border-white/[0.18] px-4 py-2.5 font-mono-num text-[11px] uppercase tracking-[0.18em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] hover:text-[#5CFF3A]"
                  >
                    <span>View all</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {previewCars.map((car, idx) => (
                  <GenerationCard
                    key={car.id}
                    car={car}
                    indexNumber={previewFamily.cars.length - idx}
                  />
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
