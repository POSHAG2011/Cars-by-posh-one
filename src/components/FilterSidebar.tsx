import { ChevronDown, RotateCcw } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useFilters } from '../context/FilterContext';
import { ALL_CARS } from '../data';
import { BRANDS } from '../data/brands';
import { SEGMENTS } from '../data/segments';
import { SERIES_ORDER } from '../data/seriesOrder';
import { getWindowFrameLabel, WINDOW_FRAME_OPTIONS } from '../data/windowFrames';
import {
  AVAILABILITY,
  COUNTRIES,
  CYLINDER_COUNTS,
  DRIVE_TYPES,
  ENGINE_LAYOUTS,
  type ExtraRangeKey,
  formatRangeValue,
  getAvailability,
  getCountry,
  getEngineLayout,
  getHeadlightTech,
  getInduction,
  getSegmentName,
  getSeriesKey,
  getVoltageClass,
  HEADLIGHT_TECH,
  INDUCTIONS,
  isRangeActive,
  PRICE_PRESETS,
  RANGE_BOUNDS,
  seriesKey,
  VOLTAGE_CLASSES,
} from '../lib/filterExtras';
import {
  countOptions,
  type DrivetrainFilter,
  getLiveBrandCounts,
  hasActiveFilters,
  matchesFilters,
  MAX_PRICE_USD,
  MAX_YEAR,
  MIN_PRICE_USD,
  MIN_YEAR,
  priceToSlider,
  sliderToPrice,
  type TransmissionBucket,
} from '../lib/filters';
import { formatUsd } from '../lib/units';
import type { BodyStyle, FuelType, SeatLayout } from '../types/car';
import { RangeSlider } from './RangeSlider';

const BODY_STYLES: BodyStyle[] = ['Sedan', 'SUV', 'Coupe', 'Hatchback', 'Convertible', 'Wagon', 'Hypercar'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Hybrid', 'Plug-in Hybrid', 'Electric'];

const DRIVETRAINS: { value: DrivetrainFilter; label: string }[] = [
  { value: '2WD', label: '2WD (RWD / FWD)' },
  { value: '4WD', label: '4WD / AWD' },
];

const TRANSMISSIONS: TransmissionBucket[] = [
  '6-speed manual',
  'DCT / PDK',
  'Torque-converter automatic',
  'Other',
];

const SEATS: SeatLayout[] = ['2', '2+2', '4', '5', '7'];

const opt = <T,>(value: T | null): T[] => (value === null ? [] : [value]);

/* ---------------------------------------------------------------- */
/* Small building blocks                                              */
/* ---------------------------------------------------------------- */

function FilterGroup({
  title,
  activeCount,
  defaultOpen = false,
  children,
}: {
  title: string;
  activeCount: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen || activeCount > 0);
  useEffect(() => {
    if (activeCount > 0) setOpen(true);
  }, [activeCount]);
  return (
    <div className="border-b border-white/[0.08]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between py-3.5 text-left"
      >
        <span className="flex items-center gap-2 font-mono-num text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F4F4F0] transition-colors group-hover:text-[#5CFF3A]">
          {title}
          {activeCount > 0 && (
            <span className="rounded-[2px] bg-[#5CFF3A] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#08090B]">
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[#F4F4F0] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <div className="space-y-5 pb-5">{children}</div>}
    </div>
  );
}

function SubTitle({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">{children}</p>
  );
}

function Chip({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
}) {
  const disabled = count === 0 && !selected;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono-num text-[11px] transition-colors ${
        selected
          ? 'cursor-pointer border-[#5CFF3A] bg-[#5CFF3A] font-semibold text-[#08090B]'
          : disabled
          ? 'cursor-not-allowed border-[#FF4A0A]/40 bg-[#0D0E11] text-[#F4F4F0] line-through decoration-[#FF4A0A]'
          : 'cursor-pointer border-white/[0.12] bg-[#0D0E11] text-[#F4F4F0] hover:border-white/30 hover:text-[#F4F4F0]'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`text-[10px] ${selected ? 'text-[#08090B]' : 'text-[#5CFF3A]'}`}>{count}</span>
      )}
    </button>
  );
}

function ChipList<T extends string | number>({
  options,
  labelOf,
  selected,
  counts,
  onToggle,
}: {
  options: readonly T[];
  labelOf?: (value: T) => string;
  selected: readonly (string | number)[];
  counts: Map<T, number>;
  onToggle: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((value) => (
        <Chip
          key={String(value)}
          label={labelOf ? labelOf(value) : String(value)}
          count={counts.get(value) ?? 0}
          selected={selected.includes(value)}
          onClick={() => onToggle(value)}
        />
      ))}
    </div>
  );
}

