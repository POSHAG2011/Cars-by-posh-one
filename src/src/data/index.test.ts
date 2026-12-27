import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CARS, ICON_FAMILIES } from './index';
import {
  computeBrandSummaries,
  computeRecords,
  computeSiteStats,
  getBrandShowcaseCar,
} from '../lib/stats';
import { formatDriveLabel, formatHpPsKw, formatPriceCompact, formatRange, formatTorque } from '../lib/format';
import { DEFAULT_FILTERS, filterAndSortCars, sortCars } from '../lib/filters';
import { SEGMENT_BY_ID } from './segments';
import { SERIES_BY_ID } from './seriesOrder';
import { BRANDS } from './brands';
import { getCarConfiguredImageUrls } from '../lib/images';

test('dataset contains all 267 cars across 14 brands with unique ids and slugs', () => {
  assert.equal(ALL_CARS.length, 267);

  const ids = new Set<string>();
  const brandSlugs = new Set<string>();
  for (const car of ALL_CARS) {
    assert.equal(car.id, `${car.brand}-${car.slug}`);
    assert.ok(!ids.has(car.id), `duplicate id ${car.id}`);
    ids.add(car.id);

    const key = `${car.brand}/${car.slug}`;
    assert.ok(!brandSlugs.has(key), `duplicate brand/slug ${key}`);
    brandSlugs.add(key);

    assert.ok(car.headlights.signature.length > 5);
    // 0 = price not published; only allowed for Apollo
    assert.ok(car.price.launchUSD > 0 || (car.brand === 'apollo' && car.price.launchUSD === 0));
  }
});

test('brand counts and icon families match roster', () => {
  const summaries = computeBrandSummaries(ALL_CARS);
  assert.equal(summaries.porsche.count, 22);
  assert.equal(summaries.mclaren.count, 29);
  assert.equal(summaries.apollo.count, 13);
  assert.equal(summaries.koenigsegg.count, 14);
  assert.equal(summaries.mercedes.count, 20);
  assert.equal(summaries.bmw.count, 20);
  assert.equal(summaries.ferrari.count, 25);
  assert.equal(summaries.audi.count, 18);
  assert.equal(summaries.byd.count, 17);
  assert.equal(summaries.lamborghini.count, 25);
  assert.equal(summaries.bugatti.count, 12);
  assert.equal(summaries['aston-martin'].count, 22);
  assert.equal(summaries['rolls-royce'].count, 12);
  assert.equal(summaries['land-rover'].count, 18);

  assert.equal(ICON_FAMILIES.length, 84);
  const familyIds = new Set<string>();
  for (const fam of ICON_FAMILIES) {
    assert.ok(fam.cars.length >= 2);
    assert.equal(familyIds.has(fam.familyId), false, `Duplicate familyId ${fam.familyId}`);
    familyIds.add(fam.familyId);
  }
  for (const brand of BRANDS) {
    assert.ok(
      ICON_FAMILIES.some((f) => f.brand === brand.id),
      `Missing ICON_FAMILIES entry for ${brand.id}`
    );
  }
  assert.ok(familyIds.has('porsche-line-911'));
  assert.ok(familyIds.has('byd-line-yangwang'));

  const ids = new Set(ALL_CARS.map((c) => c.id));
  assert.ok(!ids.has('byd-e6'));
  assert.ok(!ids.has('bmw-3-0-csl'));
  assert.ok(ids.has('byd-yangwang-u9-xtreme'));
  assert.ok(ids.has('lamborghini-revuelto-2023'));
  assert.ok(ids.has('bugatti-tourbillon-2026'));
  assert.ok(ids.has('aston-martin-valhalla-2025'));
  assert.ok(ids.has('rolls-royce-boat-tail-2021'));
  assert.ok(ids.has('rolls-royce-wraith-black-badge-2016'));
  assert.ok(!ids.has('rolls-royce-cullinan-black-badge-2019'));
  assert.ok(!ids.has('rolls-royce-ghost-black-badge-2021'));
  assert.ok(!ids.has('rolls-royce-spectre-black-badge-2024'));
  assert.ok(ids.has('land-rover-defender-octa-2024'));

  const stats = computeSiteStats(ALL_CARS);
  assert.equal(stats.brandCount, 14);
  assert.equal(stats.modelCount, 267);
  assert.equal(stats.peakHp, 2977);
  assert.equal(stats.topSpeedKmh, 531);
});

