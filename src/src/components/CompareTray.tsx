import { ArrowRight, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { CarImage } from './CarImage';

export function CompareTray() {
  const { selectedCars, removeCar, clearCompare } = useCompare();
  const location = useLocation();

  if (selectedCars.length === 0 || location.pathname === '/compare') {
    return null;
  }

  const compareHref = `/compare?cars=${selectedCars.map((c) => c.id).join(',')}`;

  return (
    <aside
      aria-label="Compare selection tray"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-white/[0.14] bg-[#0D0E11]/95 backdrop-blur-xl shadow-2xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          <span className="hidden sm:inline font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#5CFF3A] shrink-0">
            Compare ({selectedCars.length}/3)
          </span>

          {selectedCars.map((car) => (
            <div
              key={car.id}
              className="flex items-center gap-2 rounded-[2px] border border-white/[0.14] bg-[#08090B] p-1 pr-2 shrink-0"
            >
              <div className="hidden sm:block h-7 w-11 overflow-hidden rounded-[1px] shrink-0">
                <CarImage car={car} variant="thumb" className="h-full w-full" />
              </div>
              <span className="max-w-[96px] sm:max-w-[160px] truncate text-xs font-medium text-[#F4F4F0]">
                {car.model}
              </span>
              <button
                type="button"
                onClick={() => removeCar(car.id)}
                aria-label={`Remove ${car.displayName} from compare`}
                className="rounded-[1px] p-0.5 text-[#F4F4F0] hover:bg-white/10 hover:text-[#5CFF3A] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="hidden sm:inline-flex px-2 py-1.5 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] hover:text-[#5CFF3A] cursor-pointer"
          >
            Clear
          </button>
          <Link
            to={compareHref}
            className="btn-primary inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-2.5 text-[11px] sm:px-4 whitespace-nowrap"
          >
            <span className="sm:hidden">Compare ({selectedCars.length})</span>
            <span className="hidden sm:inline">Compare now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
