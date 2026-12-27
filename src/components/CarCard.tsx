import { ArrowUpRight, Camera, Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { getBrandMeta } from '../data/brands';
import { formatPriceCompact } from '../lib/format';
import { getCarGalleryImages, getCarPrimaryImageSources } from '../lib/images';
import { formatThinNumber, known } from '../lib/units';
import type { Car, FuelType } from '../types/car';
import { CarImage } from './CarImage';

interface CarCardProps {
  car: Car;
}

function getShortFuelLabel(fuel: FuelType): string {
  return fuel === 'Plug-in Hybrid' ? 'PHEV' : fuel;
}

export function CarCard({ car }: CarCardProps) {
  const { isSelected, toggleCar, maxReached } = useCompare();
  const selected = isSelected(car.id);
  const brandMeta = getBrandMeta(car.brand);
  const disabledAdd = !selected && maxReached;
  const galleryImages = getCarGalleryImages(car);
  const primarySources = getCarPrimaryImageSources(car);
  const hoverSources = galleryImages.length > 1 ? galleryImages.slice(1) : null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0C0D10] transition-all duration-300 hover:border-[#5CFF3A]/70 hover:shadow-[0_0_28px_rgba(92,255,58,0.08)]">
      {/* Compare toggle button positioned outside the Link to maintain valid interactive DOM */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleCar(car.id);
        }}
        disabled={disabledAdd}
        aria-pressed={selected}
        aria-label={
          selected
            ? `Remove ${car.displayName} from compare`
            : disabledAdd
            ? 'Compare tray full (max 3 cars)'
            : `Add ${car.displayName} to compare`
        }
        title={
          disabledAdd
            ? 'Maximum 3 cars in compare'
            : selected
            ? 'Remove from compare'
            : 'Add to compare'
        }
        className={`absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CFF3A] cursor-pointer ${
          selected
            ? 'border-[#5CFF3A] bg-[#5CFF3A] text-[#08090B] font-semibold'
            : disabledAdd
            ? 'border-[#FF4A0A]/40 bg-[#08090B] text-[#F4F4F0] line-through decoration-[#FF4A0A] cursor-not-allowed'
            : 'border-white/20 bg-[#08090B]/85 text-[#F4F4F0] backdrop-blur-sm hover:border-[#5CFF3A] hover:text-[#5CFF3A]'
        }`}
      >
        {selected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
        <span>Compare</span>
      </button>

      <Link
        to={`/lineup/${car.id}`}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5CFF3A]"
      >
        {/* Top: 16:10 image with bottom-edge melt into card surface */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0E11]">
          <CarImage
            car={car}
            variant="card"
            srcs={primarySources}
            viewNumber={1}
            className="h-full w-full"
          />

          {hoverSources && (
            <CarImage
              car={car}
              variant="card"
              srcs={hoverSources}
              viewNumber={2}
              hidePlaceholderOnError
              className="card-hover-swap absolute inset-0 h-full w-full transition-opacity duration-500 ease-out"
            />
          )}

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-14 bg-gradient-to-t from-[#0C0D10] to-transparent"
            aria-hidden="true"
          />

          {/* Top-left: Sub-brand badge + compact fuel pill */}
          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 pr-24">
            <span className="rounded-[2px] border border-[#5CFF3A]/35 bg-[#08090B]/88 px-2 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5CFF3A] backdrop-blur-sm">
              {car.subBrand}
            </span>
            <span className="rounded-[2px] border border-white/15 bg-[#08090B]/85 px-2 py-0.5 font-mono-num text-[10px] font-medium uppercase tracking-[0.14em] text-[#F4F4F0] backdrop-blur-sm">
              {getShortFuelLabel(car.powertrain.fuelType)}
            </span>
          </div>

          {/* Bottom-left: camera count badge (hidden when only 1 image) */}
          {galleryImages.length > 1 && (
            <span
              className="absolute bottom-2.5 left-3 z-10 inline-flex items-center gap-1 rounded-[2px] border border-white/15 bg-[#08090B]/85 px-1.5 py-0.5 font-mono-num text-[10px] font-medium text-[#F4F4F0] backdrop-blur-sm"
              aria-label={`${galleryImages.length} photos`}
            >
              <Camera className="h-3 w-3 text-[#5CFF3A]" aria-hidden="true" />
              <span>{galleryImages.length}</span>
            </span>
          )}

          {/* Bottom-right launch year */}
          <span className="absolute bottom-2.5 right-3 z-10 font-mono-num text-[11px] tracking-[0.14em] text-[#F4F4F0]">
            {car.launchYear}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#F4F4F0] line-clamp-1">
              <span className="text-[#5CFF3A]">{brandMeta.shortName}</span>
              <span className="mx-1.5 text-[#5CFF3A]">·</span>
              <span>{car.tagline}</span>
            </p>

            <div className="mt-2 flex items-start justify-between gap-3">
              <h3 className="font-display text-3xl sm:text-[36px] uppercase leading-[0.92] tracking-[0.02em] text-[#F4F4F0] transition-colors group-hover:text-white">
                {car.displayName}
              </h3>
              <ArrowUpRight
                className="mt-1 h-4 w-4 shrink-0 text-[#F4F4F0] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5CFF3A]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Bottom 3-col hairline stat row */}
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
                {car.seats}
              </span>
              <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
                seats
              </span>
            </div>
            <div>
              <span className="block font-mono-num text-sm sm:text-base font-medium text-[#F4F4F0]">
                {formatPriceCompact(car.price.launchUSD, car.price.isEstimate)}
              </span>
              <span className="block font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
                launch
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
