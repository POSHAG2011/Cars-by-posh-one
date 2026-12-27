import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ALL_CARS } from '../data';
import { getBrandMeta } from '../data/brands';
import { getCarsInSameSeries, getSeriesGroupForCarId } from '../data/seriesOrder';
import type { Car } from '../types/car';

interface ModelSwitcherProps {
  carId: string;
}

function stripBrandPrefix(car: Car): string {
  const brandMeta = getBrandMeta(car.brand);
  const prefixes = [brandMeta.name, brandMeta.shortName].sort((a, b) => b.length - a.length);
  for (const prefix of prefixes) {
    if (car.displayName.startsWith(`${prefix} `)) {
      return car.displayName.slice(prefix.length + 1).trim();
    }
  }
  return car.displayName;
}

export function ModelSwitcher({ carId }: ModelSwitcherProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);

  const seriesName = getSeriesGroupForCarId(carId);
  const lineCars = useMemo(() => {
    const ids = getCarsInSameSeries(carId);
    const byId = new Map(ALL_CARS.map((c) => [c.id, c]));
    return ids
      .map((id) => byId.get(id))
      .filter((c): c is Car => Boolean(c));
  }, [carId]);

  useEffect(() => {
    const container = scrollerRef.current;
    const activeEl = activeLinkRef.current;
    if (!container || !activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const targetLeft =
      activeRect.left -
      containerRect.left +
      container.scrollLeft -
      container.clientWidth / 2 +
      activeRect.width / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [carId]);

  if (lineCars.length < 2) return null;

  return (
    <nav
      aria-label="Model line switcher"
      className="border-y border-white/[0.08] bg-[#0D0E11]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5 sm:px-6 lg:px-8">
        <div className="shrink-0">
          <p className="font-mono-num text-[10px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            Model line
          </p>
          {seriesName && (
            <p className="mt-0.5 font-mono-num text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F4F0]">
              {seriesName}
            </p>
          )}
        </div>

        <div
          ref={scrollerRef}
          className="flex min-w-0 flex-1 snap-x items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {lineCars.map((item) => {
            const isCurrent = item.id === carId;
            return (
              <Link
                key={item.id}
                ref={isCurrent ? activeLinkRef : undefined}
                to={`/lineup/${item.slug}`}
                state={{ keepScroll: true }}
                aria-current={isCurrent ? 'page' : undefined}
                className={`shrink-0 snap-center whitespace-nowrap rounded-[2px] px-3 py-1.5 font-mono-num text-[11px] transition-colors ${
                  isCurrent
                    ? 'border border-[#5CFF3A] bg-[#5CFF3A] font-semibold text-[#08090B]'
                    : 'border border-white/[0.16] bg-[#08090B]/70 text-[#F4F4F0] hover:border-[#5CFF3A]'
                }`}
              >
                <span>{stripBrandPrefix(item)}</span>
                <span className="ml-1.5 opacity-85">· {item.launchYear}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
