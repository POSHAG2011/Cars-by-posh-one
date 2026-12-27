import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBlankCarListText,
  buildTodoListText,
  MAX_IMAGES_PER_CAR,
  parseImageListText,
  parseImageUrlLine,
  RAW_IMAGE_URL_LINES,
  REFERENCE_CAR_ENTRIES,
  validateImageList,
} from './imageUrls';
import { FIVE_VIEW_CAR_NAMES } from './imageViews';
import {
  getCarConfiguredImageUrls,
  getCarGalleryImages,
  getCarGalleryViews,
  getCarPrimaryImageSources,
} from '../lib/images';
import { ALL_CARS } from './index';

test('MAX_IMAGES_PER_CAR is 30 and Reference Table maps 1-to-1 with ALL_CARS', () => {
  assert.equal(MAX_IMAGES_PER_CAR, 30);
  assert.equal(REFERENCE_CAR_ENTRIES.length, ALL_CARS.length);
  const allIds = new Set(ALL_CARS.map((c) => c.id));
  const refIds = new Set(REFERENCE_CAR_ENTRIES.map(([, id]) => id));
  assert.equal(refIds.size, ALL_CARS.length);
  for (const id of allIds) {
    assert.ok(refIds.has(id), `Missing reference entry for ${id}`);
  }
});

test('FIVE_VIEW_CAR_NAMES are unique and every name exists in REFERENCE_CAR_ENTRIES', () => {
  const seen = new Set<string>();
  const refNames = new Set(REFERENCE_CAR_ENTRIES.map(([name]) => name));
  for (const name of FIVE_VIEW_CAR_NAMES) {
    assert.equal(seen.has(name), false, `Duplicate in FIVE_VIEW_CAR_NAMES: ${name}`);
    seen.add(name);
    assert.ok(refNames.has(name), `FIVE_VIEW_CAR_NAMES entry not in REFERENCE_CAR_ENTRIES: ${name}`);
  }
  assert.ok(FIVE_VIEW_CAR_NAMES.length >= 166);
});

test('30 URLs joined by AND give 30 links, and a 31st URL is dropped and reported', () => {
  const input = `Porsche 911 GT3 RS (996): ${Array.from({ length: 31 }, (_, i) => `https://a.com/${i + 1}.jpg`).join(' AND ')}`;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(
    parsed.byCarId.get('porsche-911-gt3-rs-996'),
    Array.from({ length: 30 }, (_, i) => `https://a.com/${i + 1}.jpg`)
  );
  assert.equal(parsed.report.overLimitUrls.length, 1);
  assert.equal(parsed.report.overLimitUrls[0].carName, 'Porsche 911 GT3 RS (996)');
  assert.equal(parsed.report.overLimitUrls[0].url, 'https://a.com/31.jpg');
});

test('URL containing commas, ampersands, and brackets stays intact and is not split', () => {
  const commaAndUrl =
    'https://www.caranddriver.com/images/car.jpg?crop=16:9,smart&auto=format&fit=crop&w=1200';
  const bracketUrl = 'https://example.com/img.jpg?filter[a]=1&sort[b]=asc';
  const parsedLine = parseImageUrlLine(`Ferrari F430: "${commaAndUrl}", ${bracketUrl}`);
  assert.ok(parsedLine);
  assert.deepEqual(parsedLine.urls, [commaAndUrl, bracketUrl]);
  assert.equal(parsedLine.tagProblems.length, 0);

  const parsed = parseImageListText(`Ferrari F430: ${commaAndUrl}, ${bracketUrl}`, {}, []);
  assert.deepEqual(parsed.byCarId.get('ferrari-f430'), [commaAndUrl, bracketUrl]);
});

test('Multi-line wrapped block separated by blank lines parses cleanly', () => {
  const input = `
McLaren P1: https://a.com/p1-one.jpg
AND
https://a.com/p1-two.jpg
and https://a.com/p1-three.jpg

Koenigsegg One:1: https://a.com/one1.jpg
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('mclaren-p1'), [
    'https://a.com/p1-one.jpg',
    'https://a.com/p1-two.jpg',
    'https://a.com/p1-three.jpg',
  ]);
  assert.deepEqual(parsed.byCarId.get('koenigsegg-one-1'), ['https://a.com/one1.jpg']);
});

test('Duplicate URL within one car (ignoring fragment and host case) is stored once and reported', () => {
  const input = `BMW M3 (E46): https://Example.COM/m3.jpg#top AND https://example.com/m3.jpg#side AND https://example.com/m3-2.jpg`;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('bmw-m3-e46'), [
    'https://Example.COM/m3.jpg#top',
    'https://example.com/m3-2.jpg',
  ]);
  assert.equal(parsed.report.duplicateUrlsWithinCar.length, 1);
  assert.equal(parsed.report.duplicateUrlsWithinCar[0].carName, 'BMW M3 (E46)');
});

