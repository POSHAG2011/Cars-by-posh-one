export const EM_DASH = '—';
const THIN_SPACE = '\u2009';

/** In the car data a 0 for hp, torque, range or price means "not published". Returns null for it, so it shows as a dash. */
export function known(value: number | null | undefined): number | null {
  return typeof value === 'number' && value > 0 ? value : null;
}

export function formatThinNumber(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EM_DASH;
  const fixed = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, THIN_SPACE);
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return EM_DASH;
  return '$' + Math.round(value).toLocaleString('en-US');
}

export function ccToLitres(cc: number | null | undefined): number | null {
  if (cc === null || cc === undefined) return null;
  return cc / 1000;
}

export function kWhToWh(kWh: number | null | undefined): number | null {
  if (kWh === null || kWh === undefined) return null;
  return kWh * 1000;
}

export function whToMah(wh: number | null | undefined, nominalVoltageV: number | null | undefined): number | null {
  if (wh === null || wh === undefined || !nominalVoltageV) return null;
  return (wh / nominalVoltageV) * 1000;
}

export function kWhToMah(kWh: number | null | undefined, nominalVoltageV: number | null | undefined): number | null {
  const wh = kWhToWh(kWh);
  return whToMah(wh, nominalVoltageV);
}

export function hpToPs(hp: number | null | undefined): number | null {
  if (hp === null || hp === undefined) return null;
  return hp * 1.01387;
}

export function hpToKw(hp: number | null | undefined): number | null {
  if (hp === null || hp === undefined) return null;
  return hp * 0.7457;
}

export function nmToLbFt(nm: number | null | undefined): number | null {
  if (nm === null || nm === undefined) return null;
  return nm * 0.737562;
}

export function kmToMiles(km: number | null | undefined): number | null {
  if (km === null || km === undefined) return null;
  return km * 0.621371;
}

export function kmhToMph(kmh: number | null | undefined): number | null {
  if (kmh === null || kmh === undefined) return null;
  return kmh * 0.621371;
}

export function lPer100kmToMpgUs(lPer100km: number | null | undefined): number | null {
  if (lPer100km === null || lPer100km === undefined || lPer100km <= 0) return null;
  return 235.215 / lPer100km;
}

export function whPerKmToWhPerMi(whPerKm: number | null | undefined): number | null {
  if (whPerKm === null || whPerKm === undefined || whPerKm <= 0) return null;
  return whPerKm * 1.609344;
}

export function whPerKmToMpge(whPerKm: number | null | undefined): number | null {
  const whPerMi = whPerKmToWhPerMi(whPerKm);
  if (whPerMi === null || whPerMi <= 0) return null;
  return 33705 / whPerMi;
}

export function zeroTo100ToZeroTo60Approx(sec: number | null | undefined): number | null {
  if (sec === null || sec === undefined) return null;
  return Math.max(0.5, Number((sec - 0.1).toFixed(1)));
}

export function formatMahApprox(kWh: number, nominalVoltageV: number): string {
  const mah = kWhToMah(kWh, nominalVoltageV);
  if (mah === null) return EM_DASH;
  return `≈${formatThinNumber(mah)} mAh @ ${formatThinNumber(nominalVoltageV)}V`;
}
