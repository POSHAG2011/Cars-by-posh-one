import { Link } from 'react-router-dom';
import { useInView } from '../hooks/useInView';
import { formatThinNumber, known } from '../lib/units';
import type { IconFamily } from '../types/car';

interface PowerCurveProps {
  families: IconFamily[];
  selectedFamilyId: string;
  onSelectFamily?: (familyId: string) => void;
  showSelector?: boolean;
}

export function PowerCurve({
  families,
  selectedFamilyId,
  onSelectFamily,
  showSelector = false,
}: PowerCurveProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 });
  const family = families.find((f) => f.familyId === selectedFamilyId) ?? families[0];
  if (!family) return null;

  const maxHp = Math.max(...family.cars.map((c) => c.output.hp), 1);

  return (
    <div ref={ref}>
      {showSelector && families.length > 1 && onSelectFamily && (
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Select model lineage"
        >
          {families.map((fam) => {
            const active = fam.familyId === family.familyId;
            return (
              <button
                key={fam.familyId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectFamily(fam.familyId)}
                className={`rounded-[2px] border px-3.5 py-2 font-mono-num text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#5CFF3A] bg-[#5CFF3A] text-[#08090B] font-semibold'
                    : 'border-white/[0.12] bg-[#0D0E11] text-[#F4F4F0] hover:border-white/30 hover:text-[#5CFF3A]'
                }`}
              >
                {fam.familyLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Horizontal animated gradient bars matching reference screenshot 3 */}
      <div className="rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-5 sm:p-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <span className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            {family.familyLabel} · Output in hp
          </span>
          <Link
            to={`/icons/${family.familyId}`}
            className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#5CFF3A] hover:text-[#F4F4F0] transition-colors whitespace-nowrap"
          >
            View lineage →
          </Link>
        </div>

        <div className="space-y-4">
          {family.cars.map((car, index) => {
            const pct = !known(car.output.hp) ? 0 : Math.max(14, Math.round((car.output.hp / maxHp) * 100));
            const isPeak = car.output.hp === maxHp;
            const code = car.generationCode ?? car.generation;

            return (
              <Link
                key={car.id}
                to={`/lineup/${car.id}`}
                className="group grid grid-cols-[minmax(96px,136px)_1fr_auto] items-center gap-4 sm:gap-6 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5CFF3A]"
              >
                <div className="min-w-0">
                  <p className="font-mono-num text-xs sm:text-sm font-medium text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A] truncate">
                    {code}
                  </p>
                  <p className="font-mono-num text-[10px] text-[#5CFF3A]">{car.launchYear}</p>
                </div>

                <div className="relative h-2 w-full overflow-hidden bg-[#16181D]">
                  <div
                    style={{
                      width: inView ? `${pct}%` : '0%',
                      background: 'var(--bar)',
                      transitionDelay: `${index * 80}ms`,
                    }}
                    className="h-full transition-[width] duration-[1200ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  />
                </div>

                <span
                  className={`w-16 text-right font-mono-num text-sm tabular-nums ${
                    isPeak ? 'font-semibold text-[#5CFF3A]' : 'text-[#F4F4F0]'
                  }`}
                >
                  {formatThinNumber(known(car.output.hp))}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
