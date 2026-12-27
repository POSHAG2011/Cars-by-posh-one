import type { BrandId, Car, IconFamily } from '../types/car';
import { BRANDS } from '../data/brands';
import { SERIES_ORDER } from '../data/seriesOrder';

export interface SiteStats {
  brandCount: number;
  modelCount: number;
  peakHp: number;
  peakHpCar: Car;
  topSpeedKmh: number;
  topSpeedCar: Car;
}

export interface BrandSummary {
  brandId: BrandId;
  count: number;
  peakHp: number;
}

export type RecordMetricKey = 'price' | 'hp' | 'torque' | 'topSpeed' | 'zeroTo100';

export interface RecordEntry {
  key: RecordMetricKey;
  label: string;
  winner: Car;
  runnersUp: Car[];
}

export function computeSiteStats(cars: Car[]): SiteStats {
  const uniqueBrands = new Set(cars.map((c) => c.brand));
  let peakHpCar = cars[0];
  let topSpeedCar = cars[0];

  for (const car of cars) {
    if (car.output.hp > peakHpCar.output.hp) {
      peakHpCar = car;
    }
    const speed = car.performance.topSpeedKmh ?? 0;
    const bestSpeed = topSpeedCar.performance.topSpeedKmh ?? 0;
    if (speed > bestSpeed) {
      topSpeedCar = car;
    }
  }

  return {
    brandCount: uniqueBrands.size || BRANDS.length,
    modelCount: cars.length,
    peakHp: peakHpCar ? peakHpCar.output.hp : 0,
    peakHpCar,
    topSpeedKmh: topSpeedCar?.performance.topSpeedKmh ?? 0,
    topSpeedCar,
  };
}

export function computeBrandSummaries(cars: Car[]): Record<BrandId, BrandSummary> {
  const result = {} as Record<BrandId, BrandSummary>;
  for (const b of BRANDS) {
    result[b.id] = { brandId: b.id, count: 0, peakHp: 0 };
  }
  for (const car of cars) {
    const entry = result[car.brand];
    entry.count += 1;
    if (car.output.hp > entry.peakHp) {
      entry.peakHp = car.output.hp;
    }
  }
  return result;
}

export function getBrandShowcaseCar(
  cars: Car[],
  brandId: BrandId,
  hasPicture: (car: Car) => boolean
): Car | undefined {
  const brandCars = cars.filter((c) => c.brand === brandId);
  if (brandCars.length === 0) return undefined;

  const byPriceDesc = (a: Car, b: Car) => {
    if (b.price.launchUSD !== a.price.launchUSD) {
      return b.price.launchUSD - a.price.launchUSD;
    }
    if (b.output.hp !== a.output.hp) {
      return b.output.hp - a.output.hp;
    }
    return a.launchYear - b.launchYear;
  };

  const pictured = brandCars.filter(hasPicture).sort(byPriceDesc);
  if (pictured.length > 0) return pictured[0];
  return [...brandCars].sort(byPriceDesc)[0];
}

