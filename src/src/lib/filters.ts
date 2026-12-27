import { BRANDS } from '../data/brands';
import { POSITION_IN_SERIES_BY_ID, SERIES_INDEX_BY_ID } from '../data/seriesOrder';
import type { BodyStyle, BrandId, Car, FuelType, GearboxArchitecture, SeatLayout } from '../types/car';
import { DEFAULT_EXTRA_FILTERS, type ExtraFilterState, type ExtraKey, hasActiveExtraFilters, matchesExtraFilters } from './filterExtras';
import { getDriveLayout } from './format';

export type DrivetrainFilter = '2WD' | '4WD';
export type TransmissionBucket = '6-speed manual' | 'DCT / PDK' | 'Torque-converter automatic' | 'Other';
export type LsdFilter = 'Yes' | 'No';
export type SunroofFilter = 'With' | 'Without';
export type SortField = 'series' | 'launchYear' | 'hp' | 'torqueNm' | 'launchUSD' | 'rangeKm';
export type SortDirection = 'asc' | 'desc';

export interface FilterState {
  brands: BrandId[];
  bodyStyles: BodyStyle[];
  fuelTypes: FuelType[];
  drivetrains: DrivetrainFilter[];
  transmissions: TransmissionBucket[];
  manualOnly: boolean;
  lsd: LsdFilter | null;
  sunroof: SunroofFilter | null;
  seats: SeatLayout[];
  yearRange: [number, number];
  priceRange: [number, number];
  search: string;
  extra: ExtraFilterState;
  sortField: SortField;
  sortDir: SortDirection;
}

export const MIN_YEAR = 2001;
export const MAX_YEAR = 2026;
export const MIN_PRICE_USD = 10_000;
export const MAX_PRICE_USD = 30_000_000;

export const DEFAULT_FILTERS: FilterState = {
  brands: [],
  bodyStyles: [],
  fuelTypes: [],
  drivetrains: [],
  transmissions: [],
  manualOnly: false,
  lsd: null,
  sunroof: null,
  seats: [],
  yearRange: [MIN_YEAR, MAX_YEAR],
  priceRange: [MIN_PRICE_USD, MAX_PRICE_USD],
  search: '',
  extra: DEFAULT_EXTRA_FILTERS,
  sortField: 'series',
  sortDir: 'asc',
};

export function getTransmissionBucket(car: Car): TransmissionBucket {
  const arch: GearboxArchitecture = car.transmission.architecture;
  if (arch === 'Manual' && car.transmission.gears === 6) {
    return '6-speed manual';
  }
  if (arch === 'DCT' || arch === 'PDK') {
    return 'DCT / PDK';
  }
  if (arch === 'Torque-Converter Automatic') {
    return 'Torque-converter automatic';
  }
  return 'Other';
}

export function matchesSearch(car: Car, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  const haystack = [
    car.brand,
    car.subBrand,
    car.model,
    car.displayName,
    car.generation,
    car.trim,
    car.tagline,
    car.bodyStyle,
    car.powertrain.fuelType,
    car.powertrain.engineType ?? '',
    car.powertrain.aspiration ?? '',
    car.powertrain.electric?.motors ?? '',
    car.powertrain.electric?.battery.chemistry ?? '',
    car.powertrain.electric?.battery.architecture ?? '',
    car.transmission.label,
    car.lsd.type ?? '',
    car.headlights.signature,
    car.headlights.housingGeometry,
    car.headlights.drlSignature,
    car.headlights.designNote,
    ...car.headlights.technology,
    ...car.headlights.highlights,
  ]
    .join(' ')
    .toLowerCase();

  return query.split(/\s+/).every((token) => haystack.includes(token));
}

export type FilterGroupKey =
  | 'brands'
  | 'bodyStyles'
  | 'fuelTypes'
  | 'drivetrains'
  | 'transmissions'
  | 'manualOnly'
  | 'lsd'
  | 'sunroof'
  | 'seats'
  | 'yearRange'
  | 'priceRange'
  | 'search';

export function matchesFilters(car: Car, filters: FilterState, skipGroup?: FilterGroupKey | ExtraKey): boolean {
  if (skipGroup !== 'brands' && filters.brands.length > 0 && !filters.brands.includes(car.brand)) {
    return false;
  }
  if (skipGroup !== 'bodyStyles' && filters.bodyStyles.length > 0 && !filters.bodyStyles.includes(car.bodyStyle)) {
    return false;
  }
  if (skipGroup !== 'fuelTypes' && filters.fuelTypes.length > 0 && !filters.fuelTypes.includes(car.powertrain.fuelType)) {
    return false;
  }
  if (skipGroup !== 'drivetrains' && filters.drivetrains.length > 0) {
    const layout = getDriveLayout(car.drivetrain.drive);
    if (!layout || !filters.drivetrains.includes(layout)) return false;
  }
  if (skipGroup !== 'transmissions' && filters.transmissions.length > 0) {
    const bucket = getTransmissionBucket(car);
    if (!filters.transmissions.includes(bucket)) return false;
  }
  if (skipGroup !== 'manualOnly' && filters.manualOnly) {
    const isManual = car.transmission.mode === 'Manual' || car.transmission.manualOffered === true;
    if (!isManual) return false;
  }
  if (skipGroup !== 'lsd' && filters.lsd !== null) {
    if (car.lsd.unpublished) return false;
    if (filters.lsd === 'Yes' && !car.lsd.hasLSD) return false;
    if (filters.lsd === 'No' && car.lsd.hasLSD) return false;
  }
  if (skipGroup !== 'sunroof' && filters.sunroof !== null) {
    const hasSunroof = car.sunroof.status !== 'Without Sunroof';
    if (filters.sunroof === 'With' && !hasSunroof) return false;
    if (filters.sunroof === 'Without' && hasSunroof) return false;
  }
  if (skipGroup !== 'seats' && filters.seats.length > 0 && !filters.seats.includes(car.seats)) {
    return false;
  }
  if (skipGroup !== 'yearRange') {
    if (car.launchYear < filters.yearRange[0] || car.launchYear > filters.yearRange[1]) {
      return false;
    }
  }
  // An untouched price slider hides nothing, so a car without a published price stays visible.
  const priceTouched = filters.priceRange[0] !== MIN_PRICE_USD || filters.priceRange[1] !== MAX_PRICE_USD;
  if (skipGroup !== 'priceRange' && priceTouched) {
    if (car.price.launchUSD < filters.priceRange[0] || car.price.launchUSD > filters.priceRange[1]) {
      return false;
    }
  }
  if (skipGroup !== 'search' && !matchesSearch(car, filters.search)) {
    return false;
  }
  if (!matchesExtraFilters(car, filters.extra, skipGroup)) {
    return false;
  }
  return true;
}