test('computeRecords returns 5 extremes with winner and runners-up', () => {
  const records = computeRecords(ALL_CARS);
  assert.equal(records.length, 5);
  assert.deepEqual(
    records.map((r) => r.key),
    ['price', 'hp', 'torque', 'topSpeed', 'zeroTo100']
  );

  for (const entry of records) {
    assert.ok(entry.winner);
    assert.equal(entry.runnersUp.length, 2);
    assert.notEqual(entry.runnersUp[0].id, entry.winner.id);
    assert.notEqual(entry.runnersUp[1].id, entry.winner.id);
  }

  const [price, hp, torque, topSpeed, zeroTo100] = records;
  assert.equal(price.winner.id, 'rolls-royce-boat-tail-2021');
  assert.equal(hp.winner.id, 'byd-yangwang-u9-xtreme');
  assert.equal(torque.winner.id, 'koenigsegg-gemera');
  assert.equal(topSpeed.winner.id, 'koenigsegg-jesko-absolut');
  assert.equal(zeroTo100.winner.id, 'byd-yangwang-u9-xtreme');
});

test('getBrandShowcaseCar picks most expensive pictured car and falls back when none pictured', () => {
  for (const brand of BRANDS) {
    const chosen = getBrandShowcaseCar(
      ALL_CARS,
      brand.id,
      (c) => getCarConfiguredImageUrls(c).length > 0
    );
    assert.ok(chosen, `missing showcase car for ${brand.id}`);
    assert.equal(chosen.brand, brand.id);
  }

  const fallback = getBrandShowcaseCar(ALL_CARS, 'porsche', () => false);
  assert.ok(fallback);
  assert.equal(fallback.brand, 'porsche');
});

test('the 12 added McLarens are complete and only the Sabre has unpublished 0-100 and weight', () => {
  const added = ['12c-spider', '650s-spider', '675lt-spider', '540c', '570gt', '570s-spider', '600lt-spider',
    '720s-spider', '765lt-spider', 'gts', 'artura-spider', 'sabre'].map((s) => `mclaren-${s}`);
  for (const id of added) {
    const car = ALL_CARS.find((c) => c.id === id);
    assert.ok(car, `missing ${id}`);
    assert.ok(car.output.hp > 0 && SERIES_BY_ID[id] && SEGMENT_BY_ID[id]);
    assert.equal(car.performance.zeroTo100KmhSec === null, id === 'mclaren-sabre');
    assert.equal(car.performance.curbWeightKg === null, id === 'mclaren-sabre');
  }
});

test('unpublished Apollo figures show a dash, are ignored by touched sliders and sort last', () => {
  const g2j = ALL_CARS.find((c) => c.id === 'apollo-g2j-2022');
  assert.ok(g2j);
  assert.equal(formatHpPsKw(g2j.output.hp), '—');
  assert.equal(formatTorque(g2j.output.torqueNm), '—');
  assert.equal(formatPriceCompact(g2j.price.launchUSD, true), '—');
  assert.equal(formatRange(g2j.rangeEfficiency.rangeKm, 'Estimated'), '—');
  assert.equal(formatDriveLabel(g2j.drivetrain.drive), 'Not published');
  assert.ok(filterAndSortCars(ALL_CARS, DEFAULT_FILTERS).some((c) => c.id === g2j.id));
  const cheap = filterAndSortCars(ALL_CARS, { ...DEFAULT_FILTERS, priceRange: [10_000, 100_000] });
  assert.ok(cheap.length > 0 && cheap.every((c) => c.price.launchUSD > 0));
  for (const field of ['hp', 'launchUSD'] as const) {
    for (const dir of ['asc', 'desc'] as const) {
      const last = sortCars(ALL_CARS, field, dir).at(-1)!;
      assert.equal(field === 'hp' ? last.output.hp : last.price.launchUSD, 0);
    }
  }
});
