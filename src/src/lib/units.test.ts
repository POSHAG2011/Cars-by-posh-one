import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EM_DASH,
  ccToLitres,
  formatMahApprox,
  formatThinNumber,
  formatUsd,
  hpToKw,
  hpToPs,
  kmToMiles,
  kmhToMph,
  kWhToMah,
  kWhToWh,
  lPer100kmToMpgUs,
  nmToLbFt,
  whPerKmToMpge,
  whPerKmToWhPerMi,
  zeroTo100ToZeroTo60Approx,
} from './units';

test('ccToLitres and kWhToWh conversions', () => {
  assert.equal(ccToLitres(3996), 3.996);
  assert.equal(ccToLitres(null), null);
  assert.equal(kWhToWh(93.4), 93400);
});

test('battery mAh derivation and formatting', () => {
  const mah = kWhToMah(82.5, 550);
  assert.equal(mah, 150000);
  assert.equal(formatMahApprox(82.5, 550), '≈150\u2009000 mAh @ 550V');
});

test('output and speed conversions', () => {
  assert.ok(Math.abs((hpToPs(518) ?? 0) - 525.18) < 0.1);
  assert.ok(Math.abs((hpToKw(518) ?? 0) - 386.27) < 0.1);
  assert.ok(Math.abs((nmToLbFt(465) ?? 0) - 342.96) < 0.1);
  assert.ok(Math.abs((kmToMiles(500) ?? 0) - 310.68) < 0.1);
  assert.ok(Math.abs((kmhToMph(300) ?? 0) - 186.41) < 0.1);
});

test('consumption conversions', () => {
  assert.ok(Math.abs((lPer100kmToMpgUs(13.4) ?? 0) - 17.55) < 0.1);
  const whMi = whPerKmToWhPerMi(200) ?? 0;
  assert.ok(Math.abs(whMi - 321.8688) < 0.01);
  const mpge = whPerKmToMpge(200) ?? 0;
  assert.ok(Math.abs(mpge - 104.71) < 0.2);
});

test('zeroTo100ToZeroTo60Approx and number formatting', () => {
  assert.equal(zeroTo100ToZeroTo60Approx(3.2), 3.1);
  assert.equal(formatThinNumber(1234567), '1\u2009234\u2009567');
  assert.equal(formatThinNumber(null), EM_DASH);
  assert.equal(formatUsd(230400), '$230,400');
  assert.equal(formatUsd(undefined), EM_DASH);
});
