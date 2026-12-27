import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CARS } from './index';
import { SEGMENT_BY_ID } from './segments';
import {
  getCarsInSameSeries,
  getSeriesGroupForCarId,
  SERIES_BY_ID,
  SERIES_ORDER,
} from './seriesOrder';
import type { BrandId } from '../types/car';

const NEW_BRANDS: BrandId[] = [
  'lamborghini',
  'bugatti',
  'aston-martin',
  'rolls-royce',
  'land-rover',
];

test('every car in ALL_CARS appears once in SERIES_ORDER and getSeriesGroupForCarId resolves it', () => {
  const seen = new Set<string>();
  for (const groups of Object.values(SERIES_ORDER)) {
    for (const group of groups) {
      for (const id of group.ids) {
        assert.equal(seen.has(id), false, `Duplicate car id in SERIES_ORDER: ${id}`);
        seen.add(id);
      }
    }
  }

  assert.equal(seen.size, ALL_CARS.length);

  for (const car of ALL_CARS) {
    const groupName = getSeriesGroupForCarId(car.id);
    assert.ok(groupName, `Missing series group for ${car.id}`);
    assert.equal(groupName, SERIES_BY_ID[car.id]);
    assert.ok(
      SERIES_ORDER[car.brand].some((g) => g.series === groupName && g.ids.includes(car.id)),
      `${car.id} missing from SERIES_ORDER[${car.brand}]`
    );
  }
});

test('all cars in the 5 new brands have unique ids, valid years, series, and segments', () => {
  const seenIds = new Set<string>();
  const newBrandCars = ALL_CARS.filter((c) => NEW_BRANDS.includes(c.brand));
  assert.equal(newBrandCars.length, 89);

  for (const car of newBrandCars) {
    assert.equal(seenIds.has(car.id), false, `Duplicate id ${car.id}`);
    seenIds.add(car.id);
    assert.ok(
      car.launchYear >= 2010 && car.launchYear <= 2026,
      `Out-of-range launchYear ${car.launchYear} for ${car.id}`
    );
    assert.ok(getSeriesGroupForCarId(car.id), `Missing series for ${car.id}`);
    assert.ok(SEGMENT_BY_ID[car.id], `Missing segment for ${car.id}`);
  }
});

test('getCarsInSameSeries returns full model line for multi-car series and 1 id for single-car series', () => {
  const line911 = getCarsInSameSeries('porsche-911-gt3-rs-992');
  assert.ok(line911.length > 5);
  assert.ok(line911.includes('porsche-911-gt3-rs-992'));

  const cayenneLine = getCarsInSameSeries('porsche-cayenne-s-955');
  assert.deepEqual(cayenneLine, ['porsche-cayenne-s-955']);
});
