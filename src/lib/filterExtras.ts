import { SEGMENT_BY_ID } from '../data/segments';
import { SERIES_BY_ID } from '../data/seriesOrder';
import { getWindowFrameLabel } from '../data/windowFrames';
import type { BrandId, Car, DriveType } from '../types/car';
import { known } from './units';

/* ------------------------------------------------------------------ */
/* Slider bounds (a slider left at its full range means "no filter")   */
/* ------------------------------------------------------------------ */
export const HP_BOUNDS: [number, number] = [50, 3000];
export const TORQUE_BOUNDS: [number, number] = [100, 3600];
export const ZERO_TO_100_BOUNDS: [number, number] = [1.5, 15];
export const TOP_SPEED_BOUNDS: [number, number] = [120, 540];
export const WEIGHT_BOUNDS: [number, number] = [900, 3700];
export const POWER_TO_WEIGHT_BOUNDS: [number, number] = [40, 1250];
export const RANGE_KM_BOUNDS: [number, number] = [250, 1300];
export const BATTERY_KWH_BOUNDS: [number, number] = [0, 120];
export const DISPLACEMENT_L_BOUNDS: [number, number] = [0, 8.5];
export const CD_BOUNDS: [number, number] = [0.19, 0.55];

/* ------------------------------------------------------------------ */
/* Option lists (shown even when a option currently has 0 cars)        */
/* ------------------------------------------------------------------ */
export const ENGINE_LAYOUTS = [
  'Inline-3', 'Inline-4', 'Inline-5', 'Inline-6', 'Flat-6', 'V4', 'V6', 'V8', 'V10', 'V12', 'V16', 'W16', 'Electric (no engine)',
] as const;
export const CYLINDER_COUNTS = [3, 4, 5, 6, 8, 10, 12, 16] as const;
export const INDUCTIONS = [
  'Naturally aspirated', 'Turbocharged', 'Twin-turbo', 'Quad-turbo', 'Supercharged', 'Twin-supercharged', 'Electric motor only',
] as const;
export const AVAILABILITY = ['In production', 'Discontinued'] as const;
export const DRIVE_TYPES: DriveType[] = ['RWD', 'FWD', 'AWD', '4WD'];
export const VOLTAGE_CLASSES = ['800V and above', 'Below 800V'] as const;
export const HEADLIGHT_TECH = ['Laser', 'Matrix / Digital LED', 'LED', 'Xenon / Bi-xenon', 'Halogen'] as const;
export const COUNTRIES = ['Germany', 'Italy', 'United Kingdom', 'Sweden', 'France', 'China'] as const;
export const PRICE_PRESETS: { label: string; range: [number, number] }[] = [
  { label: 'Under $100k', range: [10_000, 100_000] },
  { label: '$100k – $250k', range: [100_000, 250_000] },
  { label: '$250k – $1M', range: [250_000, 1_000_000] },
  { label: '$1M +', range: [1_000_000, 30_000_000] },
  { label: '$1M–$5M', range: [1_000_000, 5_000_000] },
  { label: 'Over $5M', range: [5_000_000, 30_000_000] },
];

const BRAND_COUNTRY: Record<BrandId, (typeof COUNTRIES)[number]> = {
  porsche: 'Germany',
  mercedes: 'Germany',
  bmw: 'Germany',
  audi: 'Germany',
  ferrari: 'Italy',
  lamborghini: 'Italy',
  mclaren: 'United Kingdom',
  'aston-martin': 'United Kingdom',
  'rolls-royce': 'United Kingdom',
  'land-rover': 'United Kingdom',
  koenigsegg: 'Sweden',
  bugatti: 'France',
  byd: 'China',
  apollo: 'Germany',
};

/* ------------------------------------------------------------------ */
/* Derived attributes (computed from existing car data, nothing stored) */
/* ------------------------------------------------------------------ */
export function getEngineLayout(car: Car): string | null {
  const t = car.powertrain.engineType ?? '';
  if (car.powertrain.fuelType === 'Electric' || (!t && !car.powertrain.cylinders)) return 'Electric (no engine)';
  const flat = /(?:flat|boxer)[- ]?(\d{1,2})\b/i.exec(t);
  if (flat) return `Flat-${flat[1]}`;
  const w = /\bW[- ]?(\d{1,2})\b/.exec(t);
  if (w) return `W${w[1]}`;
  const v = /\bV[- ]?(\d{1,2})\b/.exec(t);
  if (v) return `V${v[1]}`;
  const inline = /(?:inline|straight)[- ]?(\d)\b/i.exec(t);
  if (inline) return `Inline-${inline[1]}`;
  const n = car.powertrain.cylinders;
  if (n && n <= 5) return `Inline-${n}`;
  return null;
}

