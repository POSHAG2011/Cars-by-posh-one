import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPriceCompact } from '../lib/format';
import { EM_DASH, formatThinNumber, known } from '../lib/units';
import type { Car } from '../types/car';
import { CarImage } from './CarImage';

interface GenerationCardProps {
  car: Car;
  indexNumber: number;
}

export function GenerationCard({ car, indexNumber }: GenerationCardProps) {
  const padded = String(indexNumber).padStart(2, '0');
  const code = car.generationCode ?? car.generation;

  return (
    <Link
      to={`/lineup/${car.id}`}
      className="group flex flex-col overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10] transition-all duration-300 hover:border-[#5CFF3A]/70 hover:shadow-[0_0_28px_rgba(92,255,58,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CFF3A]"
    >
      {/* Top 16:10 image with stroked index numeral overlay (07, 06...) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0E11]">
        <CarImage
          car={car}
          variant="card"
          className="h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-12 bg-gradient-to-t from-[#0C0D10] to-transparent"
          aria-hidden="true"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-3.5 z-10 font-display text-6xl sm:text-7xl leading-none tracking-[0.02em] text-stroke-num"
        >
          {padded}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#5CFF3A]">
            {car.productionYears}
          </p>

          <div className="mt-2 flex items-start justify-between gap-3">
            <h3 className="font-display text-3xl sm:text-[34px] uppercase leading-[0.94] tracking-[0.02em] text-[#F4F4F0] group-hover:text-white">
              {car.model}{' '}
              <span className="font-mono-num text-xs font-medium tracking-[0.08em] text-[#F4F4F0]">
                ({code})
              </span>
            </h3>
            <ArrowUpRight
              className="mt-1 h-4 w-4 shrink-0 text-[#F4F4F0] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5CFF3A]"
              aria-hidden="true"
            />
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#F4F4F0] line-clamp-2">
            {car.tagline}
          </p>
        </div>

        {/* 3-column stat row: hp | rpm | new */}
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4">
          <div>
            <span className="block font-mono-num text-sm sm:text-base font-medium text-[#F4F4F0]">
              {formatThinNumber(known(car.output.hp))}
            </span>
            <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
              hp
            </span>
          </div>
          <div>
            <span className="block font-mono-num text-sm sm:text-base font-medium text-[#F4F4F0]">
              {car.output.redlineRpm ? formatThinNumber(car.output.redlineRpm) : EM_DASH}
            </span>
            <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
              rpm
            </span>
          </div>
          <div>
            <span className="block font-mono-num text-sm sm:text-base font-medium text-[#F4F4F0]">
              {formatPriceCompact(car.price.launchUSD, car.price.isEstimate)}
            </span>
            <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
              new
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
