import { SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CarGrid } from '../components/CarGrid';
import { EmptyState } from '../components/EmptyState';
import { FilterDrawer } from '../components/FilterDrawer';
import { FilterSidebar } from '../components/FilterSidebar';
import { SearchBar } from '../components/SearchBar';
import { SortSelect } from '../components/SortSelect';
import { useFilters } from '../context/FilterContext';
import { ALL_CARS } from '../data';
import { getBrandMeta } from '../data/brands';
import {
  filterAndSortCars,
  hasActiveFilters,
  MAX_PRICE_USD,
  MAX_YEAR,
  MIN_PRICE_USD,
  MIN_YEAR,
} from '../lib/filters';
import { formatUsd } from '../lib/units';
import {
  type ExtraArrayKey,
  type ExtraRangeKey,
  formatExtraRange,
  isRangeActive,
  RANGE_BOUNDS,
  RANGE_LABELS,
} from '../lib/filterExtras';
import type { BrandId } from '../types/car';

interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

export function Lineup() {
  const {
    filters,
    toggleBrand,
    toggleBodyStyle,
    toggleFuelType,
    toggleDrivetrain,
    toggleTransmission,
    setManualOnly,
    setLsd,
    setSunroof,
    toggleSeat,
    setYearRange,
    setPriceRange,
    toggleExtra,
    setExtraRange,
    setExtraFlag,
    setSearch,
    setSort,
    toggleSortDir,
    clearAllFilters,
  } = useFilters();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredCars = useMemo(() => filterAndSortCars(ALL_CARS, filters), [filters]);
  const active = hasActiveFilters(filters);

  const chips: FilterChip[] = [];
  for (const b of filters.brands) {
    chips.push({
      key: `brand-${b}`,
      label: `Brand: ${getBrandMeta(b).shortName}`,
      onRemove: () => toggleBrand(b),
    });
  }
  for (const bs of filters.bodyStyles) {
    chips.push({ key: `body-${bs}`, label: `Body: ${bs}`, onRemove: () => toggleBodyStyle(bs) });
  }
  for (const ft of filters.fuelTypes) {
    chips.push({ key: `fuel-${ft}`, label: `Fuel: ${ft}`, onRemove: () => toggleFuelType(ft) });
  }
  for (const dt of filters.drivetrains) {
    chips.push({ key: `drive-${dt}`, label: `Drive: ${dt}`, onRemove: () => toggleDrivetrain(dt) });
  }
  if (filters.manualOnly) {
    chips.push({ key: 'manual', label: 'Manual (any)', onRemove: () => setManualOnly(false) });
  }
  for (const tx of filters.transmissions) {
    chips.push({
      key: `tx-${tx}`,
      label: `Gearbox: ${tx}`,
      onRemove: () => toggleTransmission(tx),
    });
  }
  if (filters.lsd !== null) {
    chips.push({
      key: 'lsd',
      label: filters.lsd === 'Yes' ? 'Has LSD' : 'No LSD',
      onRemove: () => setLsd(filters.lsd),
    });
  }
  if (filters.sunroof !== null) {
    chips.push({
      key: 'sunroof',
      label: filters.sunroof === 'With' ? 'With Sunroof' : 'Without Sunroof',
      onRemove: () => setSunroof(filters.sunroof),
    });
  }
  for (const s of filters.seats) {
    chips.push({ key: `seat-${s}`, label: `Seats: ${s}`, onRemove: () => toggleSeat(s) });
  }
  if (filters.yearRange[0] !== MIN_YEAR || filters.yearRange[1] !== MAX_YEAR) {
    chips.push({
      key: 'year',
      label: `Year: ${filters.yearRange[0]}–${filters.yearRange[1]}`,
      onRemove: () => setYearRange([MIN_YEAR, MAX_YEAR]),
    });
  }
  if (filters.priceRange[0] !== MIN_PRICE_USD || filters.priceRange[1] !== MAX_PRICE_USD) {
    chips.push({
      key: 'price',
      label: `Price: ${formatUsd(filters.priceRange[0])}–${formatUsd(filters.priceRange[1])}`,
      onRemove: () => setPriceRange([MIN_PRICE_USD, MAX_PRICE_USD]),
    });
  }
  const ex = filters.extra;
  const listChips: [ExtraArrayKey, string, (string | number)[]][] = [
    ['segments', 'Type', ex.segments],
    ['availability', 'Status', ex.availability],
    ['driveTypes', 'Drive layout', ex.driveTypes],
    ['engineLayouts', 'Engine', ex.engineLayouts],
    ['cylinders', 'Cylinders', ex.cylinders],
    ['inductions', 'Induction', ex.inductions],
    ['voltageClasses', 'Battery', ex.voltageClasses],
    ['headlightTech', 'Headlights', ex.headlightTech],
    ['countries', 'Country', ex.countries],
    ['windowFrames', 'Door windows', ex.windowFrames],
  ];
  for (const seriesValue of ex.series) {
    const [brandId, ...rest] = seriesValue.split(':');
    chips.push({
      key: `series-${seriesValue}`,
      label: `Model line: ${getBrandMeta(brandId as BrandId).shortName} ${rest.join(':')}`,
      onRemove: () => toggleExtra('series', seriesValue),
    });
  }
  for (const [key, label, values] of listChips) {
    for (const value of values) {
      chips.push({ key: `${key}-${value}`, label: `${label}: ${value}`, onRemove: () => toggleExtra(key, value) });
    }
  }
  for (const key of Object.keys(RANGE_BOUNDS) as ExtraRangeKey[]) {
    if (isRangeActive(ex, key)) {
      chips.push({
        key: `range-${key}`,
        label: `${RANGE_LABELS[key]}: ${formatExtraRange(key, ex[key])}`,
        onRemove: () => setExtraRange(key, RANGE_BOUNDS[key]),
      });
    }
  }
  if (ex.activeAeroOnly) {
    chips.push({ key: 'active-aero', label: 'Active aero only', onRemove: () => setExtraFlag('activeAeroOnly', false) });
  }
  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => setSearch(''),
    });
  }

  const headerKicker =
    filters.brands.length === 1
      ? getBrandMeta(filters.brands[0]).kicker
      : 'ALL BRANDS · 2001 — PRESENT';

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-white/[0.08] pb-8">
        <p className="font-mono-num text-[11px] uppercase tracking-[0.26em] text-[#5CFF3A]">
          {headerKicker}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-display text-5xl uppercase leading-[0.88] tracking-[0.02em] text-[#F4F4F0] sm:text-6xl lg:text-7xl">
            The <span className="text-[#5CFF3A]">Lineup</span>
          </h1>
          <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#F4F4F0]" aria-live="polite">
            <strong className="text-[#F4F4F0]">{filteredCars.length}</strong> of{' '}
            {ALL_CARS.length} models
          </p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-8 flex gap-8">
        <FilterSidebar />

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/[0.16] bg-[#0D0E11] px-3.5 font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F4F4F0] transition-colors hover:border-[#5CFF3A] lg:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#5CFF3A]" />
              <span>Filters</span>
            </button>

            <SearchBar value={filters.search} onChange={setSearch} />

            <SortSelect
              sortField={filters.sortField}
              sortDir={filters.sortDir}
              onChangeField={(field) => setSort(field)}
              onToggleDir={toggleSortDir}
            />
          </div>

          {/* Active filter chips */}
          {active && chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#5CFF3A]/45 bg-[#5CFF3A]/10 px-2.5 py-1 font-mono-num text-[11px] text-[#F4F4F0] transition-colors hover:bg-[#5CFF3A]/20 cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3 text-[#5CFF3A]" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-1 font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#F4F4F0] underline underline-offset-4 hover:text-[#5CFF3A] cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Grid or Empty state */}
          <div className="mt-7">
            {filteredCars.length > 0 ? (
              <CarGrid cars={filteredCars} sidebarVisible />
            ) : (
              <EmptyState
                title="No models match those filters"
                description="Try relaxing the year or price range, switching drivetrain, or clearing your search query."
                onReset={clearAllFilters}
              />
            )}
          </div>
        </div>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        resultCount={filteredCars.length}
      />
    </div>
  );
}
