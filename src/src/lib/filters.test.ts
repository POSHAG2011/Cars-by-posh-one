import test from 'node:test';
import assert from 'node:assert/strict';
import type { Car } from '../types/car';
import {
  DEFAULT_FILTERS,
  filterAndSortCars,
  getLiveBrandCounts,
  priceToSlider,
  sliderToPrice,
  sortCars,
} from './filters';

const makeCar = (overrides: Partial<Car>): Car => ({
  id: 'porsche-test',
  slug: 'test',
  brand: 'porsche',
  subBrand: '911',
  model: 'Test Model',
  displayName: 'Porsche Test Model',
  generation: '992',
  trim: 'GT3',
  launchYear: 2022,
  productionYears: '2022 – present',
  tagline: 'Track coupe',
  bodyStyle: 'Coupe',
  seats: '2',
  seatCount: 2,
  price: { launchUSD: 200000, note: 'US MSRP', isEstimate: false },
  powertrain: {
    fuelType: 'Petrol',
    engineType: 'Naturally Aspirated Flat-6',
    cylinders: 6,
    aspiration: 'Naturally Aspirated',
    displacementCc: 3996,
  },
  output: { hp: 518, torqueNm: 465 },
  performance: { zeroTo100KmhSec: 3.2, topSpeedKmh: 296, curbWeightKg: 1450 },
  drivetrain: { drive: 'RWD' },
  transmission: {
    mode: 'Automatic',
    architecture: 'PDK',
    gears: 7,
    label: '7-speed PDK dual-clutch',
  },
  lsd: { hasLSD: true, type: 'Electronic rear differential' },
  rangeEfficiency: { rangeKm: 450, basis: 'WLTP', lPer100km: 13.4 },
  sunroof: { status: 'Without Sunroof', roofType: 'Carbon fiber roof', optional: false },
  aero: { cd: 0.39, downforce: '860 kg', activeAero: ['DRS rear wing'] },
  tires: {
    front: '275/35 ZR20',
    rear: '335/30 ZR21',
    oemModel: 'Michelin Pilot Sport Cup 2 R',
    compound: 'Track',
    skidpadG: 1.24,
  },
  headlights: {
    signature: 'Four-point Matrix LED',
    housingGeometry: 'Sloped oval fender pod',
    technology: ['Matrix LED'],
    drlSignature: 'Four-point floating diodes',
    highlights: ['PDLS+ dynamic cornering'],
    designNote: 'Signature Porsche lighting.',
  },
  ...overrides,
});

const SAMPLE: Car[] = [
  makeCar({ id: 'porsche-gt3', brand: 'porsche', launchYear: 2022, output: { hp: 518, torqueNm: 465 } }),
  makeCar({
    id: 'bmw-m3',
    slug: 'm3',
    brand: 'bmw',
    subBrand: 'M',
    model: 'M3',
    displayName: 'BMW M3 (E46)',
    launchYear: 2001,
    bodyStyle: 'Coupe',
    seats: '4',
    seatCount: 4,
    price: { launchUSD: 46500, note: 'US MSRP', isEstimate: false },
    output: { hp: 333, torqueNm: 355 },
    transmission: { mode: 'Manual', architecture: 'Manual', gears: 6, label: '6-speed manual' },
    sunroof: { status: 'With Sunroof', roofType: 'Glass moonroof', optional: true },
    headlights: {
      signature: 'Twin halo angel eyes',
      housingGeometry: 'Clear polycarbonate twin-barrel housing',
      technology: ['Bi-Xenon', 'Halogen'],
      drlSignature: 'Twin circular corona rings',
      highlights: ['Iconic E46 angel eyes'],
      designNote: 'Introduced BMW corona rings.',
    },
  }),
  makeCar({
    id: 'byd-seal',
    slug: 'seal',
    brand: 'byd',
    subBrand: 'Blade EV',
    model: 'Seal',
    displayName: 'BYD Seal Performance AWD',
    launchYear: 2022,
    bodyStyle: 'Sedan',
    seats: '5',
    seatCount: 5,
    price: { launchUSD: 42000, note: 'Converted', isEstimate: true },
    powertrain: {
      fuelType: 'Electric',
      engineType: null,
      cylinders: null,
      aspiration: null,
      displacementCc: null,
      electric: {
        motors: 'Dual motor',
        battery: { chemistry: 'LFP Blade', architecture: '400V', usableKWh: 82.5, nominalVoltageV: 550 },
      },
    },
    output: { hp: 523, torqueNm: 670 },
    drivetrain: { drive: 'AWD' },
    transmission: { mode: 'Automatic', architecture: 'EV Direct-Drive', gears: 1, label: 'EV direct-drive' },
    lsd: { hasLSD: false, type: null },
    rangeEfficiency: { rangeKm: 520, basis: 'WLTP', whPerKm: 182 },
    sunroof: { status: 'Panoramic Sunroof', roofType: 'Fixed panoramic glass', optional: false },
    headlights: {
      signature: 'Double-U floating ocean-X LED',
      housingGeometry: 'Sharp boomerang fascia pod',
      technology: ['LED'],
      drlSignature: 'Double-U wave blade',
      highlights: ['Ocean Aesthetics'],
      designNote: 'Ocean-inspired DRL.',
    },
  }),
];

test('filterAndSortCars combines filters with AND logic', () => {
  const res = filterAndSortCars(SAMPLE, {
    ...DEFAULT_FILTERS,
    transmissions: ['6-speed manual'],
    sunroof: 'With',
  });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'bmw-m3');
});

test('search matches headlight design text', () => {
  const res = filterAndSortCars(SAMPLE, {
    ...DEFAULT_FILTERS,
    search: 'angel eyes',
  });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'bmw-m3');
});