export function getInduction(car: Car): string | null {
  const text = `${car.powertrain.engineType ?? ''} ${car.powertrain.aspiration ?? ''}`.toLowerCase();
  if (car.powertrain.fuelType === 'Electric' && !text.trim()) return 'Electric motor only';
  if (text.includes('twin-supercharg') || text.includes('twin supercharg')) return 'Twin-supercharged';
  if (text.includes('supercharg')) return 'Supercharged';
  if (/quad[- ]?turbo/.test(text)) return 'Quad-turbo';
  if (/twin[- ]?turbo|bi-?turbo|twin-mono-scroll|hot-vee/.test(text)) return 'Twin-turbo';
  if (text.includes('turbo')) return 'Turbocharged';
  if (text.includes('naturally aspirated')) return 'Naturally aspirated';
  return null;
}

export function getHeadlightTech(car: Car): string[] {
  const tech = car.headlights.technology.map((t) => t.toLowerCase());
  const all = `${tech.join(' ')} ${car.headlights.signature.toLowerCase()}`;
  const out: string[] = [];
  if (all.includes('laser')) out.push('Laser');
  if (/matrix|digital light|multibeam|pixel/.test(all)) out.push('Matrix / Digital LED');
  if (tech.some((t) => /\bled\b/.test(t) && !/drl|daytime|ring|strip|wing|accent|tail/.test(t))) out.push('LED');
  if (all.includes('xenon')) out.push('Xenon / Bi-xenon');
  if (all.includes('halogen')) out.push('Halogen');
  return out;
}

export function getAvailability(car: Car): (typeof AVAILABILITY)[number] {
  return /present|today|current/i.test(car.productionYears) ? 'In production' : 'Discontinued';
}

export function getVoltageClass(car: Car): (typeof VOLTAGE_CLASSES)[number] | null {
  const b = car.powertrain.electric?.battery;
  if (!b) return null;
  if (!known(b.nominalVoltageV) && !/800/.test(b.architecture)) return null;
  return /800/.test(b.architecture) || b.nominalVoltageV >= 700 ? '800V and above' : 'Below 800V';
}

