import { Check, Copy, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CompareTable } from '../components/CompareTable';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useCompare } from '../context/CompareContext';
import { ALL_CARS } from '../data';
import { getBrandMeta } from '../data/brands';
import { matchesSearch } from '../lib/filters';
import { formatThinNumber, known } from '../lib/units';

export function Compare() {
  const { selectedCars, addCar, removeCar, clearCompare, isSelected, maxReached } = useCompare();

  const [pickerQuery, setPickerQuery] = useState('');
  const [highlightBest, setHighlightBest] = useState(true);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const pickerResults = useMemo(() => {
    const base = ALL_CARS.filter((c) => !isSelected(c.id));
    if (!pickerQuery.trim()) return base.slice(0, 12);
    return base.filter((c) => matchesSearch(c, pickerQuery)).slice(0, 16);
  }, [pickerQuery, isSelected]);

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-8">
        <SectionHeading
          as="h1"
          kicker="Side-by-Side Specification Matrix · Up to 3 Cars"
          lead="Spec"
          accentWord="Compare"
          accentColor="green"
          action={
            selectedCars.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/[0.14] bg-[#0D0E11] px-3.5 py-2 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] cursor-pointer"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#5CFF3A]" />
                      <span>Link copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Share URL</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/[0.14] bg-[#0D0E11] px-3.5 py-2 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] transition-colors hover:border-[#FF4A0A] hover:text-[#FF4A0A] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear all</span>
                </button>
              </div>
            ) : undefined
          }
        />
      </div>

      {/* Add a car picker */}
      <section className="mt-8 rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#F4F4F0]">
              Add a car ({selectedCars.length}/3 selected)
            </h2>
            <p className="mt-1 text-xs text-[#F4F4F0]">
              Pick 2–3 cars across any brand to compare engines, batteries, LSDs, aero, and headlights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono-num text-xs text-[#F4F4F0]">
              <input
                type="checkbox"
                checked={highlightBest}
                onChange={(e) => setHighlightBest(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#5CFF3A]"
              />
              <span>Highlight best values</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 font-mono-num text-xs text-[#F4F4F0]">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(e) => setDifferencesOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#5CFF3A]"
              />
              <span>Show differences only</span>
            </label>
          </div>
        </div>

        {!maxReached && (
          <div className="mt-5">
            <div className="relative">
              <label htmlFor="compare-picker-search" className="sr-only">
                Search cars to add to compare
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F4F0]" />
              <input
                id="compare-picker-search"
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search any brand or model to add (e.g. Jesko, 992 GT3 RS, Yangwang U9, M3)..."
                className="h-10 w-full rounded-[2px] border border-white/[0.14] bg-[#0D0E11] pr-4 pl-10 font-mono-num text-xs text-[#F4F4F0] placeholder:text-[#F4F4F0] transition-colors focus:border-[#5CFF3A] focus:outline-none"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {pickerResults.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => addCar(car.id)}
                  className="group flex items-center justify-between gap-2 rounded-[2px] border border-white/[0.08] bg-[#0D0E11] px-3.5 py-2.5 text-left transition-colors hover:border-[#5CFF3A] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A]">
                      {getBrandMeta(car.brand).shortName} · {car.launchYear}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#F4F4F0] group-hover:text-[#5CFF3A] transition-colors">
                      {car.model}
                    </p>
                    <p className="font-mono-num text-[11px] text-[#F4F4F0]">
                      {formatThinNumber(known(car.output.hp))} hp
                    </p>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-[#5CFF3A]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Table or guidance */}
      <div className="mt-8">
        {selectedCars.length === 0 ? (
          <div className="rounded-[2px] border border-white/[0.08] bg-[#0C0D10] px-6 py-16 text-center">
            <p className="font-mono-num text-[11px] uppercase tracking-[0.24em] text-[#5CFF3A]">
              Comparison Ready
            </p>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-[0.02em] text-[#F4F4F0] sm:text-4xl">
              Select 2–3 cars above to compare
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#F4F4F0]">
              Use the searchable picker above or click “+ Compare” on any car card in the{' '}
              <Link to="/lineup" className="text-[#5CFF3A] underline underline-offset-4">
                Lineup
              </Link>
              .
            </p>
          </div>
        ) : (
          <CompareTable
            cars={selectedCars}
            onRemoveCar={removeCar}
            highlightBest={highlightBest}
            differencesOnly={differencesOnly}
          />
        )}
      </div>
    </div>
  );
}