export function sortCars(cars: Car[], field: SortField, dir: SortDirection): Car[] {
  const mult = dir === 'asc' ? 1 : -1;
  if (field === 'series') {
    const brandIndex = new Map(BRANDS.map((b, i) => [b.id, i]));
    return [...cars].sort((a, b) => {
      const ba = brandIndex.get(a.brand) ?? 99;
      const bb = brandIndex.get(b.brand) ?? 99;
      if (ba !== bb) return (ba - bb) * mult;
      const sa = SERIES_INDEX_BY_ID[a.id] ?? 999;
      const sb = SERIES_INDEX_BY_ID[b.id] ?? 999;
      if (sa !== sb) return (sa - sb) * mult;
      const pa = POSITION_IN_SERIES_BY_ID[a.id] ?? 999;
      const pb = POSITION_IN_SERIES_BY_ID[b.id] ?? 999;
      if (pa !== pb) return (pa - pb) * mult;
      return a.displayName.localeCompare(b.displayName);
    });
  }
  return [...cars].sort((a, b) => {
    let va = 0;
    let vb = 0;
    switch (field) {
      case 'launchYear':
        va = a.launchYear;
        vb = b.launchYear;
        break;
      case 'hp':
        va = a.output.hp;
        vb = b.output.hp;
        break;
      case 'torqueNm':
        va = a.output.torqueNm;
        vb = b.output.torqueNm;
        break;
      case 'launchUSD':
        va = a.price.launchUSD;
        vb = b.price.launchUSD;
        break;
      case 'rangeKm':
        va = a.rangeEfficiency.rangeKm;
        vb = b.rangeEfficiency.rangeKm;
        break;
    }
    // 0 = not published: always last, in both directions.
    if (va !== vb && (va === 0 || vb === 0)) return va === 0 ? 1 : -1;
    if (va !== vb) return (va - vb) * mult;
    return a.displayName.localeCompare(b.displayName);
  });
}

export function filterAndSortCars(cars: Car[], filters: FilterState): Car[] {
  const filtered = cars.filter((car) => matchesFilters(car, filters));
  return sortCars(filtered, filters.sortField, filters.sortDir);
}

export function getLiveBrandCounts(cars: Car[], filters: FilterState): Record<BrandId, number> {
  const counts = Object.fromEntries(BRANDS.map((b) => [b.id, 0])) as Record<BrandId, number>;
  for (const car of cars) {
    if (matchesFilters(car, filters, 'brands')) {
      counts[car.brand] = (counts[car.brand] ?? 0) + 1;
    }
  }
  return counts;
}

/** Counts how many cars each option would show, with every filter applied except the group being counted. */
export function countOptions<T extends string | number>(
  cars: Car[],
  filters: FilterState,
  skipGroup: FilterGroupKey | ExtraKey,
  valuesOf: (car: Car) => T[],
): Map<T, number> {
  const counts = new Map<T, number>();
  for (const car of cars) {
    if (!matchesFilters(car, filters, skipGroup)) continue;
    for (const value of valuesOf(car)) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return counts;
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.brands.length > 0 ||
    filters.bodyStyles.length > 0 ||
    filters.fuelTypes.length > 0 ||
    filters.drivetrains.length > 0 ||
    filters.transmissions.length > 0 ||
    filters.manualOnly ||
    filters.lsd !== null ||
    filters.sunroof !== null ||
    filters.seats.length > 0 ||
    filters.yearRange[0] !== MIN_YEAR ||
    filters.yearRange[1] !== MAX_YEAR ||
    filters.priceRange[0] !== MIN_PRICE_USD ||
    filters.priceRange[1] !== MAX_PRICE_USD ||
    filters.search.trim().length > 0 ||
    hasActiveExtraFilters(filters.extra)
  );
}

// Logarithmic scale helpers for price slider (0..1000 slider space <-> USD)
const LOG_MIN = Math.log(MIN_PRICE_USD);
const LOG_MAX = Math.log(MAX_PRICE_USD);

export function priceToSlider(price: number): number {
  const clamped = Math.min(MAX_PRICE_USD, Math.max(MIN_PRICE_USD, price));
  return Math.round(((Math.log(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000);
}

export function sliderToPrice(pos: number): number {
  const t = Math.min(1000, Math.max(0, pos)) / 1000;
  const raw = Math.exp(LOG_MIN + t * (LOG_MAX - LOG_MIN));
  if (raw < 50_000) return Math.round(raw / 1_000) * 1_000;
  if (raw < 250_000) return Math.round(raw / 5_000) * 5_000;
  if (raw < 1_000_000) return Math.round(raw / 10_000) * 10_000;
  return Math.round(raw / 50_000) * 50_000;
}
