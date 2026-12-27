import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRANDS, getBrandMeta } from '../data/brands';
import { useInView } from '../hooks/useInView';
import { formatThinNumber, known } from '../lib/units';
import type { BrandId, Car } from '../types/car';

interface PowerCurveAllProps {
  cars: Car[];
}

type SortMode = 'power' | 'year';

export function PowerCurveAll({ cars }: PowerCurveAllProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.05 });
  const [activeBrand, setActiveBrand] = useState<BrandId | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('power');

  const filteredCars = useMemo(() => {
    const base = activeBrand === 'all' ? cars : cars.filter((c) => c.brand === activeBrand);
    return [...base].sort((a, b) => {
      if (sortMode === 'power') {
        if (b.output.hp !== a.output.hp) return b.output.hp - a.output.hp;
        if (a.launchYear !== b.launchYear) return a.launchYear - b.launchYear;
        return a.displayName.localeCompare(b.displayName);
      }
      if (a.launchYear !== b.launchYear) return a.launchYear - b.launchYear;
      return a.displayName.localeCompare(b.displayName);
    });
  }, [cars, activeBrand, sortMode]);

  const maxHp = useMemo(
    () => Math.max(...filteredCars.map((c) => c.output.hp), 1),
    [filteredCars]
  );

  const activeLabel =
    activeBrand === 'all' ? 'All brands' : getBrandMeta(activeBrand).shortName;
  const shouldScroll = filteredCars.length > 14;

  return (
    <div ref={ref}>
      {/* Brand tabs & sort control */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter power curve by brand"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeBrand === 'all'}
            onClick={() => setActiveBrand('all')}
            className={`rounded-[2px] border px-3 py-1.5 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer ${
              activeBrand === 'all'
                ? 'border-[#5CFF3A] bg-[#5CFF3A] text-[#08090B] font-semibold'
                : 'border-white/[0.12] bg-[#0C0D10] text-[#F4F4F0] hover:border-[#5CFF3A] hover:text-[#5CFF3A]'
            }`}
          >
            All brands
          </button>

          {BRANDS.map((brand) => {
            const active = activeBrand === brand.id;
            return (
              <button
                key={brand.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveBrand(brand.id)}
                className={`rounded-[2px] border px-3 py-1.5 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#5CFF3A] bg-[#5CFF3A] text-[#08090B] font-semibold'
                    : 'border-white/[0.12] bg-[#0C0D10] text-[#F4F4F0] hover:border-[#5CFF3A] hover:text-[#5CFF3A]'
                }`}
              >
                {brand.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
            Sort:
          </span>
          <div className="inline-flex rounded-[2px] border border-white/[0.12] bg-[#0C0D10] p-0.5">
            <button
              type="button"
              onClick={() => setSortMode('power')}
              aria-pressed={sortMode === 'power'}
              className={`rounded-[1px] px-3 py-1 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                sortMode === 'power'
                  ? 'bg-[#5CFF3A] text-[#08090B] font-semibold'
                  : 'text-[#F4F4F0] hover:text-[#5CFF3A]'
              }`}
            >
              Power
            </button>
            <button
              type="button"
              onClick={() => setSortMode('year')}
              aria-pressed={sortMode === 'year'}
              className={`rounded-[1px] px-3 py-1 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                sortMode === 'year'
                  ? 'bg-[#5CFF3A] text-[#08090B] font-semibold'
                  : 'text-[#F4F4F0] hover:text-[#5CFF3A]'
              }`}
            >
              Year
            </button>
          </div>
        </div>
      </div>

      {/* Power bars card */}
      <div className="rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <span className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            {activeLabel} · Output in hp
          </span>
          <span className="font-mono-num text-xs text-[#F4F4F0]">
            Showing {filteredCars.length} {filteredCars.length === 1 ? 'car' : 'cars'}
          </span>
        </div>

        <div
          className={`space-y-3.5 ${
            shouldScroll ? 'max-h-[640px] overflow-y-auto pr-2' : ''
          }`}
        >
          {filteredCars.map((car, index) => {
            const pct = !known(car.output.hp) ? 0 : Math.max(6, Math.round((car.output.hp / maxHp) * 100));
            const isPeak = car.output.hp === maxHp;

            return (
              <Link
                key={car.id}
                to={`/lineup/${car.id}`}
                className="group grid grid-cols-[minmax(120px,190px)_1fr_auto] items-center gap-4 sm:gap-6 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5CFF3A]"
              >
                <div className="min-w-0">
                  {activeBrand === 'all' && (
                    <span className="block font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#F4F4F0] truncate">
                      {getBrandMeta(car.brand).shortName}
                    </span>
                  )}
                  <p className="font-mono-num text-xs sm:text-sm font-medium text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A] truncate">
                    {car.model}
                  </p>
                  <p className="font-mono-num text-[10px] text-[#5CFF3A]">{car.launchYear}</p>
                </div>

                <div className="relative h-2 w-full overflow-hidden bg-[#16181D]">
                  <div
                    style={{
                      width: inView ? `${pct}%` : '0%',
                      background: 'var(--bar)',
                      transitionDelay: `${Math.min(index * 15, 240)}ms`,
                    }}
                    className="h-full transition-[width] duration-[1000ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  />
                </div>

                <span
                  className={`w-20 text-right font-mono-num text-xs sm:text-sm tabular-nums ${
                    isPeak ? 'font-semibold text-[#5CFF3A]' : 'text-[#F4F4F0]'
                  }`}
                >
                  {formatThinNumber(known(car.output.hp))}{' '}
                  <span className="text-[11px] text-[#5CFF3A]">hp</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