export function computeRecords(cars: Car[]): RecordEntry[] {
  const pickTop = (
    list: Car[],
    getVal: (c: Car) => number | null | undefined,
    direction: 'desc' | 'asc'
  ): { winner: Car; runnersUp: Car[] } | null => {
    const valid = list
      .map((car) => ({ car, val: getVal(car) }))
      .filter(
        (item): item is { car: Car; val: number } =>
          item.val !== null && item.val !== undefined && !Number.isNaN(item.val) && item.val > 0
      )
      .sort((a, b) => {
        if (a.val !== b.val) {
          return direction === 'desc' ? b.val - a.val : a.val - b.val;
        }
        if (a.car.launchYear !== b.car.launchYear) {
          return a.car.launchYear - b.car.launchYear;
        }
        return a.car.displayName.localeCompare(b.car.displayName);
      });

    if (valid.length === 0) return null;
    return {
      winner: valid[0].car,
      runnersUp: valid.slice(1, 3).map((x) => x.car),
    };
  };

  const specs: {
    key: RecordMetricKey;
    label: string;
    getVal: (c: Car) => number | null | undefined;
    direction: 'desc' | 'asc';
  }[] = [
    { key: 'price', label: 'Most Expensive', getVal: (c) => c.price.launchUSD, direction: 'desc' },
    { key: 'hp', label: 'Most Powerful', getVal: (c) => c.output.hp, direction: 'desc' },
    { key: 'torque', label: 'Highest Torque', getVal: (c) => c.output.torqueNm, direction: 'desc' },
    { key: 'topSpeed', label: 'Highest Top Speed', getVal: (c) => c.performance.topSpeedKmh, direction: 'desc' },
    { key: 'zeroTo100', label: 'Quickest 0–100 km/h', getVal: (c) => c.performance.zeroTo100KmhSec, direction: 'asc' },
  ];

  const entries: RecordEntry[] = [];
  for (const spec of specs) {
    const res = pickTop(cars, spec.getVal, spec.direction);
    if (res) {
      entries.push({
        key: spec.key,
        label: spec.label,
        winner: res.winner,
        runnersUp: res.runnersUp,
      });
    }
  }
  return entries;
}

export function deriveIconFamilies(cars: Car[]): IconFamily[] {
  const groups = new Map<string, Car[]>();

  for (const car of cars) {
    if (!car.familyId) continue;
    const existing = groups.get(car.familyId);
    if (existing) {
      existing.push(car);
    } else {
      groups.set(car.familyId, [car]);
    }
  }

  const families: IconFamily[] = [];
  for (const [familyId, familyCars] of groups.entries()) {
    if (familyCars.length < 2) continue;
    const sorted = [...familyCars].sort((a, b) => a.launchYear - b.launchYear);
    const label = sorted[sorted.length - 1].familyLabel ?? sorted[0].model;
    families.push({
      familyId,
      familyLabel: label,
      brand: sorted[0].brand,
      cars: sorted,
    });
  }

  // One family per model line (series) with at least 2 cars, for every brand.
  const existingIdSets = families.map((f) => f.cars.map((c) => c.id).sort().join('|'));
  for (const brand of BRANDS) {
    for (const group of SERIES_ORDER[brand.id] ?? []) {
      const lineCars = group.ids
        .map((id) => cars.find((c) => c.id === id))
        .filter((c): c is Car => Boolean(c));
      if (lineCars.length < 2) continue;
      const key = lineCars.map((c) => c.id).sort().join('|');
      if (existingIdSets.includes(key)) continue;
      const slug = group.series
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      families.push({
        familyId: `${brand.id}-line-${slug}`,
        familyLabel: `${brand.shortName} ${group.series}`,
        brand: brand.id,
        cars: [...lineCars].sort((a, b) => a.launchYear - b.launchYear),
      });
    }
  }

  // Order according to BRANDS order then label
  const brandOrder = new Map(BRANDS.map((b, idx) => [b.id, idx]));
  return families.sort((a, b) => {
    const ba = brandOrder.get(a.brand) ?? 99;
    const bb = brandOrder.get(b.brand) ?? 99;
    if (ba !== bb) return ba - bb;
    return a.familyLabel.localeCompare(b.familyLabel);
  });
}

export function getFeaturedWholeFamilyCars(cars: Car[], limit = BRANDS.length): Car[] {
  // Highest-power car from each brand
  const bestByBrand = new Map<BrandId, Car>();
  for (const car of cars) {
    const existing = bestByBrand.get(car.brand);
    if (!existing || car.output.hp > existing.output.hp) {
      bestByBrand.set(car.brand, car);
    }
  }
  return [...bestByBrand.values()]
    .sort((a, b) => b.output.hp - a.output.hp)
    .slice(0, limit);
}
