import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_EXTRA_FILTERS } from '../lib/filterExtras';
import { countOptions, DEFAULT_FILTERS, filterAndSortCars, hasActiveFilters } from '../lib/filters';
import { ALL_CARS } from './index';
import {
  getWindowFrame,
  getWindowFrameLabel,
  WINDOW_FRAME_CHECK_FIRST,
  WINDOW_FRAME_IDS,
  WINDOW_FRAME_OPTIONS,
} from './windowFrames';

test('every car has exactly one door-window value', () => {
  assert.deepEqual([...WINDOW_FRAME_IDS].sort(), ALL_CARS.map((c) => c.id).sort());
  const ids = new Set(ALL_CARS.map((c) => c.id));
  for (const id of WINDOW_FRAME_CHECK_FIRST) assert.ok(ids.has(id), id);
  assert.equal(getWindowFrame('porsche-911-gt3-rs-992'), 'frameless');
  assert.equal(getWindowFrame('land-rover-defender-octa-2024'), 'framed');
  assert.equal(getWindowFrame('mclaren-elva'), 'none');
});

test('door-window filter counts match the filtered lineup', () => {
  const counts = countOptions<string>(ALL_CARS, DEFAULT_FILTERS, 'windowFrames', (c) => [getWindowFrameLabel(c.id)]);
  for (const option of WINDOW_FRAME_OPTIONS) {
    const filters = { ...DEFAULT_FILTERS, extra: { ...DEFAULT_EXTRA_FILTERS, windowFrames: [option] } };
    assert.equal(hasActiveFilters(filters), true);
    const found = filterAndSortCars(ALL_CARS, filters);
    assert.ok(found.length > 0);
    assert.equal(found.length, counts.get(option));
  }
});