function RangeRow({
  title,
  hint,
  rangeKey,
  step,
}: {
  title: string;
  hint?: string;
  rangeKey: ExtraRangeKey;
  step: number;
}) {
  const { filters, setExtraRange } = useFilters();
  const [min, max] = RANGE_BOUNDS[rangeKey];
  const active = isRangeActive(filters.extra, rangeKey);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#5CFF3A]">{title}</p>
        {active && (
          <button
            type="button"
            onClick={() => setExtraRange(rangeKey, [min, max])}
            className="cursor-pointer font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#5CFF3A] hover:text-[#F4F4F0]"
          >
            Reset
          </button>
        )}
      </div>
      <RangeSlider
        label={title}
        min={min}
        max={max}
        step={step}
        value={filters.extra[rangeKey]}
        onChange={(next) => setExtraRange(rangeKey, next)}
        formatValue={(v) => formatRangeValue(rangeKey, v)}
      />
      {hint && <p className="mt-2 text-[11px] leading-snug text-[#F4F4F0]">{hint}</p>}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* All filters                                                        */
/* ---------------------------------------------------------------- */

export function FilterControls() {
  const {
    filters,
    toggleBrand,
    setGlobalBrand,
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
    setExtraFlag,
    clearAllFilters,
  } = useFilters();

  const ex = filters.extra;
  const liveBrandCounts = getLiveBrandCounts(ALL_CARS, filters);
  const active = hasActiveFilters(filters);

  const sliderLow = priceToSlider(filters.priceRange[0]);
  const sliderHigh = priceToSlider(filters.priceRange[1]);

  // Live counts: each option is counted with every OTHER filter applied.
  const counts = useMemo(
    () => ({
      fuel: countOptions<FuelType>(ALL_CARS, filters, 'fuelTypes', (c) => [c.powertrain.fuelType]),
      body: countOptions<BodyStyle>(ALL_CARS, filters, 'bodyStyles', (c) => [c.bodyStyle]),
      segment: countOptions<string>(ALL_CARS, filters, 'segments', (c) => opt(getSegmentName(c))),
      series: countOptions<string>(ALL_CARS, filters, 'series', (c) => opt(getSeriesKey(c))),
      seats: countOptions<SeatLayout>(ALL_CARS, filters, 'seats', (c) => [c.seats]),
      availability: countOptions<string>(ALL_CARS, filters, 'availability', (c) => [getAvailability(c)]),
      driveTypes: countOptions<string>(ALL_CARS, filters, 'driveTypes', (c) => [c.drivetrain.drive]),
      layouts: countOptions<string>(ALL_CARS, filters, 'engineLayouts', (c) => opt(getEngineLayout(c))),
      cylinders: countOptions<number>(ALL_CARS, filters, 'cylinders', (c) => opt(c.powertrain.cylinders)),
      inductions: countOptions<string>(ALL_CARS, filters, 'inductions', (c) => opt(getInduction(c))),
      voltage: countOptions<string>(ALL_CARS, filters, 'voltageClasses', (c) => opt(getVoltageClass(c))),
      headlights: countOptions<string>(ALL_CARS, filters, 'headlightTech', (c) => getHeadlightTech(c)),
      countries: countOptions<string>(ALL_CARS, filters, 'countries', (c) => [getCountry(c)]),
      windowFrames: countOptions<string>(ALL_CARS, filters, 'windowFrames', (c) => [getWindowFrameLabel(c.id)]),
      pricePresets: PRICE_PRESETS.map(
        (p) =>
          ALL_CARS.filter(
            (c) =>
              matchesFilters(c, filters, 'priceRange') &&
              c.price.launchUSD >= p.range[0] &&
              c.price.launchUSD <= p.range[1],
          ).length,
      ),
    }),
    [filters],
  );

  const on = (key: ExtraRangeKey): number => (isRangeActive(ex, key) ? 1 : 0);
  const priceActive = filters.priceRange[0] !== MIN_PRICE_USD || filters.priceRange[1] !== MAX_PRICE_USD ? 1 : 0;
  const yearActive = filters.yearRange[0] !== MIN_YEAR || filters.yearRange[1] !== MAX_YEAR ? 1 : 0;

  return (
    <div>
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
        <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F4F4F0]">
          Filters
        </span>
        {active && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex cursor-pointer items-center gap-1 font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#5CFF3A] hover:text-[#F4F4F0]"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* 1. Brand */}
      <FilterGroup title="Brand" activeCount={filters.brands.length} defaultOpen>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setGlobalBrand('all')}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[2px] px-2.5 py-1.5 text-xs transition-colors ${
              filters.brands.length === 0
                ? 'bg-[#5CFF3A]/12 font-semibold text-[#5CFF3A]'
                : 'text-[#F4F4F0] hover:bg-white/[0.04] hover:text-[#F4F4F0]'
            }`}
          >
            <span>All Brands</span>
            <span className="font-mono-num text-[11px]">
              {Object.values(liveBrandCounts).reduce((a, b) => a + b, 0)}
            </span>
          </button>

          {BRANDS.map((brand) => {
            const checked = filters.brands.includes(brand.id);
            const count = liveBrandCounts[brand.id] ?? 0;
            return (
              <label
                key={brand.id}
                className={`flex cursor-pointer items-center justify-between rounded-[2px] px-2.5 py-1.5 text-xs transition-colors ${
                  checked ? 'bg-[#5CFF3A]/12 font-medium text-[#F4F4F0]' : 'text-[#F4F4F0] hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(brand.id)}
                    className="h-3.5 w-3.5 rounded-[1px] accent-[#5CFF3A]"
                  />
                  <span>{brand.name}</span>
                </span>
                <span className="font-mono-num text-[11px] text-[#5CFF3A]">{count}</span>
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* 2. Price */}
      <FilterGroup title="Price (USD at launch)" activeCount={priceActive} defaultOpen>
        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset, i) => (
            <Chip
              key={preset.label}
              label={preset.label}
              count={counts.pricePresets[i]}
              selected={filters.priceRange[0] === preset.range[0] && filters.priceRange[1] === preset.range[1]}
              onClick={() => setPriceRange(preset.range)}
            />
          ))}
        </div>
        <RangeSlider
          label="Launch Price"
          min={0}
          max={1000}
          step={5}
          value={[sliderLow, sliderHigh]}
          onChange={([a, b]) => {
            const minUsd = a <= 0 ? MIN_PRICE_USD : sliderToPrice(a);
            const maxUsd = b >= 1000 ? MAX_PRICE_USD : sliderToPrice(b);
            setPriceRange([minUsd, maxUsd]);
          }}
          formatValue={(pos) => {
            if (pos <= 0) return formatUsd(MIN_PRICE_USD);
            if (pos >= 1000) return `${formatUsd(MAX_PRICE_USD)}+`;
            return formatUsd(sliderToPrice(pos));
          }}
        />
      </FilterGroup>

      {/* 3. Fuel type */}
      <FilterGroup title="Fuel Type" activeCount={filters.fuelTypes.length} defaultOpen>
        <ChipList
          options={FUEL_TYPES}
          selected={filters.fuelTypes}
          counts={counts.fuel}
          onToggle={toggleFuelType}
        />
      </FilterGroup>

      {/* 4. Body style */}
      <FilterGroup title="Body Style" activeCount={filters.bodyStyles.length} defaultOpen>
        <ChipList
          options={BODY_STYLES}
          selected={filters.bodyStyles}
          counts={counts.body}
          onToggle={toggleBodyStyle}
        />
      </FilterGroup>

      {/* 5. Car type */}
      <FilterGroup title="Car Type" activeCount={ex.segments.length} defaultOpen>
        <ChipList
          options={SEGMENTS}
          selected={ex.segments}
          counts={counts.segment}
          onToggle={(v) => toggleExtra('segments', v)}
        />
      </FilterGroup>

      {/* 6. Horsepower */}
      <FilterGroup title="Horsepower" activeCount={on('hpRange')} defaultOpen>
        <RangeRow title="Power output" rangeKey="hpRange" step={10} />
      </FilterGroup>

      {/* 7. Model line / class */}
      <FilterGroup title="Model Line / Class" activeCount={ex.series.length} defaultOpen>
        <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
          {BRANDS.filter((b) => filters.brands.length === 0 || filters.brands.includes(b.id)).map((brand) => (
            <div key={brand.id}>
              <SubTitle>{brand.name}</SubTitle>
              <ChipList
                options={SERIES_ORDER[brand.id].map((g) => seriesKey(brand.id, g.series))}
                labelOf={(key) => key.slice(key.indexOf(':') + 1)}
                selected={ex.series}
                counts={counts.series}
                onToggle={(v) => toggleExtra('series', v)}
              />
            </div>
          ))}
        </div>
      </FilterGroup>

      {/* 8. Seats and roof */}
      <FilterGroup
        title="Seats & Roof"
        activeCount={filters.seats.length + (filters.sunroof !== null ? 1 : 0)}
      >
        <div>
          <SubTitle>Seats</SubTitle>
          <ChipList options={SEATS} selected={filters.seats} counts={counts.seats} onToggle={toggleSeat} />
        </div>
        <div>
          <SubTitle>Sunroof</SubTitle>
          <div className="grid grid-cols-2 gap-2">
            {(['With', 'Without'] as const).map((val) => (
              <Chip
                key={val}
                label={val === 'With' ? 'With Sunroof' : 'Without'}
                selected={filters.sunroof === val}
                onClick={() => setSunroof(val)}
              />
            ))}
          </div>
        </div>
      </FilterGroup>

      {/* Door windows */}
      <FilterGroup title="Door Windows" activeCount={ex.windowFrames.length}>
        <ChipList
          options={WINDOW_FRAME_OPTIONS}
          selected={ex.windowFrames}
          counts={counts.windowFrames}
          onToggle={(v) => toggleExtra('windowFrames', v)}
        />
      </FilterGroup>

      {/* 9. Year and availability */}
      <FilterGroup title="Year & Availability" activeCount={yearActive + ex.availability.length}>
        <div>
          <SubTitle>Launch year</SubTitle>
          <RangeSlider
            label="Launch Year"
            min={MIN_YEAR}
            max={MAX_YEAR}
            step={1}
            value={filters.yearRange}
            onChange={setYearRange}
            formatValue={(v) => String(v)}
          />
        </div>
        <div>
          <SubTitle>Status</SubTitle>
          <ChipList
            options={AVAILABILITY}
            selected={ex.availability}
            counts={counts.availability}
            onToggle={(v) => toggleExtra('availability', v)}
          />
        </div>
      </FilterGroup>

      {/* 10. Performance */}
      <FilterGroup
        title="Performance"
        activeCount={on('torqueRange') + on('zeroTo100Range') + on('topSpeedRange') + on('weightRange') + on('powerToWeightRange')}
      >
        <RangeRow title="Torque" rangeKey="torqueRange" step={50} />
        <RangeRow title="0-100 km/h" rangeKey="zeroTo100Range" step={0.1} hint="Quicker cars are at the left end." />
        <RangeRow title="Top speed" rangeKey="topSpeedRange" step={5} />
        <RangeRow title="Curb weight" rangeKey="weightRange" step={50} />
        <RangeRow title="Power-to-weight" rangeKey="powerToWeightRange" step={10} />
      </FilterGroup>

      {/* 11. Drivetrain and gearbox */}
      <FilterGroup
        title="Drivetrain & Gearbox"
        activeCount={
          filters.drivetrains.length +
          ex.driveTypes.length +
          filters.transmissions.length +
          (filters.manualOnly ? 1 : 0) +
          (filters.lsd !== null ? 1 : 0)
        }
      >
        <div>
          <SubTitle>Drive layout</SubTitle>
          <ChipList
            options={DRIVE_TYPES}
            selected={ex.driveTypes}
            counts={counts.driveTypes as Map<(typeof DRIVE_TYPES)[number], number>}
            onToggle={(v) => toggleExtra('driveTypes', v)}
          />
        </div>
        <div>
          <SubTitle>Wheels driven</SubTitle>
          <div className="grid grid-cols-1 gap-1.5">
            {DRIVETRAINS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleDrivetrain(d.value)}
                aria-pressed={filters.drivetrains.includes(d.value)}
                className={`cursor-pointer rounded-[2px] border px-3 py-1.5 text-left font-mono-num text-[11px] transition-colors ${
                  filters.drivetrains.includes(d.value)
                    ? 'border-[#5CFF3A] bg-[#5CFF3A]/15 font-semibold text-[#5CFF3A]'
                    : 'border-white/[0.12] bg-[#0D0E11] text-[#F4F4F0] hover:border-white/30 hover:text-[#F4F4F0]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <SubTitle>Transmission</SubTitle>
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center justify-between rounded-[2px] border border-white/[0.12] bg-[#0D0E11] px-3 py-2 text-xs text-[#F4F4F0] hover:border-white/30">
              <span>Manual (any speeds)</span>
              <input
                type="checkbox"
                checked={filters.manualOnly}
                onChange={(e) => setManualOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#5CFF3A]"
              />
            </label>
            <div className="space-y-1 pt-1">
              {TRANSMISSIONS.map((tx) => (
                <label
                  key={tx}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[2px] px-2 py-1 text-xs text-[#F4F4F0] hover:bg-white/[0.04]"
                >
                  <input
                    type="checkbox"
                    checked={filters.transmissions.includes(tx)}
                    onChange={() => toggleTransmission(tx)}
                    className="h-3.5 w-3.5 accent-[#5CFF3A]"
                  />
                  <span>{tx}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div>
          <SubTitle>Limited-slip differential</SubTitle>
          <div className="grid grid-cols-2 gap-2">
            {(['Yes', 'No'] as const).map((val) => (
              <Chip
                key={val}
                label={val === 'Yes' ? 'Has LSD' : 'No LSD'}
                selected={filters.lsd === val}
                onClick={() => setLsd(val)}
              />
            ))}
          </div>
        </div>
      </FilterGroup>

      {/* 12. Range and battery */}
      <FilterGroup
        title="Range & Battery"
        activeCount={on('rangeKmRange') + on('batteryKWhRange') + ex.voltageClasses.length}
      >
        <RangeRow title="Driving range" rangeKey="rangeKmRange" step={10} />
        <RangeRow
          title="Battery capacity"
          rangeKey="batteryKWhRange"
          step={1}
          hint="Applies to electric and hybrid cars only."
        />
        <div>
          <SubTitle>Battery voltage</SubTitle>
          <ChipList
            options={VOLTAGE_CLASSES}
            selected={ex.voltageClasses}
            counts={counts.voltage as Map<(typeof VOLTAGE_CLASSES)[number], number>}
            onToggle={(v) => toggleExtra('voltageClasses', v)}
          />
        </div>
      </FilterGroup>

      {/* 13. Engine (advanced) */}
      <FilterGroup
        title="Engine"
        activeCount={ex.engineLayouts.length + ex.cylinders.length + ex.inductions.length + on('displacementRange')}
      >
        <div>
          <SubTitle>Engine layout</SubTitle>
          <ChipList
            options={ENGINE_LAYOUTS}
            selected={ex.engineLayouts}
            counts={counts.layouts as Map<(typeof ENGINE_LAYOUTS)[number], number>}
            onToggle={(v) => toggleExtra('engineLayouts', v)}
          />
        </div>
        <div>
          <SubTitle>Cylinders</SubTitle>
          <ChipList
            options={CYLINDER_COUNTS}
            selected={ex.cylinders}
            counts={counts.cylinders as Map<(typeof CYLINDER_COUNTS)[number], number>}
            onToggle={(v) => toggleExtra('cylinders', v)}
          />
        </div>
        <div>
          <SubTitle>Induction</SubTitle>
          <ChipList
            options={INDUCTIONS}
            selected={ex.inductions}
            counts={counts.inductions as Map<(typeof INDUCTIONS)[number], number>}
            onToggle={(v) => toggleExtra('inductions', v)}
          />
        </div>
        <RangeRow title="Engine size" rangeKey="displacementRange" step={0.1} hint="Electric cars have no engine and drop out when this is used." />
      </FilterGroup>

      {/* 14. Aero and lighting (advanced) */}
      <FilterGroup
        title="Aero & Headlights"
        activeCount={ex.headlightTech.length + (ex.activeAeroOnly ? 1 : 0) + on('cdRange')}
      >
        <div>
          <SubTitle>Headlight technology</SubTitle>
          <ChipList
            options={HEADLIGHT_TECH}
            selected={ex.headlightTech}
            counts={counts.headlights as Map<(typeof HEADLIGHT_TECH)[number], number>}
            onToggle={(v) => toggleExtra('headlightTech', v)}
          />
        </div>
        <label className="flex cursor-pointer items-center justify-between rounded-[2px] border border-white/[0.12] bg-[#0D0E11] px-3 py-2 text-xs text-[#F4F4F0] hover:border-white/30">
          <span>Active aerodynamics only</span>
          <input
            type="checkbox"
            checked={ex.activeAeroOnly}
            onChange={(e) => setExtraFlag('activeAeroOnly', e.target.checked)}
            className="h-3.5 w-3.5 accent-[#5CFF3A]"
          />
        </label>
        <RangeRow title="Drag coefficient (Cd)" rangeKey="cdRange" step={0.01} hint="Lower is more slippery." />
      </FilterGroup>

      {/* 15. Origin (advanced) */}
      <FilterGroup title="Country of Origin" activeCount={ex.countries.length}>
        <ChipList
          options={COUNTRIES}
          selected={ex.countries}
          counts={counts.countries as Map<(typeof COUNTRIES)[number], number>}
          onToggle={(v) => toggleExtra('countries', v)}
        />
      </FilterGroup>
    </div>
  );
}

export function FilterSidebar() {
  return (
    <aside aria-label="Lineup filters" className="hidden w-72 shrink-0 lg:block">
      <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[2px] border border-white/[0.08] bg-[#0C0D10] p-5">
        <FilterControls />
      </div>
    </aside>
  );
}
