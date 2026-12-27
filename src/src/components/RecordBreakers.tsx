import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBrandMeta } from '../data/brands';
import { formatPriceCompact } from '../lib/format';
import type { RecordEntry, RecordMetricKey } from '../lib/stats';
import { formatThinNumber, kmhToMph } from '../lib/units';
import type { Car } from '../types/car';
import { CarImage } from './CarImage';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

interface RecordBreakersProps {
  records: RecordEntry[];
}

function formatRunnerValue(key: RecordMetricKey, car: Car): string {
  switch (key) {
    case 'price':
      return formatPriceCompact(car.price.launchUSD, car.price.isEstimate);
    case 'hp':
      return `${formatThinNumber(car.output.hp)} hp`;
    case 'torque':
      return `${formatThinNumber(car.output.torqueNm)} Nm`;
    case 'topSpeed':
      return `${formatThinNumber(car.performance.topSpeedKmh)} km/h`;
    case 'zeroTo100':
      return car.performance.zeroTo100KmhSec !== null
        ? `${car.performance.zeroTo100KmhSec.toFixed(1)} s`
        : '—';
  }
}

function WinnerMetric({ entry }: { entry: RecordEntry }) {
  const { winner, key } = entry;

  if (key === 'price') {
    const formatted = formatPriceCompact(winner.price.launchUSD, winner.price.isEstimate);
    const hasEstimate = formatted.startsWith('≈');
    const numericPart = formatted.replace(/^≈?\$/, '');
    return (
      <p className="mt-2 font-display text-4xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-5xl">
        {hasEstimate && <span>≈</span>}
        <span className="text-[#5CFF3A]">$</span>
        {numericPart}
      </p>
    );
  }

  if (key === 'hp') {
    return (
      <p className="mt-2 font-display text-4xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-5xl">
        {formatThinNumber(winner.output.hp)}
        <span className="ml-1.5 font-mono-num text-xs sm:text-sm font-normal text-[#5CFF3A]">
          hp
        </span>
      </p>
    );
  }

  if (key === 'torque') {
    return (
      <p className="mt-2 font-display text-4xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-5xl">
        {formatThinNumber(winner.output.torqueNm)}
        <span className="ml-1.5 font-mono-num text-xs sm:text-sm font-normal text-[#5CFF3A]">
          Nm
        </span>
      </p>
    );
  }

  if (key === 'topSpeed') {
    const kmh = winner.performance.topSpeedKmh;
    const mph = kmhToMph(kmh);
    return (
      <p className="mt-2 font-display text-4xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-5xl">
        {formatThinNumber(kmh)}
        <span className="ml-1.5 font-mono-num text-xs sm:text-sm font-normal text-[#5CFF3A]">
          km/h
        </span>
        {mph !== null && (
          <span className="ml-2.5 font-mono-num text-xs font-normal text-[#F4F4F0]">
            {formatThinNumber(mph)} mph
          </span>
        )}
      </p>
    );
  }

  return (
    <p className="mt-2 font-display text-4xl leading-none tracking-[0.02em] text-[#F4F4F0] sm:text-5xl">
      {winner.performance.zeroTo100KmhSec !== null
        ? winner.performance.zeroTo100KmhSec.toFixed(1)
        : '—'}
      <span className="ml-1.5 font-mono-num text-xs sm:text-sm font-normal text-[#5CFF3A]">
        s
      </span>
    </p>
  );
}

export function RecordBreakers({ records }: RecordBreakersProps) {
  if (records.length === 0) return null;

  return (
    <section className="border-b border-white/[0.08] bg-[#0D0E11] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            kicker="The extremes"
            lead="Record"
            accentWord="breakers"
            accentColor="orange"
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {records.map((entry, idx) => {
            const spanClass =
              idx === 0
                ? 'md:col-span-2 lg:col-span-3'
                : idx === 1
                ? 'lg:col-span-3'
                : 'lg:col-span-2';
            const brandMeta = getBrandMeta(entry.winner.brand);

            return (
              <Reveal key={entry.key} delay={idx * 45} className={spanClass}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10] transition-all duration-300 hover:border-[#5CFF3A]/70 hover:shadow-[0_0_28px_rgba(92,255,58,0.08)]">
                  <Link
                    to={`/lineup/${entry.winner.id}`}
                    className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5CFF3A]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#08090B]">
                      <CarImage
                        car={entry.winner}
                        variant="card"
                        className="h-full w-full"
                      />
                      <span className="absolute top-3 left-3 z-10 rounded-[2px] border border-[#5CFF3A]/45 bg-[#08090B]/90 px-2.5 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5CFF3A] backdrop-blur-sm">
                        {entry.label}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A]">
                            {brandMeta.shortName} · {entry.winner.launchYear}
                          </p>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[#F4F4F0] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5CFF3A]"
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="mt-1.5 font-display text-2xl sm:text-3xl uppercase leading-[0.94] tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A]">
                          {entry.winner.displayName}
                        </h3>
                      </div>

                      <div className="mt-4">
                        <WinnerMetric entry={entry} />
                      </div>
                    </div>
                  </Link>

                  {entry.runnersUp.length > 0 && (
                    <div className="border-t border-white/[0.08] bg-[#08090B]/70 px-5 py-3.5 space-y-1.5">
                      {entry.runnersUp.map((runner, rIdx) => (
                        <Link
                          key={runner.id}
                          to={`/lineup/${runner.id}`}
                          className="flex items-center justify-between gap-3 font-mono-num text-xs text-[#F4F4F0] transition-colors hover:text-[#5CFF3A]"
                        >
                          <span className="truncate">
                            <span className="text-[#5CFF3A]">{rIdx === 0 ? '2nd:' : '3rd:'}</span>{' '}
                            {runner.displayName}
                          </span>
                          <span className="shrink-0 font-medium">
                            {formatRunnerValue(entry.key, runner)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