test('live brand counts update ignoring brands filter itself', () => {
  const counts = getLiveBrandCounts(SAMPLE, {
    ...DEFAULT_FILTERS,
    brands: ['porsche'],
    drivetrains: ['2WD'],
  });
  assert.equal(counts.porsche, 1);
  assert.equal(counts.bmw, 1);
  assert.equal(counts.byd, 0);
});

test('logarithmic price slider round-trip stays within tolerance', () => {
  for (const p of [15000, 50000, 250000, 1200000, 3500000]) {
    const pos = priceToSlider(p);
    const back = sliderToPrice(pos);
    assert.ok(Math.abs(back - p) / p < 0.08);
  }
});

import { ALL_CARS } from '../data';
import { BRANDS } from '../data/brands';
import { SEGMENT_BY_ID } from '../data/segments';
import { SERIES_BY_ID, SERIES_ORDER } from '../data/seriesOrder';
import { DEFAULT_EXTRA_FILTERS, HP_BOUNDS, PRICE_PRESETS } from './filterExtras';
import { countOptions, hasActiveFilters } from './filters';

test('every car in ALL_CARS is mapped once in segments and seriesOrder', () => {
  const seenSeriesIds = new Set<string>();
  for (const groups of Object.values(SERIES_ORDER)) {
    for (const g of groups) {
      for (const id of g.ids) {
        assert.equal(seenSeriesIds.has(id), false, `Duplicate series id: ${id}`);
        seenSeriesIds.add(id);
      }
    }
  }
  assert.equal(seenSeriesIds.size, ALL_CARS.length);
  for (const car of ALL_CARS) {
    assert.ok(SEGMENT_BY_ID[car.id], `Missing segment for ${car.id}`);
    assert.ok(SERIES_BY_ID[car.id], `Missing series for ${car.id}`);
  }
});

test('extra filters produce deterministic counts for Step 7 queries', () => {
  const merc = filterAndSortCars(ALL_CARS, { ...DEFAULT_FILTERS, brands: ['mercedes'] });
  assert.equal(merc.length, 20);
  assert.deepEqual(
    SERIES_ORDER.mercedes.map((s) => s.series),
    ['AMG Halo Cars', 'CLK / CLA', 'C-Class', 'SL', 'A-Class', 'AMG GT', 'E-Class', 'G-Class', 'EQ Electric'],
  );

  const hp600 = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, hpRange: [600, HP_BOUNDS[1]] },
  });
  assert.ok(hp600.every((c) => c.output.hp >= 600));
  assert.ok(hp600.some((c) => c.output.hp > 1700));

  const v8tt = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, engineLayouts: ['V8'], inductions: ['Twin-turbo'] },
  });
  assert.ok(v8tt.length > 0);

  const perfSedan = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, segments: ['Performance sedan'] },
  });
  assert.ok(perfSedan.length > 0);

  const fuelCounts = countOptions(ALL_CARS, DEFAULT_FILTERS, 'fuelTypes', (c) => [c.powertrain.fuelType]);
  assert.equal(fuelCounts.get('Diesel') ?? 0, 0);

  assert.equal(hasActiveFilters(DEFAULT_FILTERS), false);
});

test('getLiveBrandCounts covers all 14 brands and new filter options/presets match dataset', () => {
  const brandCounts = getLiveBrandCounts(ALL_CARS, DEFAULT_FILTERS);
  assert.equal(Object.keys(brandCounts).length, BRANDS.length);
  for (const brand of BRANDS) {
    assert.ok(brandCounts[brand.id] > 0, `Expected non-zero count for ${brand.id}`);
  }
  assert.equal(brandCounts['rolls-royce'], 12);

  const presetLabels = PRICE_PRESETS.map((p) => p.label);
  assert.ok(presetLabels.includes('$1M–$5M'));
  assert.ok(presetLabels.includes('Over $5M'));

  const france = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, countries: ['France'] },
  });
  assert.equal(france.length, 12);
  assert.ok(france.every((c) => c.brand === 'bugatti'));

  const w16 = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, engineLayouts: ['W16'], inductions: ['Quad-turbo'] },
  });
  assert.equal(w16.length, 11);

  const v16 = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, engineLayouts: ['V16'] },
  });
  assert.equal(v16.length, 1);
  assert.equal(v16[0].id, 'bugatti-tourbillon-2026');

  const inline6 = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    extra: { ...DEFAULT_EXTRA_FILTERS, engineLayouts: ['Inline-6'] },
  });
  assert.ok(inline6.some((c) => c.brand === 'land-rover'));

  const evRolls = filterAndSortCars(ALL_CARS, {
    ...DEFAULT_FILTERS,
    brands: ['rolls-royce'],
    fuelTypes: ['Electric'],
  });
  assert.ok(evRolls.some((c) => c.id === 'rolls-royce-spectre-2023'));
});

test('DEFAULT_FILTERS uses series asc and sortCars orders brands and SERIES_ORDER sequences', () => {
  assert.equal(DEFAULT_FILTERS.sortField, 'series');
  assert.equal(DEFAULT_FILTERS.sortDir, 'asc');
  assert.equal(hasActiveFilters(DEFAULT_FILTERS), false);

  const ascIds = sortCars(ALL_CARS, 'series', 'asc').map((c) => c.id);
  const expectedAscIds = BRANDS.flatMap((b) =>
    SERIES_ORDER[b.id].flatMap((g) => g.ids)
  );
  assert.deepEqual(ascIds, expectedAscIds);

  const descIds = sortCars(ALL_CARS, 'series', 'desc').map((c) => c.id);
  assert.deepEqual(descIds, [...expectedAscIds].reverse());
});


