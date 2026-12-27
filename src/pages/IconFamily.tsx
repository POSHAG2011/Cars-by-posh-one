import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CarImage } from '../components/CarImage';
import { EmptyState } from '../components/EmptyState';
import { GenerationCard } from '../components/GenerationCard';
import { PowerCurve } from '../components/PowerCurve';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ICON_FAMILIES } from '../data';
import { getBrandMeta } from '../data/brands';
import { formatThinNumber, kmhToMph, known } from '../lib/units';

export function IconFamily() {
  const { familyId } = useParams<{ familyId: string }>();
  const family = ICON_FAMILIES.find((f) => f.familyId === familyId);

  if (!family) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <EmptyState
          title="Lineage not found"
          description="This generation family does not exist in the collection."
          resetLabel="All Icons / Generations"
          onReset={() => {
            window.location.hash = '#/icons';
          }}
        />
      </div>
    );
  }

  const brandMeta = getBrandMeta(family.brand);
  const newestFirst = [...family.cars].sort((a, b) => b.launchYear - a.launchYear);
  const latestCar = newestFirst[0];
  const firstCar = family.cars[0];
  const peakHp = Math.max(...family.cars.map((c) => c.output.hp));
  const peakSpeed = Math.max(...family.cars.map((c) => c.performance.topSpeedKmh ?? 0));

  const labelWords = family.familyLabel.trim().split(/\s+/);
  const labelLead = labelWords.length > 1 ? labelWords.slice(0, -1).join(' ') : '';
  const labelAccent = labelWords[labelWords.length - 1];

  return (
    <div>
      {/* Family Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#08090B]">
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 font-mono-num text-[11px] text-[#F4F4F0]"
          >
            <Link to="/icons" className="hover:text-[#5CFF3A] transition-colors">
              Icons / Generations
            </Link>
            <span>/</span>
            <span>{brandMeta.shortName}</span>
            <span>/</span>
            <span className="text-[#F4F4F0]">{family.familyLabel}</span>
          </nav>

          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10]">
            <CarImage car={latestCar} variant="hero" className="h-full w-full" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-36 sm:h-44 bg-gradient-to-t from-[#08090B] via-[#08090B]/85 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 z-[3] p-6 sm:p-8 lg:p-10">
              <p className="font-mono-num text-[11px] uppercase tracking-[0.24em] text-[#5CFF3A]">
                {brandMeta.name} · {firstCar.launchYear} — {latestCar.launchYear}
              </p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                <h1 className="font-display text-4xl uppercase leading-[0.88] tracking-[0.02em] text-[#F4F4F0] sm:text-6xl lg:text-7xl">
                  {labelLead && <>{labelLead} </>}
                  <span className="text-[#5CFF3A]">{labelAccent}</span>
                </h1>
                <Link
                  to="/icons"
                  className="btn-secondary inline-flex items-center gap-2 rounded-[2px] px-4 py-2.5 text-[11px]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All families</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat strip */}
      <section className="border-b border-white/[0.08] bg-[#0D0E11]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/[0.08] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {family.cars.length}
            </p>
            <p className="mt-2 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Generations
            </p>
          </div>
          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {firstCar.launchYear}–{latestCar.launchYear}
            </p>
            <p className="mt-2 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Span
            </p>
          </div>
          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {formatThinNumber(known(peakHp))}
              <span className="ml-1.5 font-mono-num text-xs font-normal text-[#F4F4F0]">hp</span>
            </p>
            <p className="mt-2 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Peak Output
            </p>
          </div>
          <div className="px-5 py-7 sm:px-6 lg:px-8">
            <p className="font-display text-4xl leading-none text-[#F4F4F0] sm:text-5xl">
              {formatThinNumber(known(peakSpeed))}
              <span className="ml-1.5 font-mono-num text-xs font-normal text-[#F4F4F0]">km/h</span>
            </p>
            <p className="mt-2 font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
              Top Speed · {formatThinNumber(kmhToMph(known(peakSpeed)))} mph
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Power curve */}
        <section>
          <Reveal>
            <SectionHeading
              kicker="Horsepower Progression"
              lead="Power"
              accentWord="Curve"
              accentColor="orange"
            />
          </Reveal>
          <div className="mt-8">
            <PowerCurve families={[family]} selectedFamilyId={family.familyId} />
          </div>
        </section>

        {/* Numbered generation cards (newest first) */}
        <section className="mt-20 border-t border-white/[0.08] pt-14">
          <Reveal>
            <SectionHeading
              kicker="Newest First"
              lead={family.familyLabel}
              accentWord="Generations"
              accentColor="green"
            />
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {newestFirst.map((car, idx) => (
              <GenerationCard
                key={car.id}
                car={car}
                indexNumber={newestFirst.length - idx}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