test('Same URL in two cars is excluded from BOTH cars and reported naming both cars', () => {
  const sharedUrl = 'https://cdn.example.com/shared-photo.jpg';
  const unique720 = 'https://cdn.example.com/720s-unique.jpg';
  const input = `
McLaren 720S: ${sharedUrl} AND ${unique720}

McLaren 750S: ${sharedUrl}
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('mclaren-720s'), [unique720]);
  assert.equal(parsed.byCarId.get('mclaren-750s'), undefined);
  assert.equal(parsed.report.sharedUrlsAcrossCars.length, 1);
  assert.deepEqual(parsed.report.sharedUrlsAcrossCars[0].carNames, [
    'McLaren 720S',
    'McLaren 750S',
  ]);
});

test('Forgiving typo handling accepts :https, ANDhttps, missing AND, and extra & tokens', () => {
  const input = `
Rolls-Royce Ghost Series II 2024:https://a.com/1.jpg ANDhttps://a.com/2.jpg https://a.com/3.jpg & AND https://a.com/4.jpg AND
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('rolls-royce-ghost-series-ii-2024'), [
    'https://a.com/1.jpg',
    'https://a.com/2.jpg',
    'https://a.com/3.jpg',
    'https://a.com/4.jpg',
  ]);
  assert.equal(parsed.report.invalidUrls.length, 0);
  assert.equal(parsed.report.unmatchedCarNames.length, 0);
});

test('Unknown or near-match car name assigns nothing (zero fuzzy matching) and is reported', () => {
  const input = `
Porsche Cayenne (955): https://a.com/cayenne.jpg

Koenigsegg Jesko: https://a.com/jesko.jpg

Unknown Hypercar X: https://a.com/unknown.jpg
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.equal(parsed.byCarId.size, 0);
  assert.deepEqual(parsed.report.unmatchedCarNames, [
    'Porsche Cayenne (955)',
    'Koenigsegg Jesko',
    'Unknown Hypercar X',
  ]);
});

test('R1 positional 5-view mapping and dash skipping keep views aligned without error', () => {
  const input =
    'McLaren P1: https://a.com/f.jpg, https://a.com/s.jpg, -, https://a.com/fi.jpg, https://a.com/ri.jpg, https://a.com/x1.jpg';
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('mclaren-p1'), [
    'https://a.com/f.jpg',
    'https://a.com/s.jpg',
    'https://a.com/fi.jpg',
    'https://a.com/ri.jpg',
    'https://a.com/x1.jpg',
  ]);
  assert.deepEqual(parsed.viewsByCarId.get('mclaren-p1'), [
    'front',
    'side',
    'front-interior',
    'rear-interior',
    'extra',
  ]);
  assert.equal(parsed.report.invalidUrls.length, 0);
  const cov = parsed.report.viewCoverage.perCar.find((c) => c.carId === 'mclaren-p1');
  assert.ok(cov);
  assert.deepEqual(cov.missingViews, ['rear']);
  assert.equal(cov.extraCount, 1);
  assert.equal(cov.status, 'partial');
});

test('R2 scrambled view tags, extras, untagged, duplicate tags, and unknown tags sort and report properly', () => {
  const input = `Ferrari F430: [ri] https://a.com/ri.jpg, [x] https://a.com/x1.jpg, https://a.com/untagged.jpg, [front interior] https://a.com/fi.jpg, [f] https://a.com/f.jpg, [front] https://a.com/fdup.jpg, [bogus] https://a.com/bogus.jpg, [?] https://a.com/q.jpg, [r] https://a.com/r.jpg, [s] https://a.com/s.jpg, [rear] ,`;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.byCarId.get('ferrari-f430'), [
    'https://a.com/f.jpg',
    'https://a.com/s.jpg',
    'https://a.com/r.jpg',
    'https://a.com/fi.jpg',
    'https://a.com/ri.jpg',
    'https://a.com/x1.jpg',
    'https://a.com/fdup.jpg',
    'https://a.com/untagged.jpg',
    'https://a.com/bogus.jpg',
    'https://a.com/q.jpg',
  ]);
  assert.deepEqual(parsed.viewsByCarId.get('ferrari-f430'), [
    'front',
    'side',
    'rear',
    'front-interior',
    'rear-interior',
    'extra',
    'extra',
    null,
    null,
    null,
  ]);
  assert.equal(parsed.report.invalidUrls.length, 0);
  assert.equal(parsed.report.viewCoverage.tagProblems.length, 2);
});