export function getCountry(car: Car): string {
  return BRAND_COUNTRY[car.brand];
}
/** Series filter value, unique across brands: "<brandId>:<series name>". */
export function seriesKey(brand: BrandId, series: string): string {
  return `${brand}:${series}`;
}
export function getSeriesKey(car: Car): string | null {
  const name = SERIES_BY_ID[car.id];
  return name ? seriesKey(car.brand, name) : null;
}
export function getSegmentName(car: Car): string | null {
  return SEGMENT_BY_ID[car.id] ?? null;
}
export function getDisplacementLitres(car: Car): number | null {
  return car.powertrain.displacementCc ? car.powertrain.displacementCc / 1000 : null;
}
export function getBatteryKWh(car: Car): number | null {
  return car.powertrain.electric?.battery.usableKWh ?? null;
}
export function getPowerToWeight(car: Car): number | null {
  const kg = car.performance.curbWeightKg;
  const hp = known(car.output.hp);
  return kg && hp ? Math.round((hp / kg) * 1000) : null;
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
export type ExtraRangeKey =
  | 'hpRange' | 'torqueRange' | 'zeroTo100Range' | 'topSpeedRange' | 'weightRange'
  | 'powerToWeightRange' | 'rangeKmRange' | 'batteryKWhRange' | 'displacementRange' | 'cdRange';

export type ExtraArrayKey =
  | 'series' | 'segments' | 'availability' | 'driveTypes' | 'engineLayouts' | 'cylinders'
  | 'inductions' | 'voltageClasses' | 'headlightTech' | 'countries' | 'windowFrames';

export type ExtraFlagKey = 'activeAeroOnly';
export type ExtraKey = ExtraRangeKey | ExtraArrayKey | ExtraFlagKey;

export interface ExtraFilterState {
  hpRange: [number, number];
  torqueRange: [number, number];
  zeroTo100Range: [number, number];
  topSpeedRange: [number, number];
  weightRange: [number, number];
  powerToWeightRange: [number, number];
  rangeKmRange: [number, number];
  batteryKWhRange: [number, number];
  displacementRange: [number, number];
  cdRange: [number, number];
  series: string[];
  segments: string[];
  availability: string[];
  driveTypes: string[];
  engineLayouts: string[];
  cylinders: number[];
  inductions: string[];
  voltageClasses: string[];
  headlightTech: string[];
  countries: string[];
  windowFrames: string[];
  activeAeroOnly: boolean;
}

export const RANGE_BOUNDS: Record<ExtraRangeKey, [number, number]> = {
  hpRange: HP_BOUNDS,
  torqueRange: TORQUE_BOUNDS,
  zeroTo100Range: ZERO_TO_100_BOUNDS,
  topSpeedRange: TOP_SPEED_BOUNDS,
  weightRange: WEIGHT_BOUNDS,
  powerToWeightRange: POWER_TO_WEIGHT_BOUNDS,
  rangeKmRange: RANGE_KM_BOUNDS,
  batteryKWhRange: BATTERY_KWH_BOUNDS,
  displacementRange: DISPLACEMENT_L_BOUNDS,
  cdRange: CD_BOUNDS,
};

export const DEFAULT_EXTRA_FILTERS: ExtraFilterState = {
  hpRange: [...HP_BOUNDS],
  torqueRange: [...TORQUE_BOUNDS],
  zeroTo100Range: [...ZERO_TO_100_BOUNDS],
  topSpeedRange: [...TOP_SPEED_BOUNDS],
  weightRange: [...WEIGHT_BOUNDS],
  powerToWeightRange: [...POWER_TO_WEIGHT_BOUNDS],
  rangeKmRange: [...RANGE_KM_BOUNDS],
  batteryKWhRange: [...BATTERY_KWH_BOUNDS],
  displacementRange: [...DISPLACEMENT_L_BOUNDS],
  cdRange: [...CD_BOUNDS],
  series: [],
  segments: [],
  availability: [],
  driveTypes: [],
  engineLayouts: [],
  cylinders: [],
  inductions: [],
  voltageClasses: [],
  headlightTech: [],
  countries: [],
  windowFrames: [],
  activeAeroOnly: false,
};

export function isRangeActive(state: ExtraFilterState, key: ExtraRangeKey): boolean {
  const [lo, hi] = state[key];
  const [min, max] = RANGE_BOUNDS[key];
  return lo !== min || hi !== max;
}

export function hasActiveExtraFilters(state: ExtraFilterState): boolean {
  const ranges = (Object.keys(RANGE_BOUNDS) as ExtraRangeKey[]).some((k) => isRangeActive(state, k));
  return (
    ranges ||
    state.activeAeroOnly ||
    state.series.length > 0 ||
    state.segments.length > 0 ||
    state.availability.length > 0 ||
    state.driveTypes.length > 0 ||
    state.engineLayouts.length > 0 ||
    state.cylinders.length > 0 ||
    state.inductions.length > 0 ||
    state.voltageClasses.length > 0 ||
    state.headlightTech.length > 0 ||
    state.countries.length > 0 ||
    state.windowFrames.length > 0
  );
}

/* ------------------------------------------------------------------ */
/* Matching                                                            */
/* ------------------------------------------------------------------ */
function inRange(value: number | null, state: ExtraFilterState, key: ExtraRangeKey): boolean {
  if (!isRangeActive(state, key)) return true; // untouched slider: do not exclude cars with unknown values
  if (value === null) return false;
  const [lo, hi] = state[key];
  const [min, max] = RANGE_BOUNDS[key];
  if (lo > min && value < lo) return false; // slider at its minimum end = no lower limit
  if (hi < max && value > hi) return false; // slider at its maximum end = no upper limit
  return true;
}

export function matchesExtraFilters(car: Car, s: ExtraFilterState, skip?: string): boolean {
  if (skip !== 'hpRange' && !inRange(known(car.output.hp), s, 'hpRange')) return false;
  if (skip !== 'torqueRange' && !inRange(known(car.output.torqueNm), s, 'torqueRange')) return false;
  if (skip !== 'zeroTo100Range' && !inRange(car.performance.zeroTo100KmhSec, s, 'zeroTo100Range')) return false;
  if (skip !== 'topSpeedRange' && !inRange(car.performance.topSpeedKmh, s, 'topSpeedRange')) return false;
  if (skip !== 'weightRange' && !inRange(car.performance.curbWeightKg, s, 'weightRange')) return false;
  if (skip !== 'powerToWeightRange' && !inRange(getPowerToWeight(car), s, 'powerToWeightRange')) return false;
  if (skip !== 'rangeKmRange' && !inRange(known(car.rangeEfficiency.rangeKm), s, 'rangeKmRange')) return false;
  if (skip !== 'batteryKWhRange' && !inRange(getBatteryKWh(car), s, 'batteryKWhRange')) return false;
  if (skip !== 'displacementRange' && !inRange(getDisplacementLitres(car), s, 'displacementRange')) return false;
  if (skip !== 'cdRange' && !inRange(car.aero.cd, s, 'cdRange')) return false;

  if (skip !== 'series' && s.series.length > 0 && !s.series.includes(getSeriesKey(car) ?? '')) return false;
  if (skip !== 'segments' && s.segments.length > 0 && !s.segments.includes(getSegmentName(car) ?? '')) return false;
  if (skip !== 'availability' && s.availability.length > 0 && !s.availability.includes(getAvailability(car))) return false;
  if (skip !== 'driveTypes' && s.driveTypes.length > 0 && !s.driveTypes.includes(car.drivetrain.drive)) return false;
  if (skip !== 'engineLayouts' && s.engineLayouts.length > 0 && !s.engineLayouts.includes(getEngineLayout(car) ?? '')) return false;
  if (skip !== 'cylinders' && s.cylinders.length > 0 && !s.cylinders.includes(car.powertrain.cylinders ?? -1)) return false;
  if (skip !== 'inductions' && s.inductions.length > 0 && !s.inductions.includes(getInduction(car) ?? '')) return false;
  if (skip !== 'voltageClasses' && s.voltageClasses.length > 0 && !s.voltageClasses.includes(getVoltageClass(car) ?? '')) return false;
  if (skip !== 'headlightTech' && s.headlightTech.length > 0) {
    const have = getHeadlightTech(car);
    if (!s.headlightTech.some((t) => have.includes(t))) return false;
  }
  if (skip !== 'countries' && s.countries.length > 0 && !s.countries.includes(getCountry(car))) return false;
  if (skip !== 'windowFrames' && s.windowFrames.length > 0 && !s.windowFrames.includes(getWindowFrameLabel(car.id))) return false;
  if (skip !== 'activeAeroOnly' && s.activeAeroOnly && car.aero.activeAero.length === 0) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Labels for the active-filter chips                                  */
/* ------------------------------------------------------------------ */
export const RANGE_LABELS: Record<ExtraRangeKey, string> = {
  hpRange: 'Power',
  torqueRange: 'Torque',
  zeroTo100Range: '0-100 km/h',
  topSpeedRange: 'Top speed',
  weightRange: 'Weight',
  powerToWeightRange: 'Power-to-weight',
  rangeKmRange: 'Range',
  batteryKWhRange: 'Battery',
  displacementRange: 'Engine size',
  cdRange: 'Drag (Cd)',
};

const RANGE_FORMAT: Record<ExtraRangeKey, (v: number) => string> = {
  hpRange: (v) => `${Math.round(v).toLocaleString('en-US')} hp`,
  torqueRange: (v) => `${Math.round(v).toLocaleString('en-US')} Nm`,
  zeroTo100Range: (v) => `${v.toFixed(1)} s`,
  topSpeedRange: (v) => `${Math.round(v)} km/h`,
  weightRange: (v) => `${Math.round(v).toLocaleString('en-US')} kg`,
  powerToWeightRange: (v) => `${Math.round(v)} hp/t`,
  rangeKmRange: (v) => `${Math.round(v).toLocaleString('en-US')} km`,
  batteryKWhRange: (v) => `${Math.round(v)} kWh`,
  displacementRange: (v) => `${v.toFixed(1)} L`,
  cdRange: (v) => v.toFixed(2),
};

/** One slider value, e.g. "640 hp", with "+" at the top end of the slider. */
export function formatRangeValue(key: ExtraRangeKey, value: number): string {
  const text = RANGE_FORMAT[key](value);
  return value >= RANGE_BOUNDS[key][1] ? `${text}+` : text;
}

/** A whole range, e.g. "300 hp – 1,700 hp+". */
export function formatExtraRange(key: ExtraRangeKey, range: [number, number]): string {
  return `${formatRangeValue(key, range[0])} – ${formatRangeValue(key, range[1])}`;
}
