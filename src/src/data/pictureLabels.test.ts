import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_CARS } from './index';
import { getCheckedViews, PICTURE_LABEL_ROWS } from './pictureLabels';
import { getCarGalleryImages, getCarGalleryViews } from '../lib/images';

test('every checked picture row fits its car', () => {
  const rows = PICTURE_LABEL_ROWS.trim().split('\n').filter(Boolean);
  assert.equal(rows.length, 207);
  for (const row of rows) {
    const [id, letters] = row.split(' ');
    const car = ALL_CARS.find((c) => c.id === id);
    assert.ok(car, id);
    const images = getCarGalleryImages(car);
    assert.equal(images.length, letters.length, id);
    assert.ok(getCheckedViews(id, images), id);
    assert.deepEqual(getCarGalleryViews(car), getCheckedViews(id, images), id);
  }
});

test('a changed link switches the row off', () => {
  const car = ALL_CARS.find((c) => c.id === 'mclaren-w1')!;
  const images = getCarGalleryImages(car);
  assert.equal(getCheckedViews(car.id, ['https://example.com/x.jpg', ...images.slice(1)]), null);
  assert.equal(getCheckedViews(car.id, images.slice(1)), null);
});