test('Bonus tags (front side, rear side, ceiling, doors) label one picture and move no other view', () => {
  const input = `
McLaren P1: https://a.com/f.jpg, [d] https://a.com/d.jpg, https://a.com/s.jpg, -, https://a.com/fi.jpg, https://a.com/ri.jpg, [rs] https://a.com/rs.jpg, https://a.com/x.jpg

Porsche 911 GT3 (996.2): https://a.com/1.jpg, https://a.com/2.jpg, [c] https://a.com/c.jpg, [d] https://a.com/d2.jpg
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.viewsByCarId.get('mclaren-p1'), [
    'front',
    'doors',
    'side',
    'front-interior',
    'rear-interior',
    'rear-side',
    'extra',
  ]);
  assert.deepEqual(parsed.viewsByCarId.get('porsche-911-gt3-996-2'), [null, null, 'ceiling', 'doors']);
  const cov = parsed.report.viewCoverage.perCar.find((c) => c.carId === 'mclaren-p1');
  assert.deepEqual(cov?.missingViews, ['rear']);
  assert.equal(cov?.extraCount, 3);
  assert.equal(parsed.report.viewCoverage.tagProblems.length, 0);
});

test('R3 non-listed plain block keeps written order with null views and R6 hero ignores tags', () => {
  const input = `
Hero: [f] https://a.com/h1.jpg, [rear] https://a.com/h2.jpg

Porsche 911 GT3 (996.2): https://a.com/1.jpg, https://a.com/2.jpg
  `;
  const parsed = parseImageListText(input, {}, []);
  assert.deepEqual(parsed.heroUrls, ['https://a.com/h1.jpg', 'https://a.com/h2.jpg']);
  assert.deepEqual(parsed.viewsByCarId.get('porsche-911-gt3-996-2'), [null, null]);
  assert.equal(parsed.report.viewCoverage.tagProblems.length, 0);
});

test('Porsche 911 GT3 (996.2) shows its 8 checked images and primary hero comes from them', () => {
  const gt3 = ALL_CARS.find((c) => c.id === 'porsche-911-gt3-996-2');
  assert.ok(gt3);
  assert.equal(getCarConfiguredImageUrls(gt3).length, 8);
  assert.equal(getCarGalleryImages(gt3).length, 8);
  assert.equal(getCarGalleryViews(gt3).length, 8);
  assert.deepEqual(getCarGalleryViews(gt3), ['front', 'front', 'front', 'side', 'rear', 'front-interior', 'front-interior', 'top']);
  assert.equal(getCarPrimaryImageSources(gt3)[0], getCarConfiguredImageUrls(gt3)[0]);
});

test('validateImageList checks RAW_IMAGE_URL_LINES across every car, viewCoverage, and to-do round trip', () => {
  const report = validateImageList();
  assert.equal(report.totals.carsMatched, ALL_CARS.length - report.counts[0].length);
  assert.equal(
    report.totals.urlsAccepted,
    report.viewCoverage.perCar.reduce((sum, c) => sum + c.totalImages, 0)
  );
  assert.equal(report.unmatchedCarNames.length, 0);
  assert.equal(report.invalidUrls.length, 0);
  assert.equal(report.overLimitUrls.length, 0);
  assert.equal(report.duplicateCarBlocks.length, 0);
  assert.ok(report.counts[0].every((name) => FIVE_VIEW_CAR_NAMES.includes(name)));

  const countSum = report.counts.reduce((sum, names) => sum + names.length, 0);
  assert.equal(countSum, ALL_CARS.length);

  const { carsComplete, carsPartial, carsNoViews, carsTotal } = report.viewCoverage.totals;
  assert.equal(carsTotal, ALL_CARS.length);
  assert.equal(carsComplete + carsPartial + carsNoViews, carsTotal);

  // To-do list round-trips cleanly with zero errors
  const todoText = buildTodoListText(report);
  const todoBlocks = todoText ? todoText.split('\n\n') : [];
  assert.equal(
    todoBlocks.length,
    report.viewCoverage.perCar.filter((c) => c.isFiveViewCar && c.status !== 'complete').length
  );
  const todoParsed = parseImageListText(todoText, {}, []);
  assert.equal(todoParsed.report.unmatchedCarNames.length, 0);
  assert.equal(todoParsed.report.invalidUrls.length, 0);
  assert.equal(todoParsed.report.viewCoverage.tagProblems.length, 0);

  const blankBlocks = buildBlankCarListText().split('\n\n');
  assert.equal(blankBlocks.length, ALL_CARS.length);
  assert.ok(blankBlocks.every((line) => line.endsWith(': ')));
});

test('A comma glued to the next link separates, any other comma stays inside the link, and the stored list uses ", " only', () => {
  const withComma = 'https://a.com/pic.jpg?crop=1.00xw:0.753xh;0,0.0975xh';
  const parsed = parseImageListText(`McLaren P1: ${withComma},https://a.com/s.jpg,-, https://a.com/fi.jpg,`, {}, []);
  assert.deepEqual(parsed.byCarId.get('mclaren-p1'), [withComma, 'https://a.com/s.jpg', 'https://a.com/fi.jpg']);
  assert.deepEqual(parsed.viewsByCarId.get('mclaren-p1'), ['front', 'side', 'front-interior']);
  assert.equal(parsed.report.invalidUrls.length, 0);

  for (const block of RAW_IMAGE_URL_LINES.trim().split('\n\n')) {
    if (!/https?:/.test(block)) continue; // brand heading
    assert.match(block, /^[^\n]+?: (?:https?:\/\/\S+|-)(?:, (?:(?:\[(?:fs|rs|c|d|t|e)\] )?https?:\/\/\S+|-))*$/, block.slice(0, 60));
    assert.ok(!/ AND /i.test(block) && !block.endsWith(','), block.slice(0, 60));
  }
});
